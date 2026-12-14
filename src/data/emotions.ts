import { EmotionKey, SpeedLevel } from '../types/game';

export interface EmotionDefinition {
  key: EmotionKey;
  word: string;
  phonetic: string;
  zhMeaning: string;
  leadEmoji: string;
  emojiPool: string[];
  targetCount: number;
  exampleSentence: string;
  exampleZh: string;
  teachingTip: string;
  accentHex: string;
  surfaceBgClass: string;
  borderClass: string;
  textClass: string;
  plateRimClass: string;
  plateInnerClass: string;
  keyShortcut: string;
}

export const EMOTION_LIST: EmotionDefinition[] = [
  {
    key: 'happy',
    word: 'happy',
    phonetic: '/ˈhæpi/',
    zhMeaning: '开心的；快乐的',
    leadEmoji: '😄',
    emojiPool: ['😄', '😊', '🥳', '😁', '🤩'],
    targetCount: 5,
    exampleSentence: 'I feel happy when I play games with my friends!',
    exampleZh: '当我和朋友一起玩游戏时，我感到很开心！',
    teachingTip: 'Bright smile, cheerful eyes — "I am happy!"',
    accentHex: '#D97706',
    surfaceBgClass: 'bg-amber-50',
    borderClass: 'border-amber-300',
    textClass: 'text-amber-800',
    plateRimClass: 'border-amber-300 bg-gradient-to-b from-amber-50 to-white',
    plateInnerClass: 'bg-amber-50/70 border-amber-200/80',
    keyShortcut: '1',
  },
  {
    key: 'scared',
    word: 'scared',
    phonetic: '/skeərd/',
    zhMeaning: '害怕的；惊恐的',
    leadEmoji: '😱',
    emojiPool: ['😱', '😨', '😰', '🫣', '😬'],
    targetCount: 5,
    exampleSentence: 'She feels scared when she hears loud thunder.',
    exampleZh: '当她听到响亮的雷声时，她感到害怕。',
    teachingTip: 'Wide eyes, trembling — "Don’t be scared!"',
    accentHex: '#4F46E5',
    surfaceBgClass: 'bg-indigo-50',
    borderClass: 'border-indigo-300',
    textClass: 'text-indigo-800',
    plateRimClass: 'border-indigo-300 bg-gradient-to-b from-indigo-50 to-white',
    plateInnerClass: 'bg-indigo-50/70 border-indigo-200/80',
    keyShortcut: '2',
  },
  {
    key: 'angry',
    word: 'angry',
    phonetic: '/ˈæŋɡri/',
    zhMeaning: '生气的；愤怒的',
    leadEmoji: '😡',
    emojiPool: ['😡', '😠', '🤬', '😤', '💢'],
    targetCount: 5,
    exampleSentence: 'He looks angry because someone broke his pencil.',
    exampleZh: '他看起来很生气，因为有人弄断了他的铅笔。',
    teachingTip: 'Furrowed brows, puffed cheeks — "Take a deep breath when angry!"',
    accentHex: '#DC2626',
    surfaceBgClass: 'bg-rose-50',
    borderClass: 'border-rose-300',
    textClass: 'text-rose-800',
    plateRimClass: 'border-rose-300 bg-gradient-to-b from-rose-50 to-white',
    plateInnerClass: 'bg-rose-50/70 border-rose-200/80',
    keyShortcut: '3',
  },
];

export const EMOTION_MAP: Record<EmotionKey, EmotionDefinition> = {
  happy: EMOTION_LIST[0],
  scared: EMOTION_LIST[1],
  angry: EMOTION_LIST[2],
};

export const TARGET_PER_PLATE = 5;
export const TOTAL_TARGET = 15;

export const SPEED_SETTINGS: Record<
  SpeedLevel,
  { labelEn: string; labelZh: string; baseSpeed: number; spawnIntervalMs: number; maxOnScreen: number }
> = {
  gentle: {
    labelEn: 'Gentle',
    labelZh: '慢速入门',
    baseSpeed: 10.5,
    spawnIntervalMs: 1450,
    maxOnScreen: 5,
  },
  normal: {
    labelEn: 'Standard',
    labelZh: '标准课堂',
    baseSpeed: 14.5,
    spawnIntervalMs: 1150,
    maxOnScreen: 6,
  },
  fast: {
    labelEn: 'Challenge',
    labelZh: '极速挑战',
    baseSpeed: 19.5,
    spawnIntervalMs: 900,
    maxOnScreen: 7,
  },
};
