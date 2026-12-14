import { Medal, Play, Trash2, Trophy } from 'lucide-react';
import { useState } from 'react';
import { SPEED_SETTINGS } from '../data/emotions';
import { LeaderboardEntry, SpeedLevel } from '../types/game';

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  bilingualUI: boolean;
  highlightEntryId?: string | null;
  onClearLeaderboard: () => void;
  onPlayNow: () => void;
}

export function LeaderboardView({
  entries,
  bilingualUI,
  highlightEntryId,
  onClearLeaderboard,
  onPlayNow,
}: LeaderboardViewProps) {
  const [speedFilter, setSpeedFilter] = useState<'all' | SpeedLevel>('all');
  const [confirmClear, setConfirmClear] = useState(false);
  const zh = bilingualUI;

  const filtered =
    speedFilter === 'all' ? entries : entries.filter((e) => e.speed === speedFilter);

  const topThree = filtered.slice(0, 3);

  return (
    <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-amber-700">
            {zh ? '班级光荣榜 · Classroom High Scores' : 'Classroom High Scores'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
            {zh ? '分数排行榜 · Leaderboard' : 'Emotion Catch Leaderboard'}
          </h1>
          <p className="text-slate-600 mt-1">
            {zh
              ? '按总分、准确率与完成时间排名，鼓励孩子们又准又快识记单词！'
              : 'Ranked by total score, accuracy, and completion speed across 15 caught emojis.'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {entries.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>{zh ? '清空记录' : 'Clear Scores'}</span>
            </button>
          )}
          {confirmClear && (
            <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-xl">
              <span className="text-xs font-semibold text-rose-800">
                {zh ? '确认清空？' : 'Clear all?'}
              </span>
              <button
                type="button"
                onClick={() => {
                  onClearLeaderboard();
                  setConfirmClear(false);
                }}
                className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
              >
                {zh ? '确认' : 'Yes'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-2.5 py-1 rounded-lg bg-white text-slate-700 text-xs font-semibold border border-slate-200 cursor-pointer"
              >
                {zh ? '取消' : 'Cancel'}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onPlayNow}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{zh ? '挑战榜单' : 'Play Now'}</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
        {(['all', 'gentle', 'normal', 'fast'] as const).map((tab) => {
          const active = speedFilter === tab;
          const label =
            tab === 'all'
              ? zh
                ? '全部速度'
                : 'All Speeds'
              : zh
              ? SPEED_SETTINGS[tab].labelZh
              : SPEED_SETTINGS[tab].labelEn;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setSpeedFilter(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Top 3 Podium Cards */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topThree.map((entry, idx) => {
            const medalColors = [
              'text-amber-600 border-amber-300 bg-amber-50/40',
              'text-slate-600 border-slate-300 bg-slate-50/60',
              'text-orange-700 border-orange-200 bg-orange-50/40',
            ];
            return (
              <div
                key={entry.id}
                className={`rounded-2xl border p-5 bg-white shadow-xs ${
                  idx === 0 ? 'border-amber-300' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm font-display font-bold ${
                      medalColors[idx]?.split(' ')[0] ?? 'text-slate-600'
                    }`}
                  >
                    {idx === 0 ? <Trophy className="w-4 h-4" /> : <Medal className="w-4 h-4" />}
                    <span>#{idx + 1}</span>
                  </span>
                  <span className="text-xs text-slate-500">
                    {zh ? SPEED_SETTINGS[entry.speed].labelZh : SPEED_SETTINGS[entry.speed].labelEn}
                  </span>
                </div>
                <div className="mt-2 font-display text-xl font-bold text-slate-900 truncate">
                  {entry.studentName}
                </div>
                <div className="mt-3 flex items-baseline justify-between border-t border-slate-100 pt-3">
                  <span className="font-mono-num text-2xl font-bold text-amber-600">
                    {entry.score}
                  </span>
                  <span className="text-xs text-slate-500 font-mono-num">
                    {entry.accuracy}% · {entry.durationSeconds}s
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Scores Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Trophy className="w-10 h-10 text-slate-300 mx-auto" />
            <h2 className="font-display text-lg font-bold text-slate-900 mt-3">
              {zh ? '暂无成绩记录' : 'No scores recorded yet'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {zh
                ? '完成一局 15 个表情接盘挑战，名字就会出现在这里！'
                : 'Complete a 15-emoji round to claim the #1 spot on the class leaderboard.'}
            </p>
            <button
              type="button"
              onClick={onPlayNow}
              className="mt-5 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-sm cursor-pointer"
            >
              {zh ? '开始第一局' : 'Start First Round'}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <th className="py-3.5 px-5">{zh ? '名次' : 'Rank'}</th>
                  <th className="py-3.5 px-5">{zh ? '学生 / 小组' : 'Student / Team'}</th>
                  <th className="py-3.5 px-5">{zh ? '速度模式' : 'Speed'}</th>
                  <th className="py-3.5 px-5 text-right">{zh ? '准确率' : 'Accuracy'}</th>
                  <th className="py-3.5 px-5 text-right">{zh ? '连击' : 'Streak'}</th>
                  <th className="py-3.5 px-5 text-right">{zh ? '用时' : 'Time'}</th>
                  <th className="py-3.5 px-5 text-right">{zh ? '总分' : 'Score'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((entry, idx) => {
                  const isHighlighted = entry.id === highlightEntryId;
                  return (
                    <tr
                      key={entry.id}
                      className={
                        isHighlighted
                          ? 'bg-amber-50/70 font-semibold'
                          : 'hover:bg-slate-50/70 transition-colors'
                      }
                    >
                      <td className="py-3.5 px-5 font-mono-num text-slate-600">#{idx + 1}</td>
                      <td className="py-3.5 px-5 font-display font-bold text-slate-900">
                        {entry.studentName}
                      </td>
                      <td className="py-3.5 px-5 text-slate-600">
                        {zh
                          ? SPEED_SETTINGS[entry.speed].labelZh
                          : SPEED_SETTINGS[entry.speed].labelEn}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono-num text-slate-700">
                        {entry.accuracy}%
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono-num text-slate-700">
                        {entry.maxStreak}x
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono-num text-slate-700">
                        {entry.durationSeconds}s
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono-num font-bold text-amber-600">
                        {entry.score}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
