package models

import (
	"time"

	"gorm.io/gorm"
)

type User struct {
	ID           uint           `gorm:"primaryKey" json:"id"`
	Email        string         `gorm:"uniqueIndex;not null" json:"email"`
	PasswordHash string         `gorm:"not null" json:"-"`
	Name         string         `gorm:"not null" json:"name"`
	Username     string         `gorm:"uniqueIndex;not null" json:"username"`
	CreatedAt    time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"updated_at"`
	DeletedAt    gorm.DeletedAt `gorm:"index" json:"-"`

	Stats    *UserStats     `gorm:"foreignKey:UserID" json:"stats,omitempty"`
	Progress []UserProgress `gorm:"foreignKey:UserID" json:"progress,omitempty"`
}

type UserStats struct {
	ID             uint       `gorm:"primaryKey" json:"id"`
	UserID         uint       `gorm:"uniqueIndex;not null" json:"user_id"`
	Streak         int        `gorm:"default:0" json:"streak"`
	BestStreak     int        `gorm:"default:0" json:"best_streak"`
	Stars          int        `gorm:"default:0" json:"stars"`
	Signs          int        `gorm:"default:0" json:"signs"`
	Hearts         int        `gorm:"default:5" json:"hearts"`
	Medals         int        `gorm:"default:0" json:"medals"`
	LastActiveDate *time.Time `json:"last_active_date"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type UserProgress struct {
	ID             uint       `gorm:"primaryKey" json:"id"`
	UserID         uint       `gorm:"index;not null" json:"user_id"`
	CategoryID     int        `gorm:"not null" json:"category_id"`
	WordsCompleted int        `gorm:"default:0" json:"words_completed"`
	WordsTotal     int        `gorm:"default:0" json:"words_total"`
	StartedAt      time.Time  `json:"started_at"`
	CompletedAt    *time.Time `json:"completed_at"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

// DailyTask represents a daily task for gamification
type DailyTask struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	UserID    uint      `gorm:"index;not null" json:"user_id"`
	TaskType  string    `gorm:"not null" json:"task_type"` // lesson, signs, streak
	Title     string    `gorm:"not null" json:"title"`
	Current   int       `gorm:"default:0" json:"current"`
	Total     int       `gorm:"not null" json:"total"`
	Reward    int       `gorm:"default:0" json:"reward"`
	Completed bool      `gorm:"default:false" json:"completed"`
	Date      time.Time `gorm:"index;not null" json:"date"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// CategoryProgressResponse for API responses with calculated progress
type CategoryProgressResponse struct {
	CategoryID     int        `json:"category_id"`
	WordsCompleted int        `json:"words_completed"`
	WordsTotal     int        `json:"words_total"`
	Progress       int        `json:"progress"` // 0-100 percentage
	Status         string     `json:"status"`   // not_started, in_progress, completed
	StartedAt      *time.Time `json:"started_at,omitempty"`
	CompletedAt    *time.Time `json:"completed_at,omitempty"`
}

func (up *UserProgress) ToResponse() *CategoryProgressResponse {
	progress := 0
	if up.WordsTotal > 0 {
		progress = (up.WordsCompleted * 100) / up.WordsTotal
	}

	status := "not_started"
	if up.CompletedAt != nil {
		status = "completed"
	} else if up.WordsCompleted > 0 {
		status = "in_progress"
	}

	return &CategoryProgressResponse{
		CategoryID:     up.CategoryID,
		WordsCompleted: up.WordsCompleted,
		WordsTotal:     up.WordsTotal,
		Progress:       progress,
		Status:         status,
		StartedAt:      &up.StartedAt,
		CompletedAt:    up.CompletedAt,
	}
}

// UserResponse is used for API responses (without sensitive data)
type UserResponse struct {
	ID        uint       `json:"id"`
	Email     string     `json:"email"`
	Name      string     `json:"name"`
	Username  string     `json:"username"`
	CreatedAt time.Time  `json:"created_at"`
	Stats     *UserStats `json:"stats,omitempty"`
}

func (u *User) ToResponse() *UserResponse {
	return &UserResponse{
		ID:        u.ID,
		Email:     u.Email,
		Name:      u.Name,
		Username:  u.Username,
		CreatedAt: u.CreatedAt,
		Stats:     u.Stats,
	}
}
