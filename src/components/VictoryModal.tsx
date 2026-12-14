import { Award, RotateCcw, Trophy, Volume2 } from 'lucide-react';
import { EMOTION_LIST } from '../data/emotions';
import { soundEngine } from '../utils/soundEngine';
import { RoundResult } from './GameArena';

interface VictoryModalProps {
  studentName: string;
  result: RoundResult;
  rank: number;
  bilingualUI: boolean;
  onPlayAgain: () => void;
  onOpenLeaderboard: () => void;
}

export function VictoryModal({
  studentName,
  result,
  rank,
  bilingualUI,
  onPlayAgain,
  onOpenLeaderboard,
}: VictoryModalProps) {
  const zh = bilingualUI;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-heading"
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full p-6 sm:p-8 shadow-xl animate-pop-in">
        <div className="flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 text-amber-600 font-display font-bold text-sm">
            <Award className="w-5 h-5" />
            <span>{zh ? `排行榜第 #${rank} 名` : `Class Rank #${rank}`}</span>
          </div>
          <span className="text-xs text-slate-500 font-mono-num">15 / 15 Collected</span>
        </div>

        <h2
          id="victory-heading"
          className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2"
        >
          {zh
            ? `太棒了，${studentName || '同学'}！`
            : `Well Done, ${studentName || 'Champion'}!`}
        </h2>
        <p className="text-sm sm:text-base text-slate-600 mt-1">
          {zh
            ? '你成功接住了 5 个 happy、5 个 scared 和 5 个 angry！'
            : 'You sorted all 5 happy, 5 scared, and 5 angry emojis into their plates!'}
        </p>

        {/* Score Breakdown */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 rounded-2xl border border-slate-200/80 p-4">
          <div>
            <div className="text-xs text-slate-500">{zh ? '总分' : 'Score'}</div>
            <div className="font-mono-num text-xl font-bold text-amber-600 mt-0.5">
              {result.score}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">{zh ? '准确率' : 'Accuracy'}</div>
            <div className="font-mono-num text-xl font-bold text-slate-900 mt-0.5">
              {result.accuracy}%
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">{zh ? '用时' : 'Time'}</div>
            <div className="font-mono-num text-xl font-bold text-slate-900 mt-0.5">
              {result.durationSeconds}s
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">{zh ? '最高连击' : 'Best Streak'}</div>
            <div className="font-mono-num text-xl font-bold text-slate-900 mt-0.5">
              {result.maxStreak}x
            </div>
          </div>
        </div>

        {/* Quick 3-Word Review */}
        <div className="mt-5">
          <div className="text-xs font-semibold text-slate-500 mb-2">
            {zh ? '单词巩固（点击跟读）' : 'Word Review (Tap to Hear)'}
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {EMOTION_LIST.map((em) => (
              <button
                key={em.key}
                type="button"
                onClick={() => soundEngine.speakWord(em.word)}
                className={`p-2.5 rounded-xl border text-center hover:shadow-xs transition-all cursor-pointer ${em.surfaceBgClass} ${em.borderClass}`}
              >
                <div className="text-2xl leading-none">{em.leadEmoji}</div>
                <div className="mt-1.5 inline-flex items-center justify-center gap-1 font-display text-sm font-bold text-slate-900">
                  <span>{em.word}</span>
                  <Volume2 className="w-3.5 h-3.5 text-slate-500" />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="w-full sm:flex-1 py-3 px-5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{zh ? '再玩一局 · Play Again' : 'Play Again'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="w-full sm:w-auto py-3 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-display font-bold text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Trophy className="w-4 h-4 text-amber-600" />
            <span>{zh ? '看排行榜' : 'Leaderboard'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
