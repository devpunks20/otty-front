// Auth Service - works with backend API
import { 
  login as apiLogin, 
  register as apiRegister, 
  logout as apiLogout, 
  getMe,
  updateProfile as apiUpdateProfile,
  getUserStats,
  updateUserStats as apiUpdateUserStats,
  getUserProgress,
  saveProgress as apiSaveProgress,
} from './api';
import type { UserResponse, UserStats, AuthResponse } from '@/types/auth';

// Re-export types
export type { UserResponse, UserStats, AuthResponse };

// Check if user is authenticated by calling /me endpoint
export async function checkAuth(): Promise<UserResponse | null> {
  try {
    const response = await getMe();
    return response.user || null;
  } catch {
    return null;
  }
}

// Register new user
export async function register(email: string, password: string, name: string): Promise<UserResponse> {
  const response = await apiRegister({ email, password, name });
  if (!response.user) {
    throw new Error('Registration failed');
  }
  return response.user;
}

// Login user
export async function login(email: string, password: string): Promise<UserResponse> {
  const response = await apiLogin({ email, password });
  if (!response.user) {
    throw new Error('Login failed');
  }
  return response.user;
}

// Logout user
export async function logout(): Promise<void> {
  await apiLogout();
}

// Update user profile
export async function updateProfile(name: string): Promise<UserResponse> {
  const response = await apiUpdateProfile({ name });
  if (!response.user) {
    throw new Error('Profile update failed');
  }
  return response.user;
}

// Get user stats
export async function getStats(): Promise<UserStats> {
  return getUserStats();
}

// Update user stats
export async function updateStats(stats: Partial<UserStats>): Promise<UserStats> {
  return apiUpdateUserStats({
    streak: stats.streak,
    best_streak: stats.best_streak,
    stars: stats.stars,
    signs: stats.signs,
    hearts: stats.hearts,
    medals: stats.medals,
  });
}

// Get completed categories
export async function getCompletedCategories(): Promise<number[]> {
  try {
    const response = await getUserProgress();
    return response.completed_categories;
  } catch {
    return [];
  }
}

// Mark category as completed
export async function markCategoryCompleted(categoryId: number): Promise<void> {
  await apiSaveProgress(categoryId);
}

// Legacy functions for compatibility (will use API if authenticated, localStorage otherwise)
const STORAGE_KEY = 'otty_user_cache';

export interface StoredUser {
  id: string;
  name: string;
  username: string;
  createdAt: string;
  stats: {
    streak: number;
    bestStreak: number;
    stars: number;
    signs: number;
    hearts: number;
    medals: number;
  };
  completedCategories: number[];
  weekProgress: boolean[];
}

// Generate unique user ID (for legacy localStorage usage)
export function generateUserId(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `usr_${timestamp}_${random}`;
}

// Generate username from user ID
export function generateUsername(userId: string): string {
  return userId.substring(4, 16).toUpperCase();
}

// Check if user exists (checks API first, then localStorage)
export async function hasStoredUser(): Promise<boolean> {
  const user = await checkAuth();
  if (user) return true;
  
  // Fallback to localStorage cache
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data !== null;
  } catch {
    return false;
  }
}

// Sync check for legacy code
export function hasStoredUserSync(): boolean {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data !== null;
  } catch {
    return false;
  }
}

// Get user from localStorage (cached version)
export function getStoredUser(): StoredUser | null {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return null;
    return JSON.parse(data) as StoredUser;
  } catch {
    return null;
  }
}

// Save user to localStorage (cache)
export function saveUser(user: StoredUser): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } catch (error) {
    console.error('Failed to save user:', error);
  }
}

// Create new user with given name (legacy - use register() instead)
export function createUser(name: string): StoredUser {
  const userId = generateUserId();
  const username = generateUsername(userId);
  
  const newUser: StoredUser = {
    id: userId,
    name: name.trim() || 'Learner',
    username,
    createdAt: new Date().toISOString(),
    stats: {
      streak: 0,
      bestStreak: 0,
      stars: 0,
      signs: 0,
      hearts: 5,
      medals: 0,
    },
    completedCategories: [],
    weekProgress: [false, false, false, false, false, false, false],
  };
  
  saveUser(newUser);
  return newUser;
}

// Update user data (localStorage cache)
export function updateUser(updates: Partial<StoredUser>): StoredUser | null {
  const currentUser = getStoredUser();
  if (!currentUser) return null;
  
  const updatedUser = { ...currentUser, ...updates };
  saveUser(updatedUser);
  return updatedUser;
}

// Check if category is completed (localStorage)
export function isCategoryCompletedSync(categoryId: number): boolean {
  const user = getStoredUser();
  if (!user) return false;
  return user.completedCategories.includes(categoryId);
}

// Mark category as completed (localStorage)
export function markCategoryCompletedSync(categoryId: number): void {
  const user = getStoredUser();
  if (!user) return;
  
  if (!user.completedCategories.includes(categoryId)) {
    user.completedCategories.push(categoryId);
    saveUser(user);
  }
}

// Clear user data
export function clearUser(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear user:', error);
  }
}

// Convert API user to StoredUser format
export function apiUserToStoredUser(user: UserResponse): StoredUser {
  return {
    id: String(user.id),
    name: user.name,
    username: user.username,
    createdAt: user.created_at,
    stats: {
      streak: user.stats?.streak || 0,
      bestStreak: user.stats?.best_streak || 0,
      stars: user.stats?.stars || 0,
      signs: user.stats?.signs || 0,
      hearts: user.stats?.hearts || 5,
      medals: user.stats?.medals || 0,
    },
    completedCategories: [],
    weekProgress: [false, false, false, false, false, false, false],
  };
}
