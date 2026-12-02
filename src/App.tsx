import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  advanceToNextWeek,
  applyQuestCompletion,
  applyQuizCompletion,
  claimCompletedGoal,
  contributeToSavingsGoal,
  createInitialPlayerState,
  splitAmountByRatios,
} from './game/engine';
import { QUESTS } from './game/questsData';
import { playCoinSound, playSuccessChime } from './game/sound';
import type {
  AppView,
  JarBalances,
  PlayerState,
  QuestId,
  QuizAttemptSummary,
  SplitRatios,
} from './game/types';
import {
  auth,
  ensureUserPrivateProfile,
  recordQuizAttemptInCloud,
  signInWithGoogle,
  signOutUser,
  syncLearnerProgress,
} from './lib/firebase';
import { BudgetLabView } from './components/BudgetLabView';
import { DashboardView } from './components/DashboardView';
import { GoalsAndBadgesView } from './components/GoalsAndBadgesView';
import { GuideChatDrawer } from './components/GuideChatDrawer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { QuestMapView } from './components/QuestMapView';
import { QuizAcademyView } from './components/QuizAcademyView';
import { TopBarAndHud } from './components/TopBarAndHud';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ChoreSprintQuest } from './components/quests/ChoreSprintQuest';
import { CompoundSproutQuest } from './components/quests/CompoundSproutQuest';
import { InemaArtFairQuest } from './components/quests/InemaArtFairQuest';
import { LemonadeQuest } from './components/quests/LemonadeQuest';
import { MarketQuest } from './components/quests/MarketQuest';
import { NyabugogoTransitQuest } from './components/quests/NyabugogoTransitQuest';
import { RainyDayShieldQuest } from './components/quests/RainyDayShieldQuest';
import { RemeraBakeryQuest } from './components/quests/RemeraBakeryQuest';
import { TreehouseRepairQuest } from './components/quests/TreehouseRepairQuest';
import { UmugandaShareQuest } from './components/quests/UmugandaShareQuest';

const STORAGE_KEY = 'shora_state_v2_rwf';

function loadInitialState(): PlayerState {
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PlayerState;
        if (parsed && parsed.jars && Array.isArray(parsed.goals)) {
          const normalized: PlayerState = {
            ...parsed,
            weekNumber: parsed.weekNumber ?? 1,
            totalQuestsCompletedAllTime:
              parsed.totalQuestsCompletedAllTime ?? parsed.completedQuests.length,
            masteredQuests: parsed.masteredQuests ?? [],
            quizHistory: parsed.quizHistory ?? [],
          };
          return autostart ? { ...normalized, started: true } : normalized;
        }
      }
    } catch {
      // Fall back to fresh starter state
    }
  }

  const fresh = createInitialPlayerState('Keza');
  return autostart ? { ...fresh, started: true } : fresh;
}

