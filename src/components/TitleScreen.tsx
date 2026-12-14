import { Play, Volume2 } from 'lucide-react';
import { EMOTION_LIST, SPEED_SETTINGS } from '../data/emotions';
import { GameConfig, SpeedLevel } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

interface TitleScreenProps {
  config: GameConfig;
  onUpdateConfig: (next: Partial<GameConfig>) => void;
  onStartGame: () => void;
}

const BACKDROP_URL = '/src/assets/images/emotion_sky_backdrop_1797245791227.jpg';

export function TitleScreen({ config, onUpdateConfig, onStartGame }: TitleScreenProps) {
  const speeds: SpeedLevel[] = ['gentle', 'normal', 'fast'];
  const zh = config.bilingualUI;

  return (
    <section className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="relative rounded-3xl overflow-hidden border border-sky-200/80 bg-gradient-to-b from-sky-100 via-sky-50 to-emerald-50 shadow-sm">
        {/* Storybook sky illustration backdrop */}
        <img
          src={BACKDROP_URL}
          alt="Sunny pastel sky and grassy meadow backdrop"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none select-none"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-white/55 via-white/40 to-white/70 pointer-events-none"
        />

        <div className="relative z-10 p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left column: Lesson overview + 3 clickable emotion cards */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div>
              <p className="text-sm font-medium text-sky-800 mb-2">
                {zh ? '高年级英语词汇互动 · Emotion Words' : 'Upper Elementary English · Emotion Words'}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight text-balance">
                {zh ? 'Catch 15 Emotions Into Your Plates' : 'Catch & Sort 15 Emotion Words'}
              </h1>
              <p className="mt-3 text-base sm:text-lg text-slate-700 max-w-xl leading-relaxed">
                {zh
                  ? '从天上接住 15 个表情：happy、scared、angry 各 5 个，拖动或点击放进对应的单词盘子里！'
                  : 'Catch falling emojis from the sky and sort 5 happy, 5 scared, and 5 angry into their matching plates.'}
              </p>
            </div>

            {/* 3 Target Words Preview (interactive sound + meaning) */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-base font-bold text-slate-800">
                  {zh ? '今日目标单词（点击听发音）' : 'Target Words (Tap to Listen)'}
                </h2>
                <span className="text-xs text-slate-600 font-mono-num">5 × 3 = 15 emojis</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {EMOTION_LIST.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => soundEngine.speakWord(item.word)}
                    className={`group text-left p-4 rounded-2xl border bg-white/95 hover:bg-white transition-all duration-150 hover:-translate-y-0.5 shadow-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${item.borderClass}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-4xl leading-none select-none" aria-hidden="true">
                        {item.leadEmoji}
                      </span>
                      <span
                        className="p-1.5 rounded-lg bg-slate-100 text-slate-600 group-hover:bg-amber-100 group-hover:text-amber-700 transition-colors"
                        aria-hidden="true"
                      >
                        <Volume2 className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="mt-3">
                      <div className="font-display text-xl font-bold text-slate-900">
                        {item.word}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 font-mono-num">
                        {item.phonetic}
                        {zh ? ` · ${item.zhMeaning}` : ''}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="text-sm text-slate-600 flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>{zh ? '玩法 1：直接拖拽掉落表情到盘子' : 'Drag falling emojis straight onto a plate'}</span>
              <span aria-hidden="true">·</span>
              <span>{zh ? '玩法 2：点选表情再点盘子（或按 1/2/3 键）' : 'Or tap an emoji then tap its plate (keys 1, 2, 3)'}</span>
            </div>
          </div>

          {/* Right column: Classroom Setup & Start */}
          <div className="lg:col-span-5 bg-white/95 rounded-2xl border border-slate-200/90 p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-xs">
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  {zh ? '准备开始游戏' : 'Ready to Play'}
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  {zh ? '输入学生姓名记录排行榜成绩' : 'Enter a student or team name for the class leaderboard.'}
                </p>
              </div>

              {/* Student Name Input */}
              <div>
                <label
                  htmlFor="student-name-input"
                  className="block text-sm font-semibold text-slate-700 mb-1.5"
                >
                  {zh ? '学生 / 小组名称 (Student Name)' : 'Student or Team Name'}
                </label>
                <input
                  id="student-name-input"
                  type="text"
                  maxLength={24}
                  value={config.studentName}
                  onChange={(e) => onUpdateConfig({ studentName: e.target.value })}
                  placeholder={zh ? '例如：Emma 或 Group A' : 'e.g. Emma or Group A'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base placeholder:text-slate-400 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-colors"
                />
              </div>

              {/* Speed Selector */}
              <div>
                <span className="block text-sm font-semibold text-slate-700 mb-1.5">
                  {zh ? '掉落速度 (Falling Speed)' : 'Falling Speed'}
                </span>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
                  {speeds.map((sp) => {
                    const active = config.speed === sp;
                    const preset = SPEED_SETTINGS[sp];
                    return (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => onUpdateConfig({ speed: sp })}
                        className={`py-2 px-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                          active
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {zh ? preset.labelZh : preset.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Classroom Teaching Toggles */}
              <div className="space-y-3 pt-1">
                <label className="flex items-center justify-between gap-3 cursor-pointer select-none">
                  <div>
                    <span className="block text-sm font-semibold text-slate-800">
                      {zh ? '在掉落表情上显示单词提示' : 'Show word hint on falling emojis'}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {zh ? '初学者可开启，熟练后可关闭盲猜' : 'Turn off to test pure emoji-to-word recognition'}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.showWordHints}
                    onChange={(e) => onUpdateConfig({ showWordHints: e.target.checked })}
                    className="w-5 h-5 accent-amber-500 rounded cursor-pointer shrink-0"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 cursor-pointer select-none">
                  <div>
                    <span className="block text-sm font-semibold text-slate-800">
                      {zh ? '中英双语教学界面' : 'Bilingual English / Chinese hints'}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {zh ? '关闭可切换为纯英文沉浸界面' : 'Switch off for full English immersion'}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.bilingualUI}
                    onChange={(e) => onUpdateConfig({ bilingualUI: e.target.checked })}
                    className="w-5 h-5 accent-amber-500 rounded cursor-pointer shrink-0"
                  />
                </label>
              </div>
            </div>

            <button
              type="button"
              onClick={onStartGame}
              className="w-full py-3.5 px-6 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-[0.99] text-white font-display text-lg font-bold flex items-center justify-center gap-2.5 shadow-sm transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>{zh ? '开始接表情游戏 · Start Game' : 'Start Game'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
