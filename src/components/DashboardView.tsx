import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { collection, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import {
  CheckCircle2,
  Download,
  LogIn,
  LogOut,
  Play,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { calculateLevelInfo, getTotalCoins } from '../game/engine';
import { QUESTS, formatRwf } from '../game/questsData';
import type { PlayerState, QuestId } from '../game/types';
import {
  OperationType,
  db,
  handleFirestoreError,
  isEducatorAdmin,
  type CloudLearnerRecord,
  type CloudQuizAttemptRecord,
} from '../lib/firebase';

interface DashboardViewProps {
  player: PlayerState;
  authUser: User | null;
  authReady: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSyncNow: () => Promise<void>;
  onSelectQuest: (questId: QuestId) => void;
  onOpenQuizzes: () => void;
}

export function DashboardView({
  player,
  authUser,
  authReady,
  onSignIn,
  onSignOut,
  onSyncNow,
  onSelectQuest,
  onOpenQuizzes,
}: DashboardViewProps) {
  const [cloudLearners, setCloudLearners] = useState<CloudLearnerRecord[]>([]);
  const [cloudQuizAttempts, setCloudQuizAttempts] = useState<CloudQuizAttemptRecord[]>([]);
  const [loadingCloud, setLoadingCloud] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'graduated'>('all');
  const [selectedUid, setSelectedUid] = useState<string | null>(null);

  const isAdmin = isEducatorAdmin(authUser);

  useEffect(() => {
    if (!authReady || !authUser || !authUser.emailVerified) {
      setCloudLearners([]);
      setCloudQuizAttempts([]);
      return;
    }

    setLoadingCloud(true);

    const learnersQuery = isAdmin
      ? query(collection(db, 'learners'), orderBy('updatedAt', 'desc'))
      : query(collection(db, 'learners'), where('uid', '==', authUser.uid));

    const unsubLearners = onSnapshot(
      learnersQuery,
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => docSnap.data() as CloudLearnerRecord);
        setCloudLearners(list);
        setLoadingCloud(false);
      },
      (err) => {
        setLoadingCloud(false);
        handleFirestoreError(err, OperationType.LIST, 'learners');
      }
    );

    const attemptsQuery = isAdmin
      ? query(collection(db, 'quizAttempts'), orderBy('createdAt', 'desc'))
      : query(collection(db, 'quizAttempts'), where('uid', '==', authUser.uid));

    const unsubAttempts = onSnapshot(
      attemptsQuery,
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => docSnap.data() as CloudQuizAttemptRecord);
        setCloudQuizAttempts(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'quizAttempts');
      }
    );

    return () => {
      unsubLearners();
      unsubAttempts();
    };
  }, [authReady, authUser, isAdmin]);

  const handleSignInClick = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await onSignIn();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in right now.';
      setAuthError(msg);
    } finally {
      setAuthBusy(false);
    }
  };

  const filteredLearners = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return cloudLearners.filter((learner) => {
      const matchesSearch =
        !term ||
        learner.explorerName.toLowerCase().includes(term) ||
        learner.levelTitle.toLowerCase().includes(term);
      const matchesStatus = statusFilter === 'all' || learner.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [cloudLearners, searchTerm, statusFilter]);

  const localLevel = calculateLevelInfo(player.xp);
  const localTotalRwf = getTotalCoins(player.jars);
  const localQuizHistory = player.quizHistory ?? [];
  const localQuizCorrect = localQuizHistory.reduce((acc, q) => acc + q.correctCount, 0);
  const localQuizTotal = localQuizHistory.reduce((acc, q) => acc + q.totalQuestions, 0);
  const localQuizAvg =
    localQuizTotal > 0 ? Math.round((localQuizCorrect / localQuizTotal) * 100) : 0;

  const rosterMetrics = useMemo(() => {
    if (cloudLearners.length === 0) {
      return {
        userCount: 1,
        totalRwfAcrossUsers: localTotalRwf,
        totalQuestsDone: player.totalQuestsCompletedAllTime ?? player.completedQuests.length,
        avgQuizPct: localQuizAvg,
      };
    }

    const totalRwfAcrossUsers = cloudLearners.reduce((s, u) => s + (u.totalRwf ?? 0), 0);
    const totalQuestsDone = cloudLearners.reduce((s, u) => s + (u.totalQuestsAllTime ?? 0), 0);
    const qCorrect = cloudLearners.reduce((s, u) => s + (u.quizCorrectTotal ?? 0), 0);
    const qTotal = cloudLearners.reduce((s, u) => s + (u.quizQuestionsTotal ?? 0), 0);
    const avgQuizPct = qTotal > 0 ? Math.round((qCorrect / qTotal) * 100) : localQuizAvg;

    return {
      userCount: cloudLearners.length,
      totalRwfAcrossUsers,
      totalQuestsDone,
      avgQuizPct,
    };
  }, [cloudLearners, localQuizAvg, localTotalRwf, player.completedQuests.length, player.totalQuestsCompletedAllTime]);

  const inspectedLearner = useMemo(
    () => cloudLearners.find((l) => l.uid === selectedUid) ?? null,
    [cloudLearners, selectedUid]
  );

  const inspectedAttempts = useMemo(() => {
    if (!inspectedLearner) return [];
    return cloudQuizAttempts.filter((a) => a.uid === inspectedLearner.uid).slice(0, 6);
  }, [cloudQuizAttempts, inspectedLearner]);

  const handleExportCsv = () => {
    if (filteredLearners.length === 0) return;
    const headers = [
      'Explorer Name',
      'Level',
      'Week',
      'XP',
      'Quests Completed (Week)',
      'Mastered Lessons',
      'All-Time Quests',
      'Total RWF',
      'Save RWF',
      'Spend RWF',
      'Share RWF',
      'Quizzes Completed',
      'Quiz Accuracy %',
      'Status',
    ];
    const rows = filteredLearners.map((u) => {
      const acc =
        u.quizQuestionsTotal > 0
          ? Math.round((u.quizCorrectTotal / u.quizQuestionsTotal) * 100)
          : 0;
      return [
        `"${u.explorerName.replace(/"/g, '""')}"`,
        `"${u.levelTitle.replace(/"/g, '""')}"`,
        u.weekNumber,
        u.xp,
        u.questsCompletedCount,
        u.masteredQuestIds?.length ?? 0,
        u.totalQuestsAllTime,
        u.totalRwf,
        u.saveRwf,
        u.spendRwf,
        u.shareRwf,
        u.quizzesCompleted,
        acc,
        u.status,
      ].join(',');
    });
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `shora-learners-progress-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const formatTimestamp = (ts: CloudLearnerRecord['updatedAt']): string => {
    if (!ts || typeof ts.toDate !== 'function') return 'Just now';
    return ts.toDate().toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#14231A] [text-wrap:balance]">
            Learner Usage &amp; Progress Dashboard
          </h1>
          <p className="text-sm text-[#4A5B51] mt-1">
            {isAdmin
              ? 'Educator Mode active — track every cloud-synced learner, RWF balances, quests mastered, and quiz accuracy in real time.'
              : 'Track your quest mastery, RWF savings growth, and quiz scores—and sign in with Google to sync across devices.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {authUser ? (
            <>
              <div className="px-3.5 py-2 rounded-xl border border-[#E5E2D9] bg-white text-xs font-medium text-[#1C241E]">
                <span className="font-semibold text-[#14231A]">
                  {authUser.displayName || authUser.email}
                </span>
                <span className="text-[#5C6B61] ml-1.5">
                  · {isAdmin ? 'Educator Admin' : 'Cloud Learner'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void onSyncNow()}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-[#D4D0C4] bg-white hover:bg-[#FAF9F5] text-xs font-semibold text-[#143325] cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sync Now</span>
              </button>
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-[#D4D0C4] bg-white hover:bg-[#FAF9F5] text-xs font-semibold text-[#3C4A41] cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={!authReady || authBusy}
              onClick={() => void handleSignInClick()}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>{authBusy ? 'Signing In...' : 'Sign in with Google to Sync'}</span>
            </button>
          )}
        </div>
      </div>

      {authError && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-900"
        >
          {authError}
        </div>
      )}

      {/* 4-Column Tabular KPI Strip */}
      <section
        aria-label="Key learner progress metrics"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums"
      >
        <div className="bg-white border border-[#E5E2D9] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#526057]">
            {isAdmin ? 'Synced App Users' : 'Active Explorer'}
          </p>
          <p className="font-mono text-2xl font-bold text-[#14231A] mt-1">
            {isAdmin ? rosterMetrics.userCount : player.explorerName}
          </p>
          <p className="text-xs text-[#5C6B61] mt-1">
            {isAdmin
              ? `${cloudLearners.filter((l) => l.status === 'active').length} active learners`
              : `Week ${player.weekNumber} · ${localLevel.title}`}
          </p>
        </div>

        <div className="bg-white border border-[#E5E2D9] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#526057]">
            {isAdmin ? 'Combined RWF Managed' : 'Total RWF Managed'}
          </p>
          <p className="font-mono text-2xl font-bold text-emerald-800 mt-1">
            {formatRwf(isAdmin ? rosterMetrics.totalRwfAcrossUsers : localTotalRwf)}
          </p>
          <p className="text-xs text-[#5C6B61] mt-1">
            {isAdmin
              ? 'Across all synced Shora jars'
              : `Save ${formatRwf(player.jars.save)}`}
          </p>
        </div>

        <div className="bg-white border border-[#E5E2D9] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#526057]">
            {isAdmin ? 'Total Quests Completed' : 'Quests Mastered'}
          </p>
          <p className="font-mono text-2xl font-bold text-[#14231A] mt-1">
            {isAdmin
              ? rosterMetrics.totalQuestsDone
              : `${(player.masteredQuests ?? []).length}/${QUESTS.length}`}
          </p>
          <p className="text-xs text-[#5C6B61] mt-1">
            {isAdmin
              ? 'Cumulative Kigali quests finished'
              : `${player.completedQuests.length}/${QUESTS.length} finished this week`}
          </p>
        </div>

        <div className="bg-white border border-[#E5E2D9] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#526057]">Quiz Accuracy</p>
          <p className="font-mono text-2xl font-bold text-amber-800 mt-1">
            {isAdmin ? `${rosterMetrics.avgQuizPct}%` : `${localQuizAvg}%`}
          </p>
          <p className="text-xs text-[#5C6B61] mt-1">
            {isAdmin
              ? `${cloudQuizAttempts.length} cloud quiz attempts`
              : `${localQuizHistory.length} ${localQuizHistory.length === 1 ? 'quiz' : 'quizzes'} completed`}
          </p>
        </div>
      </section>

      {/* Multi-User Cloud Roster Section */}
      <section className="bg-white border border-[#E5E2D9] rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-800 shrink-0">
              {isAdmin ? (
                <Users className="w-5 h-5" aria-hidden="true" />
              ) : (
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#14231A]">
                {isAdmin
                  ? 'Live App Users & Progress Roster'
                  : 'Cloud Progress & Educator Sync'}
              </h2>
              <p className="text-xs text-[#526057] mt-0.5">
                {isAdmin
                  ? 'Real-time progress synced from learners using Shora across web and Android.'
                  : authUser
                  ? 'Your explorer progress is synced automatically to Shora Cloud whenever you play.'
                  : 'Sign in with Google to save your progress to the cloud and appear on your teacher’s progress roster.'}
              </p>
            </div>
          </div>

          {isAdmin && filteredLearners.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-[#D4D0C4] bg-[#FAF9F5] hover:bg-[#EFECE4] text-xs font-semibold text-[#14231A] cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          )}
        </div>

        {!authUser ? (
          <div className="rounded-xl border border-dashed border-[#D4D0C4] bg-[#FAF9F5] p-6">
            <p className="text-sm font-semibold text-[#14231A]">
              Cloud user tracking requires Google Sign-In
            </p>
            <p className="text-xs text-[#4A5B51] mt-1 max-w-2xl leading-relaxed">
              Use the <strong>Sign in with Google to Sync</strong> button above to automatically log
              quests, RWF balances, and quiz scores to Firestore. Educators signed in as the app
              owner can view every synced learner in real time.
            </p>
          </div>
        ) : loadingCloud ? (
          <div className="space-y-2 py-4">
            <div className="h-10 rounded-xl bg-[#F3F0E7]" />
            <div className="h-10 rounded-xl bg-[#F3F0E7]" />
            <div className="h-10 rounded-xl bg-[#F3F0E7]" />
          </div>
        ) : cloudLearners.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D4D0C4] bg-[#FAF9F5] p-6 text-center space-y-3">
            <p className="text-sm font-semibold text-[#14231A]">No synced learner records yet</p>
            <p className="text-xs text-[#526057]">
              Sync your current explorer or complete a quest/quiz to record the first cloud entry.
            </p>
            <button
              type="button"
              onClick={() => void onSyncNow()}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sync First Entry</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {isAdmin && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[220px] max-w-sm">
                  <Search
                    className="w-4 h-4 text-[#6B7970] absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search explorer name or level..."
                    aria-label="Search learners"
                    className="w-full min-h-[40px] pl-10 pr-3.5 py-2 rounded-xl border border-[#D4D0C4] bg-[#FAF9F5] text-sm text-[#14231A] focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div className="flex items-center gap-1 p-1 bg-[#EFECE4] rounded-xl">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'active', label: 'Active' },
                      { id: 'graduated', label: 'Completed 10/10' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStatusFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                        statusFilter === tab.id
                          ? 'bg-white text-[#14231A] shadow-xs'
                          : 'text-[#526057] hover:text-[#14231A]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="overflow-x-auto border border-[#EFECE4] rounded-xl">
              <table className="w-full text-left border-collapse text-sm tabular-nums">
                <thead>
                  <tr className="bg-[#FAF9F5] border-b border-[#EFECE4] text-xs font-semibold text-[#526057]">
                    <th className="py-3 px-4">Explorer</th>
                    <th className="py-3 px-4">Week &amp; Level</th>
                    <th className="py-3 px-4 text-right">Quests</th>
                    <th className="py-3 px-4 text-right">Mastered</th>
                    <th className="py-3 px-4 text-right">Total RWF</th>
                    <th className="py-3 px-4 text-right">Quiz Score</th>
                    <th className="py-3 px-4">Last Active</th>
                    <th className="py-3 px-4 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4]">
                  {filteredLearners.map((learner) => {
                    const qAcc =
                      learner.quizQuestionsTotal > 0
                        ? Math.round(
                            (learner.quizCorrectTotal / learner.quizQuestionsTotal) * 100
                          )
                        : null;
                    const isInspected = selectedUid === learner.uid;
                    return (
                      <tr
                        key={learner.uid}
                        className={`hover:bg-[#FAF9F5] transition-colors ${
                          isInspected ? 'bg-emerald-50/50' : ''
                        }`}
                      >
                        <td className="py-3 px-4 font-semibold text-[#14231A]">
                          {learner.explorerName}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#4A5B51]">
                          Week {learner.weekNumber} · {learner.levelTitle} ({learner.xp} XP)
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-[#14231A]">
                          {learner.questsCompletedCount}/10
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-emerald-800">
                          {learner.masteredQuestIds?.length ?? 0}/10
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-[#14231A]">
                          {formatRwf(learner.totalRwf)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs text-[#4A5B51]">
                          {qAcc !== null ? `${qAcc}% (${learner.quizzesCompleted})` : 'None yet'}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#5C6B61]">
                          {formatTimestamp(learner.updatedAt)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedUid(isInspected ? null : learner.uid)
                            }
                            className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline underline-offset-2 cursor-pointer"
                          >
                            {isInspected ? 'Hide' : 'Inspect'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {inspectedLearner && (
              <div className="bg-[#FAF9F5] border border-[#E5E2D9] rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#14231A]">
                      {inspectedLearner.explorerName} — Detailed Snapshot
                    </h3>
                    <p className="text-xs text-[#526057] tabular-nums">
                      Save {formatRwf(inspectedLearner.saveRwf)} · Spend{' '}
                      {formatRwf(inspectedLearner.spendRwf)} · Share{' '}
                      {formatRwf(inspectedLearner.shareRwf)} · All-time quests:{' '}
                      {inspectedLearner.totalQuestsAllTime}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-emerald-800">
                    Badges Unlocked: {inspectedLearner.badgesCount}
                  </span>
                </div>

                {inspectedAttempts.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-[#E5E2D9]">
                    <p className="text-xs font-semibold text-[#526057]">Recent Cloud Quizzes</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 tabular-nums">
                      {inspectedAttempts.map((a) => (
                        <div
                          key={a.attemptId}
                          className="bg-white border border-[#E5E2D9] rounded-lg px-3 py-2 text-xs"
                        >
                          <span className="font-semibold text-[#14231A] capitalize">
                            {a.topic} · {a.difficulty}
                          </span>
                          <span className="block font-mono text-emerald-800 mt-0.5">
                            {a.correctCount}/{a.totalQuestions} ({a.accuracyPct}%) · +
                            {formatRwf(a.rewardRwf)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Personal 10-Quest Mastery Matrix */}
      <section className="bg-white border border-[#E5E2D9] rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#14231A]">
              Your 10-Quest Mastery Breakdown
            </h2>
            <p className="text-xs text-[#526057] mt-0.5">
              Track every Kigali financial lesson mastered in Week {player.weekNumber} and launch
              any remaining quest directly.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenQuizzes}
            className="min-h-[40px] px-4 py-2 rounded-xl border border-[#D4D0C4] bg-[#FAF9F5] hover:bg-[#EFECE4] text-xs font-semibold text-[#14231A] cursor-pointer whitespace-nowrap"
          >
            Take Practice Quiz
          </button>
        </div>

        <div className="overflow-x-auto border border-[#EFECE4] rounded-xl">
          <table className="w-full text-left border-collapse text-sm tabular-nums">
            <thead>
              <tr className="bg-[#FAF9F5] border-b border-[#EFECE4] text-xs font-semibold text-[#526057]">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Quest</th>
                <th className="py-3 px-4">Core Financial Lesson</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Best Earned</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE4]">
              {QUESTS.map((quest) => {
                const done = player.completedQuests.includes(quest.id);
                const mastered = (player.masteredQuests ?? []).includes(quest.id);
                const best = player.questBestProfits[quest.id] ?? 0;

                return (
                  <tr key={quest.id} className="hover:bg-[#FAF9F5] transition-colors">
                    <td className="py-3 px-4 font-mono text-xs text-[#5C6B61]">
                      {String(quest.order).padStart(2, '0')}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#14231A]">{quest.title}</td>
                    <td className="py-3 px-4 text-xs text-[#4A5B51]">{quest.lessonTitle}</td>
                    <td className="py-3 px-4 text-xs">
                      {mastered ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Lesson Mastered
                        </span>
                      ) : done ? (
                        <span className="font-semibold text-amber-800">Completed</span>
                      ) : (
                        <span className="text-[#6B7970]">Ready to Play</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-[#14231A]">
                      {best > 0 ? formatRwf(best) : '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectQuest(quest.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:text-emerald-950 cursor-pointer"
                      >
                        <Play className="w-3 h-3" aria-hidden="true" />
                        <span>{done ? 'Replay' : 'Play'}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
