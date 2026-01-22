import type { 
  ApiCategoriesResponse, 
  ApiCategoryWordsResponse, 
  ApiWordExercisesResponse 
} from '@/types/api';
import type {
  AuthResponse,
  UserStats,
  UserProgressResponse,
  CategoryProgressListResponse,
  CategoryProgressApiResponse,
} from '@/types/auth';

// External ASL API
const ASL_API_URL = 'https://ottylearnasl.fun/api';

// Our backend API - use external IP for production access
const AUTH_API_URL = import.meta.env.VITE_API_URL || 'http://212.237.217.54:8100';

// Generic fetch for ASL API
async function fetchAslApi<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${ASL_API_URL}${endpoint}`);
  
  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }
  
  return response.json();
}

// Generic fetch for Auth API with credentials
async function fetchAuthApi<T>(
  endpoint: string, 
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${AUTH_API_URL}/api${endpoint}`, {
    ...options,
    credentials: 'include', // Include cookies
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `API Error: ${response.status}`);
  }
  
  return response.json();
}

// ============= ASL API =============

// Get all categories
export async function getCategories(): Promise<ApiCategoriesResponse> {
  return fetchAslApi<ApiCategoriesResponse>('/categories');
}

// Get words in a category
export async function getCategoryWords(categoryId: number): Promise<ApiCategoryWordsResponse> {
  return fetchAslApi<ApiCategoryWordsResponse>(`/categories/${categoryId}/words`);
}

// Get exercises for a word
export async function getWordExercises(wordId: number): Promise<ApiWordExercisesResponse> {
  return fetchAslApi<ApiWordExercisesResponse>(`/words/${wordId}/exercises`);
}

// Get words with exercises in a category (combined endpoint)
export async function getCategoryWordsWithExercises(categoryId: number): Promise<ApiCategoryWordsResponse> {
  return fetchAslApi<ApiCategoryWordsResponse>(`/categories/${categoryId}/words-with-exercises`);
}

// ============= Auth API =============

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export interface LoginData {
  email: string;
  password: string;
}

// Register new user
export async function register(data: RegisterData): Promise<AuthResponse> {
  return fetchAuthApi<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// Login user
export async function login(data: LoginData): Promise<AuthResponse> {
  return fetchAuthApi<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// Logout user
export async function logout(): Promise<{ message: string }> {
  return fetchAuthApi<{ message: string }>('/auth/logout', {
    method: 'POST',
  });
}

// Get current user
export async function getMe(): Promise<AuthResponse> {
  return fetchAuthApi<AuthResponse>('/auth/me');
}

// ============= User API =============

export interface UpdateProfileData {
  name?: string;
}

export interface UpdateStatsData {
  streak?: number;
  best_streak?: number;
  stars?: number;
  signs?: number;
  hearts?: number;
  medals?: number;
}

// Update user profile
export async function updateProfile(data: UpdateProfileData): Promise<AuthResponse> {
  return fetchAuthApi<AuthResponse>('/user/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// Get user stats
export async function getUserStats(): Promise<UserStats> {
  return fetchAuthApi<UserStats>('/user/stats');
}

// Update user stats
export async function updateUserStats(data: UpdateStatsData): Promise<UserStats> {
  return fetchAuthApi<UserStats>('/user/stats', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// Get user progress (completed categories)
export async function getUserProgress(): Promise<UserProgressResponse> {
  return fetchAuthApi<UserProgressResponse>('/user/progress');
}

// Save category progress
export async function saveProgress(categoryId: number): Promise<{ message: string }> {
  return fetchAuthApi<{ message: string }>('/user/progress', {
    method: 'POST',
    body: JSON.stringify({ category_id: categoryId }),
  });
}

// ============= Category Progress API =============

// Get category progress for all categories
export async function getCategoryProgress(): Promise<CategoryProgressListResponse> {
  return fetchAuthApi<CategoryProgressListResponse>('/user/category-progress');
}

// Start a category (initialize progress)
export async function startCategory(categoryId: number, wordsTotal: number): Promise<CategoryProgressApiResponse> {
  return fetchAuthApi<CategoryProgressApiResponse>('/user/category-progress/start', {
    method: 'POST',
    body: JSON.stringify({ category_id: categoryId, words_total: wordsTotal }),
  });
}

// Complete a word in a category
export async function completeWord(categoryId: number): Promise<CategoryProgressApiResponse> {
  return fetchAuthApi<CategoryProgressApiResponse>('/user/category-progress/word', {
    method: 'POST',
    body: JSON.stringify({ category_id: categoryId }),
  });
}

// ============= Daily Tasks API =============

import type { DailyTask } from '@/types/api';

export interface DailyTasksResponse {
  tasks: DailyTask[];
}

// Get daily tasks
export async function getDailyTasks(): Promise<DailyTasksResponse> {
  return fetchAuthApi<DailyTasksResponse>('/user/daily-tasks');
}
