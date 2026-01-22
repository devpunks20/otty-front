package handlers

import (
	"log"
	"net/http"
	"time"

	"otty-backend/database"
	"otty-backend/models"

	"github.com/labstack/echo/v4"
)

type UpdateProfileRequest struct {
	Name string `json:"name"`
}

type UpdateStatsRequest struct {
	Streak     *int `json:"streak,omitempty"`
	BestStreak *int `json:"best_streak,omitempty"`
	Stars      *int `json:"stars,omitempty"`
	Signs      *int `json:"signs,omitempty"`
	Hearts     *int `json:"hearts,omitempty"`
	Medals     *int `json:"medals,omitempty"`
}

type SaveProgressRequest struct {
	CategoryID int `json:"category_id"`
}

type StartCategoryRequest struct {
	CategoryID int `json:"category_id"`
	WordsTotal int `json:"words_total"`
}

type CompleteWordRequest struct {
	CategoryID int `json:"category_id"`
}

// UpdateProfile updates the user's profile information
func UpdateProfile(c echo.Context) error {
	user, ok := c.Get("user").(*models.User)
	if !ok || user == nil {
		return c.JSON(http.StatusUnauthorized, map[string]string{"error": "Not authenticated"})
	}

	var req UpdateProfileRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "Invalid request body"})
	}

	if req.Name != "" {
		user.Name = req.Name
	}

	if err := database.DB.Save(user).Error; err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": "Failed to update profile"})
	}

	return c.JSON(http.StatusOK, map[string]interface{}{
		"message": "Profile updated",
		"user":    user.ToResponse(),
	})
}

// GetStats returns the user's statistics
func GetStats(c echo.Context) error {
	user, ok := c.Get("user").(*models.User)
	if !ok || user == nil {
		return c.JSON(http.StatusUnauthorized, map[string]string{"error": "Not authenticated"})
	}

	var stats models.UserStats
	if err := database.DB.Where("user_id = ?", user.ID).First(&stats).Error; err != nil {
		return c.JSON(http.StatusNotFound, map[string]string{"error": "Stats not found"})
	}

	return c.JSON(http.StatusOK, stats)
}

// UpdateStats updates the user's statistics
func UpdateStats(c echo.Context) error {
	user, ok := c.Get("user").(*models.User)
	if !ok || user == nil {
		return c.JSON(http.StatusUnauthorized, map[string]string{"error": "Not authenticated"})
	}

	var req UpdateStatsRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "Invalid request body"})
	}

	var stats models.UserStats
	if err := database.DB.Where("user_id = ?", user.ID).First(&stats).Error; err != nil {
		return c.JSON(http.StatusNotFound, map[string]string{"error": "Stats not found"})
	}

	// Update only provided fields
	if req.Streak != nil {
		stats.Streak = *req.Streak
	}
	if req.BestStreak != nil {
		stats.BestStreak = *req.BestStreak
	}
	if req.Stars != nil {
		stats.Stars = *req.Stars
	}
	if req.Signs != nil {
		stats.Signs = *req.Signs
	}
	if req.Hearts != nil {
		stats.Hearts = *req.Hearts
	}
	if req.Medals != nil {
		stats.Medals = *req.Medals
	}

	// Update best streak if current streak is higher
	if stats.Streak > stats.BestStreak {
		stats.BestStreak = stats.Streak
	}

	if err := database.DB.Save(&stats).Error; err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": "Failed to update stats"})
	}

	return c.JSON(http.StatusOK, stats)
}

// SaveProgress saves a completed category for the user
func SaveProgress(c echo.Context) error {
	user, ok := c.Get("user").(*models.User)
	if !ok || user == nil {
		return c.JSON(http.StatusUnauthorized, map[string]string{"error": "Not authenticated"})
	}

	var req SaveProgressRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "Invalid request body"})
	}

	if req.CategoryID <= 0 {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "Invalid category ID"})
	}

	// Check if already completed
	var existing models.UserProgress
	err := database.DB.Where("user_id = ? AND category_id = ?", user.ID, req.CategoryID).First(&existing).Error
	if err == nil {
		// Already completed
		return c.JSON(http.StatusOK, map[string]interface{}{
			"message":  "Category already completed",
			"progress": existing,
		})
	}

	// Create new progress entry
	now := time.Now()
	progress := &models.UserProgress{
		UserID:         user.ID,
		CategoryID:     req.CategoryID,
		WordsCompleted: 0,
		WordsTotal:     0,
		StartedAt:      now,
		CompletedAt:    &now, // Mark as completed immediately for this legacy endpoint
	}

	if err := database.DB.Create(progress).Error; err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": "Failed to save progress"})
	}

	return c.JSON(http.StatusCreated, map[string]interface{}{
		"message":  "Progress saved",
		"progress": progress,
	})
}

