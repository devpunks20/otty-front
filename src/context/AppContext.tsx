import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import type { User, Category, DailyTask, ApiCategory } from '@/types';
import type { CategoryProgressResponse } from '@/types/auth';
import { getCategories, getCategoryProgress, getDailyTasks, getMe } from '@/services/api';
import { getStoredUser, saveUser, markCategoryCompletedSync, StoredUser } from '@/services/auth';

interface AppState {
  user: User;
  categories: Category[];
  dailyTasks: DailyTask[];
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

interface AppContextType extends AppState {
  setUser: (user: User) => void;
  setCategories: (categories: Category[]) => void;
  setDailyTasks: (tasks: DailyTask[]) => void;
  setLoading: (loading: boolean) => void;
  updateStreak: (streak: number) => void;
  addStars: (amount: number) => void;
  addSigns: (amount: number) => void;
  refreshCategories: () => Promise<void>;
  refreshDailyTasks: () => Promise<void>;
  completeCategory: (categoryId: number) => void;
}

const defaultUser: User = {
  id: 1,
  name: 'Learner',
  username: 'guest',
  avatar: undefined,
  stats: {
    streak: 0,
    bestStreak: 0,
    stars: 0,
    signs: 0,
    hearts: 5,
    medals: 0,
  },
  weekProgress: [false, false, false, false, false, false, false],
};

const defaultTasks: DailyTask[] = [
  { id: 1, title: 'Complete a lesson', current: 0, total: 1, reward: 10, completed: false },
  { id: 2, title: 'Learn 5 new signs', current: 0, total: 5, reward: 15, completed: false },
  { id: 3, title: 'Practice for 10 minutes', current: 0, total: 10, reward: 20, completed: false },
];

// Convert stored user to User type
function storedUserToUser(stored: StoredUser): User {
  return {
    id: 1,
    name: stored.name,
    username: stored.username,
    avatar: undefined,
    stats: stored.stats,
    weekProgress: stored.weekProgress,
  };
}

// Convert User to stored user format for saving
function userToStoredUser(user: User, stored: StoredUser): StoredUser {
  return {
    ...stored,
    name: user.name,
    stats: user.stats,
    weekProgress: user.weekProgress,
  };
}

// Convert API category to frontend Category type with progress from backend
function mapApiCategoryToCategory(
  apiCategory: ApiCategory, 
  progressMap: Map<number, CategoryProgressResponse>
): Category {
  const progress = progressMap.get(apiCategory.id);
  
  let status: 'active' | 'completed' | 'locked' = 'active';
  let progressPercent = 0;
  
  if (progress) {
    if (progress.status === 'completed') {
      status = 'completed';
      progressPercent = 100;
    } else if (progress.status === 'in_progress') {
      status = 'active';
      progressPercent = progress.progress;
    }
  }
  
  return {
    id: apiCategory.id,
    name: apiCategory.name,
    slug: apiCategory.slug,
    wordsCount: apiCategory.words_count,
    exercisesCount: apiCategory.exercises_count,
    status,
    progress: progressPercent,
  };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User>(defaultUser);
  const [categories, setCategories] = useState<Category[]>([]);
  const [dailyTasks, setDailyTasks] = useState<DailyTask[]>(defaultTasks);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = getStoredUser();
    if (storedUser) {
      setUserState(storedUserToUser(storedUser));
      setIsAuthenticated(true);
    }
  }, []);

  // Save user to localStorage when it changes
  const setUser = (newUser: User) => {
    setUserState(newUser);
    
    const storedUser = getStoredUser();
    if (storedUser) {
      const updated = userToStoredUser(newUser, storedUser);
      saveUser(updated);
    }
  };

  const refreshCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch categories and progress in parallel
      const [categoriesResponse, progressResponse] = await Promise.all([
        getCategories(),
        isAuthenticated ? getCategoryProgress().catch(() => ({ progress: [] })) : Promise.resolve({ progress: [] })
      ]);
      
      // Build progress map for quick lookup
      const progressMap = new Map<number, CategoryProgressResponse>();
      if (progressResponse.progress) {
        progressResponse.progress.forEach(p => progressMap.set(p.category_id, p));
      }
      
      // Map ALL categories with progress
      const mappedCategories = categoriesResponse.data.map((cat) => 
        mapApiCategoryToCategory(cat, progressMap)
      );
      
      setCategories(mappedCategories);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories');
      console.error('Failed to fetch categories:', err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const refreshDailyTasks = useCallback(async () => {
    if (!isAuthenticated) return;
    
    try {
      // First call /me to update streak on backend
      await getMe().catch(() => {});
      
      // Then fetch daily tasks (now with updated streak)
      const response = await getDailyTasks();
      if (response.tasks) {
        setDailyTasks(response.tasks);
      }
    } catch (err) {
      console.error('Failed to fetch daily tasks:', err);
      // Keep default tasks on error
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCategories();
    refreshDailyTasks();
  }, [refreshCategories, refreshDailyTasks]);

  const updateStreak = (streak: number) => {
    const newUser = {
      ...user,
      stats: { 
        ...user.stats, 
        streak,
        bestStreak: Math.max(user.stats.bestStreak, streak)
      },
    };
    setUser(newUser);
  };

  const addStars = (amount: number) => {
    const newUser = {
      ...user,
      stats: { ...user.stats, stars: user.stats.stars + amount },
    };
    setUser(newUser);
  };

  const addSigns = (amount: number) => {
    const newUser = {
      ...user,
      stats: { ...user.stats, signs: user.stats.signs + amount },
    };
    setUser(newUser);
  };

  const completeCategory = (categoryId: number) => {
    markCategoryCompletedSync(categoryId);
    
    // Update categories state
    setCategories(prev => prev.map(cat => 
      cat.id === categoryId 
        ? { ...cat, status: 'completed' as const, progress: 100 }
        : cat
    ));
  };

  return (
    <AppContext.Provider
      value={{
        user,
        categories,
        dailyTasks,
        isLoading,
        error,
        isAuthenticated,
        setUser,
        setCategories,
        setDailyTasks,
        setLoading,
        updateStreak,
        addStars,
        addSigns,
        refreshCategories,
        refreshDailyTasks,
        completeCategory,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
