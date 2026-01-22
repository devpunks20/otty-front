import { api } from './api';
import type { Exercise } from '@/types';

export const wordsService = {
  getExercises: (wordId: number) => 
    api.get<Exercise[]>(`/words/${wordId}/exercises`),
};