// GetProgress returns all completed categories for the user
func GetProgress(c echo.Context) error {
	user, ok := c.Get("user").(*models.User)
	if !ok || user == nil {
		return c.JSON(http.StatusUnauthorized, map[string]string{"error": "Not authenticated"})
	}

	var progress []models.UserProgress
	if err := database.DB.Where("user_id = ?", user.ID).Find(&progress).Error; err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": "Failed to get progress"})
	}

	// Extract category IDs for completed categories
	categoryIDs := make([]int, 0)
	for _, p := range progress {
		if p.CompletedAt != nil {
			categoryIDs = append(categoryIDs, p.CategoryID)
		}
	}

	return c.JSON(http.StatusOK, map[string]interface{}{
		"completed_categories": categoryIDs,
		"progress":             progress,
	})
}

// GetCategoryProgress returns progress for all categories
func GetCategoryProgress(c echo.Context) error {
	user, ok := c.Get("user").(*models.User)
	if !ok || user == nil {
		return c.JSON(http.StatusUnauthorized, map[string]string{"error": "Not authenticated"})
	}

	var progressList []models.UserProgress
	if err := database.DB.Where("user_id = ?", user.ID).Find(&progressList).Error; err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": "Failed to get progress"})
	}

	// Convert to response format
	responses := make([]*models.CategoryProgressResponse, len(progressList))
	for i, p := range progressList {
		responses[i] = p.ToResponse()
	}

	return c.JSON(http.StatusOK, map[string]interface{}{
		"progress": responses,
	})
}

// StartCategory initializes progress for a category
func StartCategory(c echo.Context) error {
	user, ok := c.Get("user").(*models.User)
	if !ok || user == nil {
		return c.JSON(http.StatusUnauthorized, map[string]string{"error": "Not authenticated"})
	}

	var req StartCategoryRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "Invalid request body"})
	}

	if req.CategoryID <= 0 {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "Invalid category ID"})
	}

	// Check if already exists
	var existing models.UserProgress
	err := database.DB.Where("user_id = ? AND category_id = ?", user.ID, req.CategoryID).First(&existing).Error
	if err == nil {
		// Already started, return existing progress
		return c.JSON(http.StatusOK, map[string]interface{}{
			"message":  "Category already started",
			"progress": existing.ToResponse(),
		})
	}

	// Create new progress entry
	progress := &models.UserProgress{
		UserID:         user.ID,
		CategoryID:     req.CategoryID,
		WordsCompleted: 0,
		WordsTotal:     req.WordsTotal,
		StartedAt:      time.Now(),
		CompletedAt:    nil,
	}

	if err := database.DB.Create(progress).Error; err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": "Failed to start category"})
	}

	return c.JSON(http.StatusCreated, map[string]interface{}{
		"message":  "Category started",
		"progress": progress.ToResponse(),
	})
}

