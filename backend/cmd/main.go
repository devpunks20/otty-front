package main

import (
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"otty-backend/config"
	"otty-backend/database"
	"otty-backend/handlers"
	"otty-backend/middleware"
	"otty-backend/models"

	"github.com/labstack/echo/v4"
	echoMiddleware "github.com/labstack/echo/v4/middleware"
)

func main() {
	// Load configuration
	cfg := config.Load()

	// Connect to database with retry
	maxRetries := 10
	for i := 0; i < maxRetries; i++ {
		if err := database.Connect(cfg); err != nil {
			log.Printf("Failed to connect to database (attempt %d/%d): %v", i+1, maxRetries, err)
			if i < maxRetries-1 {
				time.Sleep(2 * time.Second)
				continue
			}
			log.Fatal("Could not connect to database after maximum retries")
		}
		break
	}

	// Run migrations
	if err := database.Migrate(); err != nil {
		log.Fatalf("Failed to run migrations: %v", err)
	}

	// Cleanup expired sessions periodically
	go func() {
		ticker := time.NewTicker(1 * time.Hour)
		defer ticker.Stop()
		for range ticker.C {
			if err := models.DeleteExpiredSessions(database.DB); err != nil {
				log.Printf("Failed to cleanup expired sessions: %v", err)
			}
		}
	}()

	// Create Echo instance
	e := echo.New()
	e.HideBanner = true

	// Middleware
	e.Use(echoMiddleware.Logger())
	e.Use(echoMiddleware.Recover())
	e.Use(echoMiddleware.CORSWithConfig(echoMiddleware.CORSConfig{
		AllowOrigins:     []string{"http://localhost:5173", "http://127.0.0.1:5173", "http://frontend:5173", "http://212.237.217.54:5173", "http://212.237.217.54:8100"},
		AllowMethods:     []string{http.MethodGet, http.MethodPost, http.MethodPut, http.MethodDelete, http.MethodOptions},
		AllowHeaders:     []string{echo.HeaderOrigin, echo.HeaderContentType, echo.HeaderAccept, echo.HeaderAuthorization},
		AllowCredentials: true,
	}))

	// Health check
	e.GET("/health", func(c echo.Context) error {
		return c.JSON(http.StatusOK, map[string]string{"status": "ok"})
	})

	// API routes
	api := e.Group("/api")

	// Auth routes (public)
	auth := api.Group("/auth")
	auth.POST("/register", handlers.Register)
	auth.POST("/login", handlers.Login)
	auth.POST("/logout", handlers.Logout)
	auth.GET("/me", handlers.Me, middleware.AuthRequired)

	// User routes (protected)
	user := api.Group("/user", middleware.AuthRequired)
	user.PUT("/profile", handlers.UpdateProfile)
	user.GET("/stats", handlers.GetStats)
	user.PUT("/stats", handlers.UpdateStats)
	user.GET("/progress", handlers.GetProgress)
	user.POST("/progress", handlers.SaveProgress)

	// Category progress routes (protected)
	user.GET("/category-progress", handlers.GetCategoryProgress)
	user.POST("/category-progress/start", handlers.StartCategory)
	user.POST("/category-progress/word", handlers.CompleteWord)

	// Daily tasks routes (protected)
	user.GET("/daily-tasks", handlers.GetDailyTasks)

	// Graceful shutdown
	go func() {
		quit := make(chan os.Signal, 1)
		signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
		<-quit

		log.Println("Shutting down server...")
		if err := database.Close(); err != nil {
			log.Printf("Error closing database: %v", err)
		}
		os.Exit(0)
	}()

	// Start server
	addr := ":" + cfg.ServerPort
	log.Printf("Starting server on %s", addr)
	if err := e.Start(addr); err != nil && err != http.ErrServerClosed {
		log.Fatalf("Failed to start server: %v", err)
	}
}
