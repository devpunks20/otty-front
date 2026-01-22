package middleware

import (
	"net/http"

	"otty-backend/database"
	"otty-backend/models"

	"github.com/labstack/echo/v4"
)

const SessionCookie = "session_token"

// AuthRequired is a middleware that checks for a valid session
func AuthRequired(next echo.HandlerFunc) echo.HandlerFunc {
	return func(c echo.Context) error {
		cookie, err := c.Cookie(SessionCookie)
		if err != nil || cookie.Value == "" {
			return c.JSON(http.StatusUnauthorized, map[string]string{"error": "Not authenticated"})
		}

		// Find session
		session, err := models.FindSessionByToken(database.DB, cookie.Value)
		if err != nil {
			return c.JSON(http.StatusUnauthorized, map[string]string{"error": "Invalid session"})
		}

		// Check if session expired
		if session.IsExpired() {
			// Delete expired session
			models.DeleteSession(database.DB, cookie.Value)
			return c.JSON(http.StatusUnauthorized, map[string]string{"error": "Session expired"})
		}

		// Set user in context
		c.Set("user", session.User)
		c.Set("session", session)

		return next(c)
	}
}

// OptionalAuth is a middleware that loads user if session exists, but doesn't require it
func OptionalAuth(next echo.HandlerFunc) echo.HandlerFunc {
	return func(c echo.Context) error {
		cookie, err := c.Cookie(SessionCookie)
		if err == nil && cookie.Value != "" {
			session, err := models.FindSessionByToken(database.DB, cookie.Value)
			if err == nil && !session.IsExpired() {
				c.Set("user", session.User)
				c.Set("session", session)
			}
		}

		return next(c)
	}
}
