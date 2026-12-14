export type EmotionKey = 'happy' | 'scared' | 'angry';

export type AppView = 'play' | 'practice' | 'leaderboard';

export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'ROUND_SUMMARY';

export type SpeedLevel = 'gentle' | 'normal' | 'fast';

export interface FallingToken {
  id: string;
  emotion: EmotionKey;
  emoji: string;
  xPercent: number;
  yPercent: number;
  speed: number;
  swayOffset: number;
  swayAmplitude: number;
  scale: number;
  isGrabbed?: boolean;
}

export interface CaughtItem {
  id: string;
  emotion: EmotionKey;
  emoji: string;
}

export interface FeedbackPop {
  id: string;
  xPercent: number;
  yPercent: number;
  text: string;
  subtext?: string;
  tone: 'success' | 'error';
}

export interface LeaderboardEntry {
  id: string;
  studentName: string;
  score: number;
  accuracy: number;
  durationSeconds: number;
  speed: SpeedLevel;
  maxStreak: number;
  createdAt: string;
}

export interface GameConfig {
  studentName: string;
  speed: SpeedLevel;
  showWordHints: boolean;
  bilingualUI: boolean;
}
