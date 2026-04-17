import type { UserProgress } from '@/types';

const STORAGE_KEY = 'yuko-academy-progress';

const DEFAULT_PROGRESS: UserProgress = {
  name: '',
  completedMissions: [],
  totalXp: 0,
};

export function getProgress(): UserProgress {
  if (typeof window === 'undefined') return { ...DEFAULT_PROGRESS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    return JSON.parse(raw) as UserProgress;
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function setProgress(p: UserProgress): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
}

export function markCompleted(missionId: string, xp: number): UserProgress {
  const current = getProgress();
  if (current.completedMissions.includes(missionId)) return current;
  const updated: UserProgress = {
    ...current,
    completedMissions: [...current.completedMissions, missionId],
    totalXp: current.totalXp + xp,
  };
  setProgress(updated);
  return updated;
}

export function resetProgress(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}
