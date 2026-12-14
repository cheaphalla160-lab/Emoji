import { CheckCircle2, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { EMOTION_LIST, EMOTION_MAP } from '../data/emotions';
import { EmotionKey } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

interface WordPracticeViewProps {
  bilingualUI: boolean;
  onGoToPlay: () => void;
}

export function WordPracticeView({ bilingualUI, onGoToPlay }: WordPracticeViewProps) {
  const zh = bilingualUI;
  const [quizTarget, setQuizTarget] = useState<EmotionKey>('happy');
  const [quizEmoji, setQuizEmoji] = useState<string>('😄');
  const [quizFeedback, setQuizFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const pickNewQuiz = () => {
    const nextItem = EMOTION_LIST[Math.floor(Math.random() * EMOTION_LIST.length)];
    const emoji = nextItem.emojiPool[Math.floor(Math.random() * nextItem.emojiPool.length)];
    setQuizTarget(nextItem.key);
    setQuizEmoji(emoji);
    setQuizFeedback(null);
    soundEngine.speakWord(nextItem.word);
  };

  const handleAnswerQuiz = (chosen: EmotionKey) => {
    if (chosen === quizTarget) {
      soundEngine.playCorrectDrop(false);
      setQuizFeedback({
        ok: true,
        msg: zh ? `答对啦！这就是 ${quizTarget}！` : `Correct! That word is ${quizTarget}!`,
      });
    } else {
      soundEngine.playGentleOops();
      setQuizFeedback({
        ok: false,
        msg: zh ? `再听一遍试试看，刚才读的是 ${quizTarget} 哦！` : `Listen again — try matching the spoken word!`,
      });
    }
  };

  return (
    <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-sky-700">
            {zh ? '视觉 + 听觉单词精学' : 'Visual & Auditory Vocabulary Studio'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1 text-balance">
            {zh ? 'Emotion Words: happy, scared, angry' : 'Meet Today’s 3 Emotion Words'}
          </h1>
          <p className="text-slate-600 mt-1.5 max-w-2xl">
            {zh
              ? '点击单词或例句即可播放标准英语发音，配合表情库帮助孩子们建立词义联想。'
              : 'Tap any word or sentence below to hear clear English pronunciation and practice with expressive emojis.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToPlay}
          className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-sm sm:text-base whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          {zh ? '去玩接表情游戏' : 'Play Catch Game'}
        </button>
      </div>

      {/* 3 Word Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {EMOTION_LIST.map((item) => (
          <div
            key={item.key}
            className={`rounded-3xl border bg-white p-6 flex flex-col justify-between gap-5 shadow-xs ${item.borderClass}`}
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-3xl font-extrabold text-slate-900">
                    {item.word}
                  </h2>
                  <p className="text-sm text-slate-500 font-mono-num mt-0.5">
                    {item.phonetic}
                    {zh ? ` · ${item.zhMeaning}` : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => soundEngine.speakWord(item.word)}
                  aria-label={`Listen to ${item.word}`}
                  className="p-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 transition-colors cursor-pointer shrink-0"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>

              {/* Expressive Emoji Row */}
              <div className={`mt-5 p-3.5 rounded-2xl border flex items-center justify-around ${item.surfaceBgClass} ${item.borderClass}`}>
                {item.emojiPool.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => soundEngine.speakWord(item.word)}
                    className="text-3xl hover:scale-125 transition-transform cursor-pointer leading-none p-1"
                    title={`Say ${item.word}`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>

            {/* Example Sentence */}
            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => soundEngine.speakWord(item.exampleSentence, 0.88)}
                className="w-full text-left group cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm sm:text-base font-medium text-slate-800 group-hover:text-amber-700 transition-colors leading-relaxed">
                    “{item.exampleSentence}”
                  </p>
                  <Volume2 className="w-4 h-4 text-slate-400 group-hover:text-amber-600 shrink-0 mt-1" />
                </div>
                {zh && (
                  <p className="text-xs text-slate-500 mt-1">{item.exampleZh}</p>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Listen & Match Mini Activity */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              {zh ? '课堂听音小测验 · Listen & Match' : 'Quick Listen & Match Check'}
            </h2>
            <p className="text-sm text-slate-600">
              {zh
                ? '点击播放发音按钮，让孩子选出听到的情绪单词。'
                : 'Press Listen and choose the matching emotion word.'}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => soundEngine.speakWord(quizTarget)}
                className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Volume2 className="w-4 h-4" />
                <span>{zh ? '播放单词发音' : 'Listen to Word'}</span>
              </button>
              <button
                type="button"
                onClick={pickNewQuiz}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm cursor-pointer transition-colors"
              >
                {zh ? '换一题' : 'Next Word'}
              </button>
            </div>
          </div>

          <div className="flex flex-col items-start md:items-end gap-3">
            <div className="flex items-center gap-3">
              {EMOTION_LIST.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleAnswerQuiz(opt.key)}
                  className="px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-amber-50 hover:border-amber-300 font-display text-lg font-bold text-slate-900 transition-all cursor-pointer flex items-center gap-2"
                >
                  <span className="text-2xl leading-none">
                    {opt.key === quizTarget && quizFeedback?.ok ? quizEmoji : opt.leadEmoji}
                  </span>
                  <span>{opt.word}</span>
                </button>
              ))}
            </div>

            {quizFeedback && (
              <div
                className={`text-sm font-semibold inline-flex items-center gap-1.5 ${
                  quizFeedback.ok ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {quizFeedback.ok && <CheckCircle2 className="w-4 h-4" />}
                <span>
                  {quizFeedback.msg}
                  {quizFeedback.ok && zh ? ` (${EMOTION_MAP[quizTarget].zhMeaning})` : ''}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
