// API Response Types - matching real backend responses

export interface ApiCategory {
  id: number;
  sort_order: number;
  name: string;
  slug: string;
  created_at: string;
  updated_at: string;
  words_count: number;
  exercises_count: number;
}

export interface ApiCategoriesResponse {
  count: number;
  data: ApiCategory[];
}

export interface ApiWord {
  id: number;
  name: string;
  is_phrase: boolean;
  video_url: string;
  image_url: string;
  teacher: string;
  exercises?: ApiExercise[];
}

export interface ApiCategoryWordsResponse {
  category: {
    id: number;
    name: string;
  };
  words: ApiWord[];
}

export interface ApiExercise {
  type: number; // 1, 2, 5
  videoURL: string;
  imageURL: string;
  name: string;
  incorrectAnswer?: string;
  incorrectAnswerUrl?: string;
  incorrectAnswerImageUrl?: string;
}

export interface ApiWordExercisesResponse {
  word: {
    id: number;
    name: string;
  };
  exercises: ApiExercise[];
}

// Frontend types for components

export interface Category {
  id: number;
  name: string;
  slug: string;
  icon?: string;
  wordsCount: number;
  exercisesCount: number;
  status: 'completed' | 'active' | 'locked';
  progress?: number;
}

export interface Word {
  id: number;
  name: string;
  isPhrase: boolean;
  videoUrl: string;
  imageUrl: string;
  teacher: string;
}

export interface Exercise {
  type: number;
  videoUrl: string;
  imageUrl: string;
  name: string;
  incorrectAnswer?: string;
  incorrectAnswerUrl?: string;
  incorrectAnswerImageUrl?: string;
}

export interface User {
  id: number;
  name: string;
  username: string;
  avatar?: string;
  stats: {
    streak: number;
    bestStreak: number;
    stars: number;
    signs: number;
    hearts: number;
    medals: number;
  };
  weekProgress: boolean[]; // 7 days
}

export interface DailyTask {
  id: number;
  title: string;
  current: number;
  total: number;
  reward: number;
  completed: boolean;
}
