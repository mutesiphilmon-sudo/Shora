import { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  MessageCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { evaluateQuizScore, selectQuizQuestions, splitAmountByRatios } from '../game/engine';
import { QUESTS, formatRwf, formatRwfSigned } from '../game/questsData';
import { QUIZ_DIFFICULTIES, QUIZ_TOPICS } from '../game/quizData';
import { playCoinSound, playSuccessChime } from '../game/sound';
import type {
  QuestId,
  QuizAttemptSummary,
  QuizDifficulty,
  QuizQuestion,
  QuizTopic,
  SplitRatios,
} from '../game/types';

interface QuizAcademyViewProps {
  soundEnabled: boolean;
  splitRatios: SplitRatios;
  quizHistory: QuizAttemptSummary[];
  onCompleteQuiz: (attempt: QuizAttemptSummary) => void;
  onJumpToQuest: (questId: QuestId) => void;
  onAskAline: (prefillQuestion: string) => void;
}

type QuizPhase = 'setup' | 'playing' | 'summary';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function QuizAcademyView({
  soundEnabled,
  splitRatios,
  quizHistory,
  onCompleteQuiz,
  onJumpToQuest,
  onAskAline,
}: QuizAcademyViewProps) {
  const [phase, setPhase] = useState<QuizPhase>('setup');
  const [selectedTopic, setSelectedTopic] = useState<QuizTopic>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<QuizDifficulty | 'mixed'>('starter');
  const [questionLimit, setQuestionLimit] = useState<5 | 8>(5);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [latestSummary, setLatestSummary] = useState<QuizAttemptSummary | null>(null);

  const startQuiz = () => {
    const picked = selectQuizQuestions(selectedTopic, selectedDifficulty, questionLimit);
    setQuestions(picked);
    setCurrentIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setLatestSummary(null);
    setPhase('playing');
  };

  const handleSelectOption = (optionIndex: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optionIndex);

    const currentQ = questions[currentIndex];
    if (optionIndex === currentQ.correctIndex) {
      playSuccessChime(soundEnabled);
      setCorrectCount((prev) => prev + 1);
    } else {
      playCoinSound(soundEnabled);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      return;
    }

    const finalCorrect = correctCount;
    const evaluation = evaluateQuizScore(finalCorrect, questions.length);
    const difficultyValue: QuizDifficulty =
      selectedDifficulty === 'smart-saver' ? 'smart-saver' : 'starter';

    const attempt: QuizAttemptSummary = {
      id: `qa_${Date.now()}`,
      topic: selectedTopic,
      difficulty: difficultyValue,
      correctCount: finalCorrect,
      totalQuestions: questions.length,
      accuracyPct: evaluation.accuracyPct,
      rewardRwf: evaluation.totalRewardRwf,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    if (evaluation.mastered) {
      playSuccessChime(soundEnabled);
    } else {
      playCoinSound(soundEnabled);
    }

    setLatestSummary(attempt);
    onCompleteQuiz(attempt);
    setPhase('summary');
  };

  const currentQuestion = questions[currentIndex];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#14231A] [text-wrap:balance]">
            Kigali Money Quiz Academy
          </h1>
          <p className="text-sm text-[#4A5B51] mt-1">
            Choose a topic and level to test your money smarts, earn 300 RWF per right answer, and
            unlock the +500 RWF Scholar Mastery Bonus at 80%+.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskAline('Hi Guide Aline! Can you give me a quick study tip before my money quiz?')
          }
          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-[#D4D0C4] bg-white hover:bg-[#FAF9F5] text-sm font-semibold text-[#143325] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <MessageCircle className="w-4 h-4 text-emerald-700" aria-hidden="true" />
          <span>Ask Guide Aline</span>
        </button>
      </div>

      {phase === 'setup' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-[#E5E2D9] rounded-2xl p-6 sm:p-7 space-y-6">
            <div>
              <h2 className="font-display text-lg font-bold text-[#14231A] mb-3">
                1. Pick Your Quiz Topic
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {QUIZ_TOPICS.map((topic) => {
                  const active = selectedTopic === topic.id;
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => setSelectedTopic(topic.id)}
                      className={`text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                        active
                          ? 'bg-emerald-50 border-emerald-600 text-[#14231A]'
                          : 'bg-[#FAF9F5] border-[#E5E2D9] hover:border-[#C8C3B4] text-[#1C241E]'
                      }`}
                    >
                      <span className="block font-display font-bold text-base">
                        {topic.label}
                      </span>
                      <span className="block text-xs text-[#4A5B51] mt-1 leading-relaxed">
                        {topic.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-[#EFECE4] grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h2 className="font-display text-lg font-bold text-[#14231A] mb-3">
                  2. Choose Difficulty Option
                </h2>
                <div className="space-y-2.5">
                  {QUIZ_DIFFICULTIES.map((diff) => {
                    const active = selectedDifficulty === diff.id;
                    return (
                      <button
                        key={diff.id}
                        type="button"
                        onClick={() => setSelectedDifficulty(diff.id)}
                        className={`w-full text-left rounded-xl border px-4 py-3 transition-colors cursor-pointer ${
                          active
                            ? 'bg-emerald-50 border-emerald-600 text-[#14231A]'
                            : 'bg-[#FAF9F5] border-[#E5E2D9] hover:border-[#C8C3B4] text-[#1C241E]'
                        }`}
                      >
                        <span className="block text-sm font-bold">{diff.label}</span>
                        <span className="block text-xs text-[#526057] mt-0.5">{diff.ageHint}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col justify-between space-y-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#14231A] mb-3">
                    3. Quiz Length
                  </h2>
                  <div className="flex items-center gap-2 p-1 bg-[#EFECE4] rounded-xl">
                    {([5, 8] as const).map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setQuestionLimit(count)}
                        className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          questionLimit === count
                            ? 'bg-white text-[#14231A] shadow-xs'
                            : 'text-[#526057] hover:text-[#14231A]'
                        }`}
                      >
                        {count} Questions
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-[#526057] mt-3 leading-relaxed">
                    Earn <strong className="font-mono text-[#14231A]">300 RWF</strong> per right
                    answer plus <strong className="font-mono text-emerald-800">+500 RWF</strong>{' '}
                    when you hit 80% or higher!
                  </p>
                </div>

                <button
                  type="button"
                  onClick={startQuiz}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Start {questionLimit}-Question Quiz</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-[#E5E2D9] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#14231A]">Recent Quiz Scores</h2>
              <span className="text-xs font-mono font-semibold text-[#526057] tabular-nums">
                {quizHistory.length} taken
              </span>
            </div>

            {quizHistory.length === 0 ? (
              <p className="text-sm text-[#526057] py-4 leading-relaxed">
                No quizzes finished yet. Pick your favorite topic and start your first Kigali Money
                Quiz!
              </p>
            ) : (
              <div className="divide-y divide-[#EFECE4]">
                {quizHistory.slice(0, 6).map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex items-center justify-between gap-3 text-sm tabular-nums"
                  >
                    <div>
                      <p className="font-semibold text-[#14231A] capitalize">
                        {item.topic === 'all' ? 'All Topics' : item.topic} ·{' '}
                        {item.difficulty === 'smart-saver' ? 'Smart Saver' : 'Starter'}
                      </p>
                      <p className="text-xs text-[#5C6B61]">
                        {item.correctCount}/{item.totalQuestions} ({item.accuracyPct}%) ·{' '}
                        {item.timestamp}
                      </p>
                    </div>
                    <span className="font-mono font-bold text-emerald-800">
                      {formatRwfSigned(item.rewardRwf)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {phase === 'playing' && currentQuestion && (
        <div className="max-w-3xl bg-white border border-[#E5E2D9] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFECE4] tabular-nums">
            <span className="text-xs font-semibold text-[#526057]">
              Question {currentIndex + 1} of {questions.length} · Topic:{' '}
              <span className="capitalize text-[#14231A]">{currentQuestion.topic}</span> ·{' '}
              {currentQuestion.difficulty === 'smart-saver' ? 'Smart Saver' : 'Starter'}
            </span>
            <span className="font-mono text-sm font-bold text-emerald-800">
              Score: {correctCount}/{questions.length}
            </span>
          </div>

          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#14231A] leading-snug">
            {currentQuestion.prompt}
          </h2>

          <div className="space-y-3">
            {currentQuestion.options.map((opt, idx) => {
              const hasAnswered = selectedOption !== null;
              const isSelected = selectedOption === idx;
              const isCorrect = idx === currentQuestion.correctIndex;

              let cardClasses =
                'bg-[#FAF9F5] border-[#D4D0C4] hover:border-emerald-600 text-[#14231A]';
              if (hasAnswered) {
                if (isCorrect) {
                  cardClasses = 'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold';
                } else if (isSelected) {
                  cardClasses = 'bg-red-50 border-red-400 text-red-950';
                } else {
                  cardClasses = 'bg-[#FAF9F5] border-[#E5E2D9] text-[#6B7970] opacity-75';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={hasAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left min-h-[52px] px-4 py-3.5 rounded-xl border flex items-center justify-between gap-4 transition-colors ${
                    hasAnswered ? 'cursor-default' : 'cursor-pointer'
                  } ${cardClasses}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="font-mono font-bold text-xs mt-0.5 text-[#526057] shrink-0">
                      {OPTION_LETTERS[idx]}.
                    </span>
                    <span className="text-sm sm:text-base">{opt}</span>
                  </div>

                  {hasAnswered && isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 shrink-0">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      Correct
                    </span>
                  )}
                  {hasAnswered && isSelected && !isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 shrink-0">
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      Selected
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {selectedOption !== null && (
            <div className="bg-[#F6F4EC] border border-[#E5E2D9] rounded-xl p-5 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-emerald-900 mb-1">
                  Guide Aline’s Lesson Note
                </p>
                <p className="text-sm text-[#1C241E] leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E5E2D9]">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onAskAline(
                        `Can you explain this quiz question for me simply: "${currentQuestion.prompt}"? Why is "${currentQuestion.options[currentQuestion.correctIndex]}" the right answer?`
                      )
                    }
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl border border-[#D4D0C4] bg-white hover:bg-[#FAF9F5] text-xs font-semibold text-[#143325] cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    <span>Ask Aline More</span>
                  </button>

                  {QUESTS.find((q) => q.id === currentQuestion.relatedQuestId) && (
                    <button
                      type="button"
                      onClick={() => onJumpToQuest(currentQuestion.relatedQuestId)}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl border border-[#D4D0C4] bg-white hover:bg-[#FAF9F5] text-xs font-semibold text-[#143325] cursor-pointer"
                    >
                      <Compass className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                      <span>
                        Practice in{' '}
                        {QUESTS.find((q) => q.id === currentQuestion.relatedQuestId)?.title}
                      </span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                >
                  <span>
                    {currentIndex + 1 < questions.length
                      ? 'Next Question'
                      : 'Finish & Claim RWF Reward'}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {phase === 'summary' && latestSummary && (
        <div className="max-w-3xl bg-white border border-[#E5E2D9] rounded-2xl p-6 sm:p-8 space-y-6">
          {(() => {
            const evalSummary = evaluateQuizScore(
              latestSummary.correctCount,
              latestSummary.totalQuestions
            );
            const split = splitAmountByRatios(latestSummary.rewardRwf, splitRatios);

            return (
              <>
                <div
                  role="status"
                  className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    evalSummary.mastered
                      ? 'border-emerald-400 bg-gradient-to-r from-emerald-50 via-amber-50/60 to-emerald-50'
                      : 'border-[#E5E2D9] bg-[#FAF9F5]'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-emerald-700 text-amber-200 flex items-center justify-center shrink-0">
                      <Award className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                        {evalSummary.mastered
                          ? 'Congratulations! Lesson Well Learned'
                          : 'Quiz Practice Complete'}
                      </p>
                      <h2 className="font-display text-xl font-bold text-[#14231A]">
                        {evalSummary.congratsHeadline}
                      </h2>
                      <p className="text-sm text-[#36473D] mt-0.5">{evalSummary.congratsMessage}</p>
                    </div>
                  </div>

                  <div className="bg-white border border-[#E5E2D9] rounded-xl px-4 py-2.5 text-right shrink-0 tabular-nums">
                    <span className="block text-[11px] font-semibold text-[#526057]">
                      Added to Jars
                    </span>
                    <span className="font-mono text-lg font-bold text-emerald-800">
                      {formatRwfSigned(latestSummary.rewardRwf)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 tabular-nums">
                  <div className="bg-[#FAF9F5] border border-[#E5E2D9] rounded-xl p-4">
                    <span className="block text-xs text-[#526057]">Save Jar</span>
                    <span className="font-mono font-bold text-base text-emerald-800">
                      +{formatRwf(split.save)}
                    </span>
                  </div>
                  <div className="bg-[#FAF9F5] border border-[#E5E2D9] rounded-xl p-4">
                    <span className="block text-xs text-[#526057]">Spend Jar</span>
                    <span className="font-mono font-bold text-base text-sky-800">
                      +{formatRwf(split.spend)}
                    </span>
                  </div>
                  <div className="bg-[#FAF9F5] border border-[#E5E2D9] rounded-xl p-4">
                    <span className="block text-xs text-[#526057]">Share Jar</span>
                    <span className="font-mono font-bold text-base text-amber-800">
                      +{formatRwf(split.share)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EFECE4]">
                  <button
                    type="button"
                    onClick={() => setPhase('setup')}
                    className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl border border-[#D4D0C4] bg-white hover:bg-[#FAF9F5] text-sm font-semibold text-[#14231A] cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Pick Another Quiz Topic</span>
                  </button>

                  <button
                    type="button"
                    onClick={startQuiz}
                    className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
                  >
                    <span>Play Again</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}
