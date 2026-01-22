// Auth API Types

export interface UserStats {
  id: number;
  user_id: number;
  streak: number;
  best_streak: number;
  stars: number;
  signs: number;
  hearts: number;
  medals: number;
  created_at: string;
  updated_at: string;
}

export interface UserResponse {
  id: number;
  email: string;
  name: string;
  username: string;
  created_at: string;
  stats?: UserStats;
}

export interface AuthResponse {
  message: string;
  user?: UserResponse;
}

export interface UserProgress {
  id: number;
  user_id: number;
  category_id: number;
  words_completed: number;
  words_total: number;
  started_at: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserProgressResponse {
  completed_categories: number[];
  progress: UserProgress[];
}

// Category Progress Types
export type CategoryStatus = 'not_started' | 'in_progress' | 'completed';

export interface CategoryProgressResponse {
  category_id: number;
  words_completed: number;
  words_total: number;
  progress: number; // 0-100 percentage
  status: CategoryStatus;
  started_at?: string;
  completed_at?: string;
}

export interface CategoryProgressListResponse {
  progress: CategoryProgressResponse[];
}

export interface StartCategoryRequest {
  category_id: number;
  words_total: number;
}

export interface CompleteWordRequest {
  category_id: number;
}

export interface CategoryProgressApiResponse {
  message: string;
  progress: CategoryProgressResponse;
}
