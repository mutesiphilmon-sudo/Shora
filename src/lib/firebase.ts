import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { calculateLevelInfo, getTotalCoins } from '../game/engine';
import type { PlayerState, QuizAttemptSummary } from '../game/types';

export const ADMIN_EMAIL = 'mutesiphilmon@gmail.com';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function isEducatorAdmin(user: User | null): boolean {
  return Boolean(user && user.emailVerified && user.email === ADMIN_EMAIL);
}

export async function signInWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export interface CloudLearnerRecord {
  uid: string;
  explorerName: string;
  levelTitle: string;
  weekNumber: number;
  xp: number;
  totalRwf: number;
  saveRwf: number;
  spendRwf: number;
  shareRwf: number;
  questsCompletedCount: number;
  totalQuestsAllTime: number;
  completedQuestIds: string[];
  masteredQuestIds: string[];
  quizzesCompleted: number;
  quizCorrectTotal: number;
  quizQuestionsTotal: number;
  badgesCount: number;
  status: 'active' | 'graduated';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CloudQuizAttemptRecord {
  attemptId: string;
  uid: string;
  explorerName: string;
  topic: 'all' | 'earn' | 'budget' | 'save' | 'share';
  difficulty: 'starter' | 'smart-saver';
  correctCount: number;
  totalQuestions: number;
  accuracyPct: number;
  rewardRwf: number;
  createdAt?: Timestamp | null;
}

function sanitizeSafeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128) || 'id';
}

function clampInt(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, Math.round(val)));
}

export async function ensureUserPrivateProfile(user: User): Promise<void> {
  if (!user.emailVerified) return;
  const uid = sanitizeSafeId(user.uid);
  const path = `userPrivate/${uid}`;
  const ref = doc(db, 'userPrivate', uid);
  const email = (user.email ?? '').trim().slice(0, 160);
  const displayName = (user.displayName ?? 'Explorer').trim().slice(0, 80) || 'Explorer';

  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        uid,
        email,
        displayName,
        role: 'learner',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        email,
        displayName,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncLearnerProgress(user: User, player: PlayerState): Promise<void> {
  if (!user.emailVerified) return;
  const uid = sanitizeSafeId(user.uid);
  const path = `learners/${uid}`;
  const ref = doc(db, 'learners', uid);

  const levelInfo = calculateLevelInfo(player.xp);
  const completedQuestIds = player.completedQuests.slice(0, 10).map((q) => String(q));
  const masteredQuestIds = (player.masteredQuests ?? []).slice(0, 10).map((q) => String(q));

  const quizHistory = player.quizHistory ?? [];
  const quizzesCompleted = clampInt(quizHistory.length, 0, 100000);
  const quizCorrectTotal = clampInt(
    quizHistory.reduce((sum, item) => sum + item.correctCount, 0),
    0,
    1000000
  );
  const quizQuestionsTotal = clampInt(
    quizHistory.reduce((sum, item) => sum + item.totalQuestions, 0),
    0,
    1000000
  );

  const explorerName = player.explorerName.trim().slice(0, 32) || 'Keza';
  const levelTitle = levelInfo.title.trim().slice(0, 40) || 'Seedling Saver';

  const mutableFields = {
    explorerName,
    levelTitle,
    weekNumber: clampInt(player.weekNumber, 1, 1000),
    xp: clampInt(player.xp, 0, 10000000),
    totalRwf: clampInt(getTotalCoins(player.jars), 0, 100000000),
    saveRwf: clampInt(player.jars.save, 0, 100000000),
    spendRwf: clampInt(player.jars.spend, 0, 100000000),
    shareRwf: clampInt(player.jars.share, 0, 100000000),
    questsCompletedCount: clampInt(completedQuestIds.length, 0, 10),
    totalQuestsAllTime: clampInt(player.totalQuestsCompletedAllTime ?? 0, 0, 100000),
    completedQuestIds,
    masteredQuestIds,
    quizzesCompleted,
    quizCorrectTotal,
    quizQuestionsTotal,
    badgesCount: clampInt(player.unlockedBadges.length, 0, 50),
    status: completedQuestIds.length === 10 ? ('graduated' as const) : ('active' as const),
    updatedAt: serverTimestamp(),
  };

  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        uid,
        ...mutableFields,
        status: 'active',
        createdAt: serverTimestamp(),
      });
    } else {
      const currentStatus = existing.data()?.status;
      if (currentStatus === 'graduated' && !isEducatorAdmin(user)) {
        return;
      }
      await updateDoc(ref, mutableFields);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function recordQuizAttemptInCloud(
  user: User,
  player: PlayerState,
  attempt: QuizAttemptSummary
): Promise<void> {
  if (!user.emailVerified) return;
  const uid = sanitizeSafeId(user.uid);
  await syncLearnerProgress(user, player);

  const attemptId = sanitizeSafeId(attempt.id);
  const path = `quizAttempts/${attemptId}`;
  const ref = doc(db, 'quizAttempts', attemptId);

  try {
    await setDoc(ref, {
      attemptId,
      uid,
      explorerName: player.explorerName.trim().slice(0, 32) || 'Keza',
      topic: attempt.topic,
      difficulty: attempt.difficulty,
      correctCount: clampInt(attempt.correctCount, 0, 50),
      totalQuestions: clampInt(attempt.totalQuestions, 1, 50),
      accuracyPct: clampInt(attempt.accuracyPct, 0, 100),
      rewardRwf: clampInt(attempt.rewardRwf, 0, 50000),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
