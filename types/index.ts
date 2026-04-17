export interface Mission {
  id: string;
  order: number;
  title: string;
  feature: string;
  emoji: string;
  description: string;
  instructions: string[];
  rubric: string[];
  xp: number;
}

export interface ValidationResult {
  passed: boolean;
  feedback: string;
  xp: number;
}

export interface UserProgress {
  name: string;
  completedMissions: string[];
  totalXp: number;
}
