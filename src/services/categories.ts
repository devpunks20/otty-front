import { api } from './api';
import type { Category, Word, Exercise } from '@/types';

export const categoriesService = {
  getAll: () => api.get<Category[]>('/categories'),
  
  getWords: (categoryId: number) => 
    api.get<Word[]>(`/categories/${categoryId}/words`),
  
  getWordsWithExercises: (categoryId: number) =>
    api.get<(Word & { exercises: Exercise[] })[]>(`/categories/${categoryId}/words-with-exercises`),
};
