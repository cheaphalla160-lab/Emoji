import { Music, VolumeX } from 'lucide-react';
import { AppView } from '../types/game';

interface TopBarProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  bilingualUI: boolean;
}

export function TopBar({
  activeView,
  onChangeView,
  musicEnabled,
  onToggleMusic,
  bilingualUI,
}: TopBarProps) {
  const navItems: { id: AppView; labelEn: string; labelZh: string }[] = [
    { id: 'play', labelEn: 'Play Game', labelZh: '词汇游戏' },
    { id: 'practice', labelEn: 'Word Lab', labelZh: '单词练习' },
    { id: 'leaderboard', labelEn: 'Leaderboard', labelZh: '排行榜' },
  ];

  return (
    <header className="w-full bg-white/95 backdrop-blur-sm border-b border-slate-200/80 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand wordmark (single text element) */}
        <button
          type="button"
          onClick={() => onChangeView('play')}
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-amber-600 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 rounded-md"
        >
          Emotion Catch
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Primary Navigation" className="flex items-center gap-4 sm:gap-7 overflow-x-auto">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                className={`relative py-2 text-sm sm:text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${
                  isActive
                    ? 'text-slate-900 font-semibold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {bilingualUI ? `${item.labelEn} · ${item.labelZh}` : item.labelEn}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary audio control */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onToggleMusic}
            aria-pressed={musicEnabled}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${
              musicEnabled
                ? 'bg-amber-500 text-white hover:bg-amber-600 shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {musicEnabled ? <Music className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>{musicEnabled ? (bilingualUI ? 'Music On' : 'Music On') : 'Music Off'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
