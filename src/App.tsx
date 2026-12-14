/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { GameArena, RoundResult } from './components/GameArena';
import { LeaderboardView } from './components/LeaderboardView';
import { TitleScreen } from './components/TitleScreen';
import { TopBar } from './components/TopBar';
import { VictoryModal } from './components/VictoryModal';
import { WordPracticeView } from './components/WordPracticeView';
import { AppView, GameConfig, GameState, LeaderboardEntry } from './types/game';
import { addLeaderboardEntry, clearLeaderboard, loadLeaderboard } from './utils/leaderboard';
import { soundEngine } from './utils/soundEngine';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('play');
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [roundKey, setRoundKey] = useState(0);

  const [musicEnabled, setMusicEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const [config, setConfig] = useState<GameConfig>({
    studentName: '',
    speed: 'normal',
    showWordHints: true,
    bilingualUI: true,
  });

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => loadLeaderboard());
  const [lastResult, setLastResult] = useState<{
    result: RoundResult;
    rank: number;
    entryId: string;
  } | null>(null);

  useEffect(() => {
    soundEngine.setPreferences({
      music: musicEnabled,
      sfx: true,
      voice: voiceEnabled,
    });
  }, [musicEnabled, voiceEnabled]);

  useEffect(() => {
    return () => {
      soundEngine.stopBackgroundMusic();
    };
  }, []);

  const handleToggleMusic = useCallback(() => {
    setMusicEnabled((prev) => {
      const next = !prev;
      soundEngine.setPreferences({ music: next });
      if (next) {
        soundEngine.startBackgroundMusic();
      } else {
        soundEngine.stopBackgroundMusic();
      }
      return next;
    });
  }, []);

  const handleToggleVoice = useCallback(() => {
    setVoiceEnabled((prev) => {
      const next = !prev;
      soundEngine.setPreferences({ voice: next });
      return next;
    });
  }, []);

  const handleUpdateConfig = useCallback((next: Partial<GameConfig>) => {
    setConfig((prev) => ({ ...prev, ...next }));
  }, []);

  const handleStartGame = useCallback(() => {
    setLastResult(null);
    setRoundKey((k) => k + 1);
    setActiveView('play');
    setGameState('PLAYING');
    if (musicEnabled) {
      soundEngine.startBackgroundMusic();
    }
  }, [musicEnabled]);

  const handleCompleteRound = useCallback(
    (result: RoundResult) => {
      const displayName = config.studentName.trim() || 'Guest Student';
      const saved = addLeaderboardEntry({
        studentName: displayName,
        score: result.score,
        accuracy: result.accuracy,
        durationSeconds: result.durationSeconds,
        speed: config.speed,
        maxStreak: result.maxStreak,
      });

      setLeaderboard(saved.entries);
      setLastResult({
        result,
        rank: saved.rank,
        entryId: saved.newEntry.id,
      });
      setGameState('ROUND_SUMMARY');
    },
    [config.speed, config.studentName]
  );

  const handleClearLeaderboard = useCallback(() => {
    setLeaderboard(clearLeaderboard());
    setLastResult(null);
  }, []);

  const handleChangeView = useCallback((view: AppView) => {
    setActiveView(view);
    if (view !== 'play' && gameState === 'ROUND_SUMMARY') {
      setGameState('TITLE_MENU');
    }
  }, [gameState]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F9FF] text-slate-800">
      <TopBar
        activeView={activeView}
        onChangeView={handleChangeView}
        musicEnabled={musicEnabled}
        onToggleMusic={handleToggleMusic}
        bilingualUI={config.bilingualUI}
      />

      <main className="flex-1">
        {activeView === 'play' && gameState === 'TITLE_MENU' && (
          <TitleScreen
            config={config}
            onUpdateConfig={handleUpdateConfig}
            onStartGame={handleStartGame}
          />
        )}

        {activeView === 'play' && (gameState === 'PLAYING' || gameState === 'ROUND_SUMMARY') && (
          <GameArena
            key={roundKey}
            config={config}
            voiceEnabled={voiceEnabled}
            onToggleVoice={handleToggleVoice}
            onExitToMenu={() => {
              setLastResult(null);
              setGameState('TITLE_MENU');
            }}
            onCompleteRound={handleCompleteRound}
          />
        )}

        {activeView === 'practice' && (
          <WordPracticeView
            bilingualUI={config.bilingualUI}
            onGoToPlay={() => {
              setActiveView('play');
              if (gameState === 'ROUND_SUMMARY') {
                setGameState('TITLE_MENU');
              }
            }}
          />
        )}

        {activeView === 'leaderboard' && (
          <LeaderboardView
            entries={leaderboard}
            bilingualUI={config.bilingualUI}
            highlightEntryId={lastResult?.entryId}
            onClearLeaderboard={handleClearLeaderboard}
            onPlayNow={() => {
              setActiveView('play');
              setGameState('TITLE_MENU');
            }}
          />
        )}
      </main>

      {activeView === 'play' && gameState === 'ROUND_SUMMARY' && lastResult && (
        <VictoryModal
          studentName={config.studentName.trim() || 'Guest Student'}
          result={lastResult.result}
          rank={lastResult.rank}
          bilingualUI={config.bilingualUI}
          onPlayAgain={handleStartGame}
          onOpenLeaderboard={() => {
            setGameState('TITLE_MENU');
            setActiveView('leaderboard');
          }}
        />
      )}

      <footer className="py-5 px-4 text-center text-xs text-slate-500 border-t border-slate-200/70 bg-white/60">
        <span>Emotion Catch</span>
        <span className="mx-2" aria-hidden="true">·</span>
        <span>happy / scared / angry</span>
      </footer>
    </div>
  );
}