export default function App() {
  const [player, setPlayer] = useState<PlayerState>(loadInitialState);
  const [activeView, setActiveView] = useState<AppView>('quests');
  const [activeQuest, setActiveQuest] = useState<QuestId | null>(null);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatPrefill, setChatPrefill] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (user && user.emailVerified) {
        void ensureUserPrivateProfile(user);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    document.body.dataset.state = player.started ? 'playing' : 'title';
  }, [player.started]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(player));
    } catch {
      // Ignore storage quota errors
    }
  }, [player]);

  useEffect(() => {
    if (!authReady || !authUser || !authUser.emailVerified || !player.started) return;
    const timer = window.setTimeout(() => {
      void syncLearnerProgress(authUser, player);
    }, 600);
    return () => window.clearTimeout(timer);
  }, [authReady, authUser, player]);

  const handleStartAdventure = (explorerName: string) => {
    playSuccessChime(player.soundEnabled);
    setPlayer((prev) => ({
      ...prev,
      explorerName,
      started: true,
    }));
  };

  const handleSelectView = (view: AppView) => {
    setActiveView(view);
    setActiveQuest(null);
  };

  const handlePrimaryTopAction = () => {
    if (activeQuest) {
      setActiveQuest(null);
      setActiveView('quests');
      return;
    }
    const nextQuest =
      QUESTS.find((q) => !player.completedQuests.includes(q.id)) ?? QUESTS[0];
    setActiveView('quests');
    setActiveQuest(nextQuest.id);
  };

  const handleCompleteQuest = (
    questId: QuestId,
    earned: number,
    split: JarBalances,
    summaryTitle: string,
    continueNext = false,
    lessonMastered = false,
    xpReward = 45,
    jumpToQuestId?: QuestId
  ) => {
    let nextQuestId: QuestId | null = null;
    if (jumpToQuestId) {
      nextQuestId = jumpToQuestId;
    } else if (continueNext) {
      const updatedCompleted = player.completedQuests.includes(questId)
        ? player.completedQuests
        : [...player.completedQuests, questId];
      const remaining = QUESTS.find((q) => !updatedCompleted.includes(q.id));
      if (remaining) {
        nextQuestId = remaining.id;
      } else {
        setPlayer((prev) => {
          const withQuest = applyQuestCompletion(
            prev,
            questId,
            earned,
            split,
            xpReward,
            summaryTitle,
            lessonMastered
          );
          return advanceToNextWeek(withQuest);
        });
        setActiveView('quests');
        setActiveQuest(QUESTS[0].id);
        return;
      }
    }

    setPlayer((prev) =>
      applyQuestCompletion(
        prev,
        questId,
        earned,
        split,
        xpReward,
        summaryTitle,
        lessonMastered
      )
    );
    setActiveView('quests');
    setActiveQuest(nextQuestId);
  };

  const handleAdvanceWeek = () => {
    playSuccessChime(player.soundEnabled);
    setPlayer((prev) => advanceToNextWeek(prev));
    setActiveQuest(null);
    setActiveView('quests');
  };

  const handleUpdateRatios = (ratios: SplitRatios) => {
    setPlayer((prev) => ({ ...prev, splitRatios: ratios }));
  };

  const handleTransferSpendToSave = (amount: number) => {
    setPlayer((prev) => {
      if (prev.jars.spend < amount) return prev;
      playCoinSound(prev.soundEnabled);
      return {
        ...prev,
        jars: {
          ...prev.jars,
          spend: prev.jars.spend - amount,
          save: prev.jars.save + amount,
        },
        xp: prev.xp + 5,
        ledger: [
          {
            id: `transfer-${Date.now()}`,
            title: 'Moved Spend RWF to Save Jar',
            category: 'save' as const,
            amount,
            jar: 'save' as const,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
          ...prev.ledger,
        ].slice(0, 40),
      };
    });
  };

  const handleSimulateAllowanceDeposit = (amount: number) => {
    setPlayer((prev) => {
      const split = splitAmountByRatios(amount, prev.splitRatios);
      playCoinSound(prev.soundEnabled);
      return {
        ...prev,
        jars: {
          save: prev.jars.save + split.save,
          spend: prev.jars.spend + split.spend,
          share: prev.jars.share + split.share,
        },
        xp: prev.xp + 10,
        ledger: [
          {
            id: `allowance-${Date.now()}`,
            title: `Practice Allowance Split (${prev.splitRatios.save}/${prev.splitRatios.spend}/${prev.splitRatios.share})`,
            category: 'save' as const,
            amount,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
          ...prev.ledger,
        ].slice(0, 40),
      };
    });
  };

  const handleContributeGoal = (goalId: string, amount: number) => {
    playCoinSound(player.soundEnabled);
    setPlayer((prev) => contributeToSavingsGoal(prev, goalId, amount));
  };

  const handleClaimGoal = (goalId: string) => {
    playSuccessChime(player.soundEnabled);
    setPlayer((prev) => claimCompletedGoal(prev, goalId));
  };

  const handleAddGoal = (name: string, targetAmount: number) => {
    playCoinSound(player.soundEnabled);
    setPlayer((prev) => ({
      ...prev,
      goals: [
        {
          id: `goal-${Date.now()}`,
          name,
          targetAmount,
          savedAmount: 0,
          category: 'custom',
          claimed: false,
          createdAt: 'Custom Goal',
        },
        ...prev.goals,
      ],
    }));
  };

  const handleDeleteGoal = (goalId: string) => {
    setPlayer((prev) => {
      const targetGoal = prev.goals.find((g) => g.id === goalId);
      const refund = targetGoal && !targetGoal.claimed ? targetGoal.savedAmount : 0;
      return {
        ...prev,
        jars: {
          ...prev.jars,
          save: prev.jars.save + refund,
        },
        goals: prev.goals.filter((g) => g.id !== goalId),
      };
    });
  };

  const handleResetProgress = () => {
    const fresh = createInitialPlayerState(player.explorerName);
    setPlayer({ ...fresh, started: true });
    setActiveQuest(null);
    setActiveView('quests');
  };

  const handleCompleteQuiz = (attempt: QuizAttemptSummary) => {
    setPlayer((prev) => {
      const nextState = applyQuizCompletion(prev, attempt);
      if (authUser && authUser.emailVerified) {
        void recordQuizAttemptInCloud(authUser, nextState, attempt);
      }
      return nextState;
    });
  };

  const handleSignIn = async () => {
    const user = await signInWithGoogle();
    if (user.emailVerified) {
      await ensureUserPrivateProfile(user);
      await syncLearnerProgress(user, player);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
  };

  const handleSyncNow = async () => {
    if (authUser && authUser.emailVerified) {
      await ensureUserPrivateProfile(authUser);
      await syncLearnerProgress(authUser, player);
    }
  };

  const handleAskAline = (prompt: string) => {
    setChatPrefill(prompt);
    setChatOpen(true);
  };

  const commonQuestProps = {
    soundEnabled: player.soundEnabled,
    defaultRatios: player.splitRatios,
    completedQuests: player.completedQuests,
    onBack: () => setActiveQuest(null),
    onNavigateQuest: (id: QuestId) => setActiveQuest(id),
  };

  if (!player.started) {
    return (
      <>
        <WelcomeScreen
          initialName={player.explorerName}
          onStart={handleStartAdventure}
        />
        <OfflineIndicator />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-[#1C241E]">
      <TopBarAndHud
        activeView={activeView}
        onSelectView={handleSelectView}
        onPrimaryAction={handlePrimaryTopAction}
        primaryActionLabel={activeQuest ? 'Exit Quest' : 'Play Next Quest'}
        explorerName={player.explorerName}
        weekNumber={player.weekNumber}
        jars={player.jars}
        xp={player.xp}
        completedCount={player.completedQuests.length}
        totalQuests={QUESTS.length}
        soundEnabled={player.soundEnabled}
        onToggleSound={() =>
          setPlayer((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
        }
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {activeQuest === 'lemonade-stand' && (
          <LemonadeQuest
            {...commonQuestProps}
            onComplete={(earned, split, summary, continueNext, mastered, xp, jumpTo) =>
              handleCompleteQuest(
                'lemonade-stand',
                earned,
                split,
                summary,
                continueNext,
                mastered,
                xp,
                jumpTo
              )
            }
          />
        )}

        {activeQuest === 'market-day' && (
          <MarketQuest
            {...commonQuestProps}
            onComplete={(earned, split, summary, continueNext, mastered, xp, jumpTo) =>
              handleCompleteQuest(
                'market-day',
                earned,
                split,
                summary,
                continueNext,
                mastered,
                xp,
                jumpTo
              )
            }
          />
        )}

        {activeQuest === 'chore-sprint' && (
          <ChoreSprintQuest
            {...commonQuestProps}
            onComplete={(earned, split, summary, continueNext, mastered, xp, jumpTo) =>
              handleCompleteQuest(
                'chore-sprint',
                earned,
                split,
                summary,
                continueNext,
                mastered,
                xp,
                jumpTo
              )
            }
          />
        )}

        {activeQuest === 'compound-sprout' && (
          <CompoundSproutQuest
            {...commonQuestProps}
            onComplete={(earned, split, summary, continueNext, mastered, xp, jumpTo) =>
              handleCompleteQuest(
                'compound-sprout',
                earned,
                split,
                summary,
                continueNext,
                mastered,
                xp,
                jumpTo
              )
            }
          />
        )}

        {activeQuest === 'treehouse-repair' && (
          <TreehouseRepairQuest
            {...commonQuestProps}
            onComplete={(earned, split, summary, continueNext, mastered, xp, jumpTo) =>
              handleCompleteQuest(
                'treehouse-repair',
                earned,
                split,
                summary,
                continueNext,
                mastered,
                xp,
                jumpTo
              )
            }
          />
        )}

        {activeQuest === 'nyabugogo-bus' && (
          <NyabugogoTransitQuest
            {...commonQuestProps}
            onComplete={(earned, split, summary, continueNext, mastered, xp, jumpTo) =>
              handleCompleteQuest(
                'nyabugogo-bus',
                earned,
                split,
                summary,
                continueNext,
                mastered,
                xp,
                jumpTo
              )
            }
          />
        )}

        {activeQuest === 'remera-bakery' && (
          <RemeraBakeryQuest
            {...commonQuestProps}
            onComplete={(earned, split, summary, continueNext, mastered, xp, jumpTo) =>
              handleCompleteQuest(
                'remera-bakery',
                earned,
                split,
                summary,
                continueNext,
                mastered,
                xp,
                jumpTo
              )
            }
          />
        )}

        {activeQuest === 'kigali-rainy-fund' && (
          <RainyDayShieldQuest
            {...commonQuestProps}
            onComplete={(earned, split, summary, continueNext, mastered, xp, jumpTo) =>
              handleCompleteQuest(
                'kigali-rainy-fund',
                earned,
                split,
                summary,
                continueNext,
                mastered,
                xp,
                jumpTo
              )
            }
          />
        )}

        {activeQuest === 'inema-art-fair' && (
          <InemaArtFairQuest
            {...commonQuestProps}
            onComplete={(earned, split, summary, continueNext, mastered, xp, jumpTo) =>
              handleCompleteQuest(
                'inema-art-fair',
                earned,
                split,
                summary,
                continueNext,
                mastered,
                xp,
                jumpTo
              )
            }
          />
        )}

        {activeQuest === 'umuganda-share-circle' && (
          <UmugandaShareQuest
            {...commonQuestProps}
            onComplete={(earned, split, summary, continueNext, mastered, xp, jumpTo) =>
              handleCompleteQuest(
                'umuganda-share-circle',
                earned,
                split,
                summary,
                continueNext,
                mastered,
                xp,
                jumpTo
              )
            }
          />
        )}

        {!activeQuest && activeView === 'quests' && (
          <QuestMapView
            weekNumber={player.weekNumber}
            totalQuestsCompletedAllTime={player.totalQuestsCompletedAllTime}
            saveJarBalance={player.jars.save}
            completedQuests={player.completedQuests}
            masteredQuests={player.masteredQuests}
            questBestProfits={player.questBestProfits}
            onSelectQuest={(id) => setActiveQuest(id)}
            onAdvanceWeek={handleAdvanceWeek}
          />
        )}

        {!activeQuest && activeView === 'quizzes' && (
          <QuizAcademyView
            soundEnabled={player.soundEnabled}
            splitRatios={player.splitRatios}
            quizHistory={player.quizHistory ?? []}
            onCompleteQuiz={handleCompleteQuiz}
            onJumpToQuest={(id) => {
              setActiveView('quests');
              setActiveQuest(id);
            }}
            onAskAline={handleAskAline}
          />
        )}

        {!activeQuest && activeView === 'budget-lab' && (
          <BudgetLabView
            jars={player.jars}
            splitRatios={player.splitRatios}
            onUpdateRatios={handleUpdateRatios}
            onTransferSpendToSave={handleTransferSpendToSave}
            onSimulateAllowanceDeposit={handleSimulateAllowanceDeposit}
          />
        )}

        {!activeQuest && activeView === 'goals' && (
          <GoalsAndBadgesView
            saveJarBalance={player.jars.save}
            goals={player.goals}
            unlockedBadges={player.unlockedBadges}
            ledger={player.ledger}
            onContribute={handleContributeGoal}
            onClaimGoal={handleClaimGoal}
            onAddGoal={handleAddGoal}
            onDeleteGoal={handleDeleteGoal}
            onResetProgress={handleResetProgress}
          />
        )}

        {!activeQuest && activeView === 'dashboard' && (
          <DashboardView
            player={player}
            authUser={authUser}
            authReady={authReady}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onSyncNow={handleSyncNow}
            onSelectQuest={(id) => {
              setActiveView('quests');
              setActiveQuest(id);
            }}
            onOpenQuizzes={() => setActiveView('quizzes')}
          />
        )}
      </main>

      <GuideChatDrawer
        isOpen={chatOpen}
        onOpenChange={setChatOpen}
        prefillPrompt={chatPrefill}
        onClearPrefill={() => setChatPrefill(null)}
        explorerName={player.explorerName}
        weekNumber={player.weekNumber}
        jars={player.jars}
        completedCount={player.completedQuests.length}
        activeTopic={
          activeQuest
            ? QUESTS.find((q) => q.id === activeQuest)?.title ?? 'Quest'
            : activeView === 'quizzes'
            ? 'Money Quiz Academy'
            : activeView === 'dashboard'
            ? 'Progress Dashboard'
            : activeView === 'budget-lab'
            ? '3-Jar Budget Lab'
            : activeView === 'goals'
            ? 'Savings Goals & Badges'
            : 'Kigali Quest Map'
        }
      />

      <OfflineIndicator />
    </div>
  );
}
