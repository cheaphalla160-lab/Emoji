import { Check, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EMOTION_LIST, EMOTION_MAP, SPEED_SETTINGS, TARGET_PER_PLATE, TOTAL_TARGET } from '../data/emotions';
import { CaughtItem, EmotionKey, FallingToken, FeedbackPop, GameConfig } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

const BACKDROP_URL = '/src/assets/images/emotion_sky_backdrop_1797245791227.jpg';

export interface RoundResult {
  score: number;
  accuracy: number;
  durationSeconds: number;
  maxStreak: number;
  totalAttempts: number;
}

interface GameArenaProps {
  config: GameConfig;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onExitToMenu: () => void;
  onCompleteRound: (result: RoundResult) => void;
}

interface DragState {
  tokenId: string;
  emotion: EmotionKey;
  emoji: string;
  clientX: number;
  clientY: number;
  startX: number;
  startY: number;
  movedEnough: boolean;
  hoveredPlate: EmotionKey | null;
}

export function GameArena({
  config,
  voiceEnabled,
  onToggleVoice,
  onExitToMenu,
  onCompleteRound,
}: GameArenaProps) {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const plateRefs = useRef<Record<EmotionKey, HTMLButtonElement | null>>({
    happy: null,
    scared: null,
    angry: null,
  });

  const [tokens, setTokens] = useState<FallingToken[]>([]);
  const [plates, setPlates] = useState<Record<EmotionKey, CaughtItem[]>>({
    happy: [],
    scared: [],
    angry: [],
  });
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [wobblePlate, setWobblePlate] = useState<EmotionKey | null>(null);
  const [pops, setPops] = useState<FeedbackPop[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [hintBanner, setHintBanner] = useState<string>('');

  const platesRef = useRef(plates);
  platesRef.current = plates;

  const isCompletedRef = useRef(false);
  const scoreRef = useRef(score);
  scoreRef.current = score;
  const maxStreakRef = useRef(maxStreak);
  maxStreakRef.current = maxStreak;
  const attemptsRef = useRef(attempts);
  attemptsRef.current = attempts;
  const correctRef = useRef(correctCount);
  correctRef.current = correctCount;
  const elapsedRef = useRef(elapsedSeconds);
  elapsedRef.current = elapsedSeconds;

  const totalCaught = plates.happy.length + plates.scared.length + plates.angry.length;
  const speedPreset = SPEED_SETTINGS[config.speed];
  const zh = config.bilingualUI;

  const selectedToken = useMemo(
    () => tokens.find((t) => t.id === selectedTokenId) ?? null,
    [tokens, selectedTokenId]
  );

  // Add transient floating feedback pop
  const addPop = useCallback(
    (xPercent: number, yPercent: number, text: string, tone: 'success' | 'error', subtext?: string) => {
      const id = `pop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setPops((prev) => [...prev.slice(-6), { id, xPercent, yPercent, text, subtext, tone }]);
      window.setTimeout(() => {
        setPops((prev) => prev.filter((p) => p.id !== id));
      }, 850);
    },
    []
  );

  // Spawn an emotion weighted heavily toward plates that are not yet 5/5
  const spawnToken = useCallback(() => {
    const currentPlates = platesRef.current;
    const needed: EmotionKey[] = (['happy', 'scared', 'angry'] as EmotionKey[]).filter(
      (key) => currentPlates[key].length < TARGET_PER_PLATE
    );
    if (needed.length === 0) return;

    // Weight by remaining slots needed so the final emotion appears reliably
    const weightedPool: EmotionKey[] = [];
    needed.forEach((key) => {
      const remaining = TARGET_PER_PLATE - currentPlates[key].length;
      for (let i = 0; i < remaining + 1; i++) {
        weightedPool.push(key);
      }
    });

    const chosenEmotion = weightedPool[Math.floor(Math.random() * weightedPool.length)];
    const def = EMOTION_MAP[chosenEmotion];
    const emoji = def.emojiPool[Math.floor(Math.random() * def.emojiPool.length)];

    const newToken: FallingToken = {
      id: `tok-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      emotion: chosenEmotion,
      emoji,
      xPercent: 10 + Math.random() * 80,
      yPercent: -6,
      speed: speedPreset.baseSpeed * (0.88 + Math.random() * 0.25),
      swayOffset: Math.random() * Math.PI * 2,
      swayAmplitude: 1.4 + Math.random() * 2.2,
      scale: 0.96 + Math.random() * 0.1,
    };

    setTokens((prev) => {
      if (prev.length >= speedPreset.maxOnScreen) return prev;
      return [...prev, newToken];
    });
  }, [speedPreset]);

  // Spawn initial pair immediately on mount
  useEffect(() => {
    spawnToken();
    const t = window.setTimeout(spawnToken, 500);
    return () => window.clearTimeout(t);
  }, [spawnToken]);

  // Periodic spawner
  useEffect(() => {
    if (isPaused || isCompletedRef.current) return;
    const interval = window.setInterval(() => {
      spawnToken();
    }, speedPreset.spawnIntervalMs);
    return () => window.clearInterval(interval);
  }, [isPaused, spawnToken, speedPreset.spawnIntervalMs]);

  // Elapsed timer
  useEffect(() => {
    if (isPaused || isCompletedRef.current) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  // Smooth 60fps falling animation loop
  useEffect(() => {
    if (isPaused || isCompletedRef.current) return;
    let frameId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      setTokens((prev) =>
        prev
          .map((tok) => {
            // Freeze falling if currently selected or dragged
            if (tok.id === selectedTokenId || tok.id === dragState?.tokenId) {
              return tok;
            }
            const nextY = tok.yPercent + tok.speed * dt;
            return { ...tok, yPercent: nextY };
          })
          .filter((tok) => tok.yPercent < 78)
      );

      frameId = requestAnimationFrame(step);
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [isPaused, selectedTokenId, dragState?.tokenId]);

  // Place a token onto a target plate
  const handlePlaceOnPlate = useCallback(
    (token: { id: string; emotion: EmotionKey; emoji: string; xPercent?: number }, targetPlate: EmotionKey) => {
      if (isCompletedRef.current || isPaused) return;

      const currentList = platesRef.current[targetPlate];
      setAttempts((a) => a + 1);

      // Check if plate is already full (5/5)
      if (currentList.length >= TARGET_PER_PLATE) {
        soundEngine.playGentleOops();
        setWobblePlate(targetPlate);
        window.setTimeout(() => setWobblePlate(null), 380);
        const msg = zh
          ? `${EMOTION_MAP[targetPlate].word} 盘子已经装满 5 个啦！`
          : `The ${targetPlate} plate already has 5/5!`;
        setHintBanner(msg);
        setSelectedTokenId(null);
        return;
      }

      // Check if emotion matches the plate
      if (token.emotion !== targetPlate) {
        soundEngine.playGentleOops();
        setStreak(0);
        setScore((s) => Math.max(0, s - 15));
        setWobblePlate(targetPlate);
        window.setTimeout(() => setWobblePlate(null), 380);

        const plateX = targetPlate === 'happy' ? 18 : targetPlate === 'scared' ? 50 : 82;
        addPop(plateX, 66, `Try ${token.emotion}!`, 'error');
        setHintBanner(
          zh
            ? `哎呀，这个表情是 ${token.emotion}（${EMOTION_MAP[token.emotion].zhMeaning}），再试试看！`
            : `Oops! That emoji feels ${token.emotion} — try the ${token.emotion} plate!`
        );
        soundEngine.speakWord(token.emotion);
        setSelectedTokenId(null);
        return;
      }

      // Correct match!
      const nextCount = currentList.length + 1;
      const plateCompleted = nextCount === TARGET_PER_PLATE;
      const nextStreak = streak + 1;
      const gained = 100 + Math.min(nextStreak - 1, 8) * 15 + (plateCompleted ? 80 : 0);

      soundEngine.playCorrectDrop(plateCompleted);
      soundEngine.speakWord(targetPlate);

      const plateX = targetPlate === 'happy' ? 18 : targetPlate === 'scared' ? 50 : 82;
      addPop(
        plateX,
        66,
        `+${gained} ${targetPlate}!`,
        'success',
        plateCompleted ? '5/5 Complete!' : undefined
      );

      setHintBanner(
        plateCompleted
          ? zh
            ? `太棒了！${targetPlate} 盘子集齐 5 个啦！`
            : `Awesome! ${targetPlate} plate is 5/5 complete!`
          : zh
          ? `接住啦！${targetPlate}（${EMOTION_MAP[targetPlate].zhMeaning}）`
          : `Great catch! ${targetPlate}!`
      );

      setTokens((prev) => prev.filter((t) => t.id !== token.id));
      setSelectedTokenId(null);
      setScore((s) => s + gained);
      setStreak(nextStreak);
      setMaxStreak((m) => Math.max(m, nextStreak));
      setCorrectCount((c) => c + 1);

      const updatedPlates: Record<EmotionKey, CaughtItem[]> = {
        ...platesRef.current,
        [targetPlate]: [
          ...currentList,
          { id: token.id, emotion: token.emotion, emoji: token.emoji },
        ],
      };
      setPlates(updatedPlates);

      const nextTotal =
        updatedPlates.happy.length + updatedPlates.scared.length + updatedPlates.angry.length;

      if (nextTotal >= TOTAL_TARGET && !isCompletedRef.current) {
        isCompletedRef.current = true;
        const finalAttempts = attemptsRef.current + 1;
        const finalCorrect = correctRef.current + 1;
        const accuracy = Math.round((finalCorrect / Math.max(finalAttempts, 1)) * 100);
        const finalScore = scoreRef.current + gained;
        const finalMaxStreak = Math.max(maxStreakRef.current, nextStreak);

        window.setTimeout(() => {
          soundEngine.playVictoryFanfare();
          onCompleteRound({
            score: finalScore,
            accuracy,
            durationSeconds: Math.max(1, elapsedRef.current),
            maxStreak: finalMaxStreak,
            totalAttempts: finalAttempts,
          });
        }, 480);
      }
    },
    [addPop, isPaused, onCompleteRound, streak, zh]
  );

  // Hit-test pointer position against the 3 plate buttons
  const findPlateUnderPoint = useCallback((clientX: number, clientY: number): EmotionKey | null => {
    for (const key of ['happy', 'scared', 'angry'] as EmotionKey[]) {
      const el = plateRefs.current[key];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      // Slightly generous hit padding (12px) for smooth classroom touch/mouse drops
      if (
        clientX >= rect.left - 12 &&
        clientX <= rect.right + 12 &&
        clientY >= rect.top - 16 &&
        clientY <= rect.bottom + 12
      ) {
        return key;
      }
    }
    return null;
  }, []);

  // Pointer down on a falling emoji starts drag or tap-select
  const handleTokenPointerDown = (e: React.PointerEvent, token: FallingToken) => {
    if (isPaused || isCompletedRef.current) return;
    e.preventDefault();
    e.stopPropagation();

    soundEngine.playCatchPop();
    soundEngine.speakWord(token.emotion);

    setDragState({
      tokenId: token.id,
      emotion: token.emotion,
      emoji: token.emoji,
      clientX: e.clientX,
      clientY: e.clientY,
      startX: e.clientX,
      startY: e.clientY,
      movedEnough: false,
      hoveredPlate: null,
    });
  };

  // Global window pointer move / up while dragging
  useEffect(() => {
    if (!dragState) return;

    const handleMove = (e: PointerEvent) => {
      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      const movedEnough = dragState.movedEnough || Math.hypot(dx, dy) > 10;
      const hoveredPlate = movedEnough ? findPlateUnderPoint(e.clientX, e.clientY) : null;

      setDragState((prev) =>
        prev
          ? {
              ...prev,
              clientX: e.clientX,
              clientY: e.clientY,
              movedEnough,
              hoveredPlate,
            }
          : null
      );
    };

    const handleUp = (e: PointerEvent) => {
      const hovered = findPlateUnderPoint(e.clientX, e.clientY);
      if (dragState.movedEnough && hovered) {
        handlePlaceOnPlate(
          { id: dragState.tokenId, emotion: dragState.emotion, emoji: dragState.emoji },
          hovered
        );
      } else if (!dragState.movedEnough) {
        // Quick tap: toggle selection so student can tap the matching plate!
        setSelectedTokenId((prev) => (prev === dragState.tokenId ? null : dragState.tokenId));
        setHintBanner(
          zh
            ? `已抓到 ${dragState.emoji}！请点击下方对应的单词盘子（或按 1/2/3）`
            : `Caught ${dragState.emoji}! Now tap the matching plate below (or press 1, 2, 3).`
        );
      }
      setDragState(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [dragState, findPlateUnderPoint, handlePlaceOnPlate, zh]);

  // Keyboard shortcuts 1, 2, 3 for placing selected token
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPaused || !selectedToken) return;
      if (e.key === '1') handlePlaceOnPlate(selectedToken, 'happy');
      if (e.key === '2') handlePlaceOnPlate(selectedToken, 'scared');
      if (e.key === '3') handlePlaceOnPlate(selectedToken, 'angry');
      if (e.key === 'Escape') setSelectedTokenId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePlaceOnPlate, isPaused, selectedToken]);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  return (
    <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
      {/* Clean Top HUD Bar */}
      <div className="mb-3 px-4 py-3 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3 text-sm sm:text-base">
          <span className="font-display font-bold text-slate-900">
            {config.studentName.trim() || 'Guest Student'}
          </span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="text-slate-600 font-medium">
            {zh ? '已收集' : 'Collected'}{' '}
            <strong className="font-mono-num text-slate-900">
              {totalCaught}/{TOTAL_TARGET}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-4 sm:gap-6 text-sm sm:text-base">
          <div>
            <span className="text-slate-500 mr-1.5">{zh ? '分数' : 'Score'}</span>
            <strong className="font-mono-num text-amber-600 text-lg">{score}</strong>
          </div>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <div>
            <span className="text-slate-500 mr-1.5">{zh ? '连击' : 'Streak'}</span>
            <strong className="font-mono-num text-slate-900">{streak}x</strong>
          </div>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <div>
            <span className="text-slate-500 mr-1.5">{zh ? '用时' : 'Time'}</span>
            <strong className="font-mono-num text-slate-900">{formatTime(elapsedSeconds)}</strong>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleVoice}
            title={voiceEnabled ? 'Mute Spoken Words' : 'Enable Spoken Words'}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
              voiceEnabled
                ? 'bg-sky-50 border-sky-200 text-sky-800 hover:bg-sky-100'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{voiceEnabled ? (zh ? '发音开' : 'Voice On') : (zh ? '发音关' : 'Voice Off')}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{isPaused ? (zh ? '继续' : 'Resume') : (zh ? '暂停' : 'Pause')}</span>
          </button>

          <button
            type="button"
            onClick={onExitToMenu}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{zh ? '重设' : 'Setup'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Sky Stage */}
      <div
        ref={arenaRef}
        className="relative w-full h-[560px] sm:h-[620px] rounded-3xl overflow-hidden border border-sky-200 bg-gradient-to-b from-sky-100 via-sky-50 to-emerald-50 select-none shadow-sm"
      >
        {/* Illustrated Sky & Meadow Backdrop */}
        <img
          src={BACKDROP_URL}
          alt="Pastel morning sky and green meadow"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        {/* Gentle readability veil over top sky */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-emerald-950/5 pointer-events-none"
        />

        {/* Contextual Hint Line (clean unboxed caption) */}
        <div className="relative z-20 pt-3 px-4 flex justify-center pointer-events-none">
          <div className="px-4 py-1.5 rounded-full bg-white/85 backdrop-blur-xs border border-white/80 text-xs sm:text-sm font-medium text-slate-700 shadow-xs text-center max-w-xl">
            {hintBanner ||
              (zh
                ? '接住掉落的表情，拖动或点击放入 happy / scared / angry 盘子里（各 5 个）'
                : 'Drag or tap falling emojis into the matching happy, scared, or angry plates (5 each).')}
          </div>
        </div>

        {/* Falling Emotion Emojis */}
        <div className="absolute inset-0 z-20 overflow-hidden pointer-events-none">
          {tokens.map((tok) => {
            const isBeingDragged = dragState?.tokenId === tok.id && dragState.movedEnough;
            const isSelected = selectedTokenId === tok.id;
            const swayX = Math.sin(tok.yPercent * 0.12 + tok.swayOffset) * tok.swayAmplitude;

            if (isBeingDragged) return null;

            return (
              <button
                key={tok.id}
                type="button"
                onPointerDown={(e) => handleTokenPointerDown(e, tok)}
                aria-label={`Catch ${tok.emotion} emoji`}
                style={{
                  left: `${Math.min(90, Math.max(10, tok.xPercent + swayX))}%`,
                  top: `${tok.yPercent}%`,
                  transform: `translate(-50%, -50%) scale(${isSelected ? 1.16 : tok.scale})`,
                }}
                className={`pointer-events-auto absolute flex flex-col items-center justify-center rounded-full transition-shadow duration-150 cursor-grab active:cursor-grabbing touch-none focus-visible:outline-2 focus-visible:outline-amber-500 ${
                  isSelected
                    ? 'w-20 h-20 sm:w-22 sm:h-22 bg-amber-50 ring-4 ring-amber-400 shadow-lg z-30'
                    : 'w-16 h-16 sm:w-20 sm:h-20 bg-white/92 hover:bg-white border border-sky-200/90 shadow-md hover:shadow-lg'
                }`}
              >
                <span className="text-4xl sm:text-[42px] leading-none pointer-events-none">
                  {tok.emoji}
                </span>
                {config.showWordHints && (
                  <span className="mt-0.5 text-[11px] font-display font-bold text-slate-700 leading-none pointer-events-none">
                    {tok.emotion}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Floating Feedback Pops (+100 / Try again) */}
        <div className="absolute inset-0 z-30 pointer-events-none">
          {pops.map((pop) => (
            <div
              key={pop.id}
              style={{ left: `${pop.xPercent}%`, top: `${pop.yPercent}%` }}
              className="absolute animate-burst-up text-center"
            >
              <div
                className={`font-display text-lg sm:text-xl font-extrabold drop-shadow-xs whitespace-nowrap ${
                  pop.tone === 'success' ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {pop.text}
              </div>
              {pop.subtext && (
                <div className="text-xs font-bold text-amber-700 whitespace-nowrap">
                  {pop.subtext}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Bottom Plates Zone (3 Ceramic Plates on the Meadow) */}
        <div className="absolute bottom-0 inset-x-0 z-20 px-3 sm:px-6 pb-4 sm:pb-6 pt-6 bg-gradient-to-t from-emerald-900/10 via-transparent to-transparent">
          <div className="grid grid-cols-3 gap-2.5 sm:gap-5 max-w-4xl mx-auto items-end">
            {EMOTION_LIST.map((emotion) => {
              const items = plates[emotion.key];
              const isFull = items.length >= TARGET_PER_PLATE;
              const isDropHover = dragState?.hoveredPlate === emotion.key;
              const isWobbling = wobblePlate === emotion.key;
              const canAcceptTap = Boolean(selectedToken) && !isFull;

              return (
                <div key={emotion.key} className="flex flex-col items-center">
                  {/* Ceramic Plate Interactive Target */}
                  <button
                    ref={(el) => {
                      plateRefs.current[emotion.key] = el;
                    }}
                    type="button"
                    onClick={() => {
                      if (selectedToken) {
                        handlePlaceOnPlate(selectedToken, emotion.key);
                      } else {
                        soundEngine.speakWord(emotion.word);
                      }
                    }}
                    className={`relative w-full rounded-[28px] sm:rounded-[36px] p-2.5 sm:p-4 border-2 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${
                      emotion.plateRimClass
                    } ${
                      isDropHover
                        ? 'scale-[1.04] ring-4 ring-amber-400 shadow-lg'
                        : canAcceptTap
                        ? 'hover:-translate-y-1 shadow-md ring-2 ring-sky-300/70'
                        : 'shadow-sm hover:shadow-md'
                    } ${isWobbling ? 'animate-plate-wobble' : ''}`}
                  >
                    {/* Inner Recessed Ceramic Dish holding up to 5 caught emojis */}
                    <div
                      className={`w-full min-h-[76px] sm:min-h-[92px] rounded-2xl sm:rounded-3xl border px-2 py-2 flex flex-wrap items-center justify-center gap-1 sm:gap-1.5 ${emotion.plateInnerClass}`}
                    >
                      {Array.from({ length: TARGET_PER_PLATE }).map((_, idx) => {
                        const caught = items[idx];
                        return (
                          <div
                            key={idx}
                            className={`w-7 h-7 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all ${
                              caught
                                ? 'bg-white shadow-xs animate-pop-in border border-slate-200/70'
                                : 'border border-dashed border-slate-300/80 bg-white/40'
                            }`}
                          >
                            {caught ? (
                              <span className="text-lg sm:text-2xl leading-none" aria-label={caught.emotion}>
                                {caught.emoji}
                              </span>
                            ) : (
                              <span className="text-[10px] font-mono-num text-slate-400">
                                {idx + 1}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Plate Word Label + Speaker + Progress Count */}
                    <div className="mt-2.5 flex items-center justify-between gap-1 px-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-display text-base sm:text-xl font-extrabold text-slate-900 truncate">
                          {emotion.word}
                        </span>
                        <span
                          role="button"
                          tabIndex={0}
                          aria-label={`Pronounce ${emotion.word}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            soundEngine.speakWord(emotion.word);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.stopPropagation();
                              soundEngine.speakWord(emotion.word);
                            }
                          }}
                          className="p-1 rounded-md text-slate-500 hover:text-amber-700 hover:bg-amber-100/70 transition-colors shrink-0"
                        >
                          <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </span>
                      </div>

                      <div className="flex items-center gap-1 font-mono-num text-xs sm:text-sm font-bold shrink-0">
                        {isFull ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <Check className="w-4 h-4 stroke-[2.5]" />
                            <span>5/5</span>
                          </span>
                        ) : (
                          <span className="text-slate-600">{items.length}/5</span>
                        )}
                      </div>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pause Overlay */}
        {isPaused && (
          <div className="absolute inset-0 z-40 bg-slate-900/35 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 max-w-sm w-full text-center shadow-lg">
              <h3 className="font-display text-2xl font-bold text-slate-900">
                {zh ? '游戏已暂停' : 'Game Paused'}
              </h3>
              <p className="text-sm text-slate-600 mt-1.5">
                {zh ? '点击继续回到天空中抓表情！' : 'Click Resume when the class is ready to continue.'}
              </p>
              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsPaused(false)}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm cursor-pointer"
                >
                  {zh ? '继续游戏' : 'Resume'}
                </button>
                <button
                  type="button"
                  onClick={onExitToMenu}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm cursor-pointer"
                >
                  {zh ? '返回设置' : 'Back to Setup'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Floating Dragged Emoji Follower */}
      {dragState && dragState.movedEnough && (
        <div
          style={{
            left: dragState.clientX,
            top: dragState.clientY,
            transform: 'translate(-50%, -50%) scale(1.18)',
          }}
          className="fixed z-50 pointer-events-none w-20 h-20 rounded-full bg-white border-2 border-amber-400 shadow-xl flex flex-col items-center justify-center"
        >
          <span className="text-[44px] leading-none">{dragState.emoji}</span>
          {config.showWordHints && (
            <span className="text-[11px] font-display font-bold text-slate-800 leading-none">
              {dragState.emotion}
            </span>
          )}
        </div>
      )}
    </section>
  );
}
