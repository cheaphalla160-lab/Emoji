import { LeaderboardEntry } from '../types/game';

const STORAGE_KEY = 'emotion_catch_leaderboard_v1';

const DEFAULT_SEED_ENTRIES: LeaderboardEntry[] = [
  {
    id: 'seed-1',
    studentName: 'Chloe (Class 5A)',
    score: 1840,
    accuracy: 100,
    durationSeconds: 34,
    speed: 'normal',
    maxStreak: 15,
    createdAt: '2026-12-14T08:15:00.000Z',
  },
  {
    id: 'seed-2',
    studentName: 'Leo (Class 5B)',
    score: 1690,
    accuracy: 94,
    durationSeconds: 39,
    speed: 'normal',
    maxStreak: 11,
    createdAt: '2026-12-14T08:22:00.000Z',
  },
  {
    id: 'seed-3',
    studentName: 'Mia (Class 5A)',
    score: 1560,
    accuracy: 88,
    durationSeconds: 45,
    speed: 'gentle',
    maxStreak: 9,
    createdAt: '2026-12-14T08:30:00.000Z',
  },
];

export function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SEED_ENTRIES));
      return DEFAULT_SEED_ENTRIES;
    }
    const parsed = JSON.parse(raw) as LeaderboardEntry[];
    if (!Array.isArray(parsed)) return DEFAULT_SEED_ENTRIES;
    return sortLeaderboard(parsed);
  } catch {
    return DEFAULT_SEED_ENTRIES;
  }
}

export function sortLeaderboard(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
    return a.durationSeconds - b.durationSeconds;
  });
}

export function addLeaderboardEntry(entry: Omit<LeaderboardEntry, 'id' | 'createdAt'>): {
  entries: LeaderboardEntry[];
  newEntry: LeaderboardEntry;
  rank: number;
} {
  const existing = loadLeaderboard();
  const newEntry: LeaderboardEntry = {
    ...entry,
    id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  const updated = sortLeaderboard([...existing, newEntry]).slice(0, 30);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota issues
  }
  const rank = updated.findIndex((item) => item.id === newEntry.id) + 1;
  return { entries: updated, newEntry, rank };
}

export function clearLeaderboard(): LeaderboardEntry[] {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
  } catch {
    // Ignore
  }
  return [];
}
