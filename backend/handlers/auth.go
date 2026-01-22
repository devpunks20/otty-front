package handlers

import (
	"fmt"
	"net/http"
	"strings"
	"time"

	"otty-backend/database"
	"otty-backend/models"

	"github.com/labstack/echo/v4"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

const (
	SessionDuration = 7 * 24 * time.Hour // 7 days
	SessionCookie   = "session_token"
)

type RegisterRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
	Name     string `json:"name"`
}

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type AuthResponse struct {
	Message string               `json:"message"`
	User    *models.UserResponse `json:"user,omitempty"`
}

// Register creates a new user account
func Register(c echo.Context) error {
	var req RegisterRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "Invalid request body"})
	}

	// Validate input
	if req.Email == "" || req.Password == "" || req.Name == "" {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "Email, password, and name are required"})
	}

	if len(req.Password) < 6 {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "Password must be at least 6 characters"})
	}

	// Check if email already exists
	var existingUser models.User
	if err := database.DB.Where("email = ?", req.Email).First(&existingUser).Error; err == nil {
		return c.JSON(http.StatusConflict, map[string]string{"error": "Email already registered"})
	}

	// Hash password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": "Failed to process password"})
	}

	// Generate username from email
	username := generateUsername(req.Email)

	// Create user
	user := &models.User{
		Email:        req.Email,
		PasswordHash: string(hashedPassword),
		Name:         req.Name,
		Username:     username,
	}

	if err := database.DB.Create(user).Error; err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": "Failed to create user"})
	}

	// Create user stats
	stats := &models.UserStats{
		UserID:     user.ID,
		Streak:     0,
		BestStreak: 0,
		Stars:      0,
		Signs:      0,
		Hearts:     5,
		Medals:     0,
	}

	if err := database.DB.Create(stats).Error; err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": "Failed to create user stats"})
	}

	user.Stats = stats

	// Create session
	session, err := models.CreateSession(database.DB, user.ID, SessionDuration)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": "Failed to create session"})
	}

	// Set session cookie
	setSessionCookie(c, session.Token, session.ExpiresAt)

	return c.JSON(http.StatusCreated, AuthResponse{
		Message: "Registration successful",
		User:    user.ToResponse(),
	})
}

// Login authenticates a user and creates a session
func Login(c echo.Context) error {
	var req LoginRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "Invalid request body"})
	}

	// Validate input
	if req.Email == "" || req.Password == "" {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "Email and password are required"})
	}

	// Find user by email
	var user models.User
	if err := database.DB.Preload("Stats").Where("email = ?", req.Email).First(&user).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			return c.JSON(http.StatusUnauthorized, map[string]string{"error": "Invalid email or password"})
		}
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": "Database error"})
	}

	// Verify password
	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.Password)); err != nil {
		return c.JSON(http.StatusUnauthorized, map[string]string{"error": "Invalid email or password"})
	}

	// Create session
	session, err := models.CreateSession(database.DB, user.ID, SessionDuration)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": "Failed to create session"})
	}

	// Set session cookie
	setSessionCookie(c, session.Token, session.ExpiresAt)

	return c.JSON(http.StatusOK, AuthResponse{
		Message: "Login successful",
		User:    user.ToResponse(),
	})
}

// Logout invalidates the current session
func Logout(c echo.Context) error {
	cookie, err := c.Cookie(SessionCookie)
	if err == nil && cookie.Value != "" {
		// Delete session from database
		models.DeleteSession(database.DB, cookie.Value)
	}

	// Clear cookie
	clearSessionCookie(c)

	return c.JSON(http.StatusOK, map[string]string{"message": "Logged out successfully"})
}

// Me returns the current authenticated user and updates streak
func Me(c echo.Context) error {
	user, ok := c.Get("user").(*models.User)
	if !ok || user == nil {
		return c.JSON(http.StatusUnauthorized, map[string]string{"error": "Not authenticated"})
	}

	// Update streak based on last active date
	updateStreak(user.ID)

	// Reload stats after potential streak update
	database.DB.Preload("Stats").First(user, user.ID)

	return c.JSON(http.StatusOK, AuthResponse{
		Message: "Authenticated",
		User:    user.ToResponse(),
	})
}

// updateStreak checks and updates user's streak based on last active date
func updateStreak(userID uint) {
	var stats models.UserStats
	if err := database.DB.Where("user_id = ?", userID).First(&stats).Error; err != nil {
		return
	}

	today := time.Now().Truncate(24 * time.Hour)

	if stats.LastActiveDate == nil {
		// First activity - start streak at 1
		stats.Streak = 1
		stats.LastActiveDate = &today
		if stats.Streak > stats.BestStreak {
			stats.BestStreak = stats.Streak
		}
		database.DB.Save(&stats)
		// Update streak daily task
		UpdateDailyTaskProgress(userID, "streak", 1)
		return
	}

	lastActive := stats.LastActiveDate.Truncate(24 * time.Hour)

	// Already active today - still update streak task but don't change streak count
	if lastActive.Equal(today) {
		// Update streak daily task (user is maintaining their streak)
		UpdateDailyTaskProgress(userID, "streak", 1)
		return
	}

	yesterday := today.Add(-24 * time.Hour)

	if lastActive.Equal(yesterday) {
		// Active yesterday - continue streak
		stats.Streak++
		if stats.Streak > stats.BestStreak {
			stats.BestStreak = stats.Streak
		}
	} else {
		// Missed days - reset streak
		stats.Streak = 1
	}

	stats.LastActiveDate = &today
	database.DB.Save(&stats)

	// Update streak daily task (user maintained their streak by logging in)
	UpdateDailyTaskProgress(userID, "streak", 1)
}

// Helper functions

func generateUsername(email string) string {
	// Extract part before @ and add random suffix
	parts := strings.Split(email, "@")
	base := parts[0]
	if len(base) > 10 {
		base = base[:10]
	}
	return fmt.Sprintf("%s_%d", base, time.Now().UnixNano()%10000)
}

func setSessionCookie(c echo.Context, token string, expiresAt time.Time) {
	cookie := &http.Cookie{
		Name:     SessionCookie,
		Value:    token,
		Path:     "/",
		Expires:  expiresAt,
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
	}
	c.SetCookie(cookie)
}

func clearSessionCookie(c echo.Context) {
	cookie := &http.Cookie{
		Name:     SessionCookie,
		Value:    "",
		Path:     "/",
		Expires:  time.Unix(0, 0),
		MaxAge:   -1,
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
	}
	c.SetCookie(cookie)
}
