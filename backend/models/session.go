package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Session struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	UserID    uint      `gorm:"index;not null" json:"user_id"`
	Token     string    `gorm:"uniqueIndex;not null" json:"token"`
	ExpiresAt time.Time `gorm:"not null" json:"expires_at"`
	CreatedAt time.Time `json:"created_at"`

	User *User `gorm:"foreignKey:UserID" json:"user,omitempty"`
}

// GenerateToken creates a new unique session token
func GenerateToken() string {
	return uuid.New().String()
}

// IsExpired checks if the session has expired
func (s *Session) IsExpired() bool {
	return time.Now().After(s.ExpiresAt)
}

// CreateSession creates a new session for a user
func CreateSession(db *gorm.DB, userID uint, duration time.Duration) (*Session, error) {
	session := &Session{
		UserID:    userID,
		Token:     GenerateToken(),
		ExpiresAt: time.Now().Add(duration),
	}

	if err := db.Create(session).Error; err != nil {
		return nil, err
	}

	return session, nil
}

// FindSessionByToken finds a session by its token
func FindSessionByToken(db *gorm.DB, token string) (*Session, error) {
	var session Session
	if err := db.Preload("User").Preload("User.Stats").Where("token = ?", token).First(&session).Error; err != nil {
		return nil, err
	}
	return &session, nil
}

// DeleteSession removes a session from the database
func DeleteSession(db *gorm.DB, token string) error {
	return db.Where("token = ?", token).Delete(&Session{}).Error
}

// DeleteExpiredSessions removes all expired sessions
func DeleteExpiredSessions(db *gorm.DB) error {
	return db.Where("expires_at < ?", time.Now()).Delete(&Session{}).Error
}

// DeleteUserSessions removes all sessions for a specific user
func DeleteUserSessions(db *gorm.DB, userID uint) error {
	return db.Where("user_id = ?", userID).Delete(&Session{}).Error
}