// CompleteWord marks a word as completed in a category
func CompleteWord(c echo.Context) error {
	user, ok := c.Get("user").(*models.User)
	if !ok || user == nil {
		return c.JSON(http.StatusUnauthorized, map[string]string{"error": "Not authenticated"})
	}

	var req CompleteWordRequest
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "Invalid request body"})
	}

	if req.CategoryID <= 0 {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "Invalid category ID"})
	}

	// Find existing progress
	var progress models.UserProgress
	err := database.DB.Where("user_id = ? AND category_id = ?", user.ID, req.CategoryID).First(&progress).Error
	if err != nil {
		return c.JSON(http.StatusNotFound, map[string]string{"error": "Category not started"})
	}

	// Already completed
	if progress.CompletedAt != nil {
		return c.JSON(http.StatusOK, map[string]interface{}{
			"message":  "Category already completed",
			"progress": progress.ToResponse(),
		})
	}

	// Increment words completed
	progress.WordsCompleted++

	// Update user stats: +1 sign, +5 stars per word
	var stats models.UserStats
	if err := database.DB.Where("user_id = ?", user.ID).First(&stats).Error; err == nil {
		stats.Signs++    // +1 sign learned
		stats.Stars += 5 // +5 stars per word
		database.DB.Save(&stats)
	}

	// Update daily task progress for "signs"
	UpdateDailyTaskProgress(user.ID, "signs", 1)

	// Check if all words completed
	categoryCompleted := false
	if progress.WordsCompleted >= progress.WordsTotal && progress.WordsTotal > 0 {
		now := time.Now()
		progress.CompletedAt = &now
		categoryCompleted = true

		// Bonus stars for completing category (+20)
		if err := database.DB.Where("user_id = ?", user.ID).First(&stats).Error; err == nil {
			stats.Stars += 20 // +20 bonus stars for completing category
			database.DB.Save(&stats)
		}

		// Update daily task progress for "lesson"
		UpdateDailyTaskProgress(user.ID, "lesson", 1)
	}

	if err := database.DB.Save(&progress).Error; err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": "Failed to update progress"})
	}

	response := map[string]interface{}{
		"message":  "Word completed",
		"progress": progress.ToResponse(),
		"stats": map[string]interface{}{
			"signs": stats.Signs,
			"stars": stats.Stars,
		},
	}
	if categoryCompleted {
		response["category_completed"] = true
		response["bonus_stars"] = 20
	}

	return c.JSON(http.StatusOK, response)
}

// GetDailyTasks returns user's daily tasks (creates if not exists for today)
func GetDailyTasks(c echo.Context) error {
	user, ok := c.Get("user").(*models.User)
	if !ok || user == nil {
		return c.JSON(http.StatusUnauthorized, map[string]string{"error": "Not authenticated"})
	}

	today := time.Now().UTC().Truncate(24 * time.Hour)

	var tasks []models.DailyTask
	database.DB.Where("user_id = ? AND date = ?", user.ID, today).Find(&tasks)

	// Create default tasks if none exist for today
	if len(tasks) == 0 {
		defaultTasks := []models.DailyTask{
			{UserID: user.ID, TaskType: "lesson", Title: "Complete a lesson", Current: 0, Total: 1, Reward: 10, Date: today},
			{UserID: user.ID, TaskType: "signs", Title: "Learn 5 new signs", Current: 0, Total: 5, Reward: 15, Date: today},
			{UserID: user.ID, TaskType: "streak", Title: "Maintain your streak", Current: 0, Total: 1, Reward: 20, Date: today},
		}

		for i := range defaultTasks {
			database.DB.Create(&defaultTasks[i])
			tasks = append(tasks, defaultTasks[i])
		}
	}

	return c.JSON(http.StatusOK, map[string]interface{}{
		"tasks": tasks,
	})
}

// UpdateDailyTaskProgress updates progress for a specific task type
func UpdateDailyTaskProgress(userID uint, taskType string, increment int) {
	today := time.Now().UTC().Truncate(24 * time.Hour)

	log.Printf("UpdateDailyTaskProgress: userID=%d, taskType=%s, increment=%d, date=%s", userID, taskType, increment, today)

	var task models.DailyTask
	err := database.DB.Where("user_id = ? AND task_type = ? AND date = ?", userID, taskType, today).First(&task).Error
	if err != nil {
		log.Printf("UpdateDailyTaskProgress: Task not found for user %d, type %s", userID, taskType)
		return // Task doesn't exist for today
	}

	if task.Completed {
		log.Printf("UpdateDailyTaskProgress: Task already completed for user %d, type %s", userID, taskType)
		return // Already completed
	}

	log.Printf("UpdateDailyTaskProgress: Updating task %d, current=%d, adding %d", task.ID, task.Current, increment)

	task.Current += increment
	if task.Current >= task.Total {
		task.Current = task.Total
		task.Completed = true

		// Award stars for completing task
		var stats models.UserStats
		if err := database.DB.Where("user_id = ?", userID).First(&stats).Error; err == nil {
			stats.Stars += task.Reward
			database.DB.Save(&stats)
		}
	}

	database.DB.Save(&task)
}
