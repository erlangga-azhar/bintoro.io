import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signOut as fbSignOut } from 'firebase/auth';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { MAX_REMOTE_AVATAR_LEN, sanitizeAvatarUrl } from './safeUrl';

const cleanEnv = (value: unknown): string => {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/^(['"])(.*)\1$/, '$2').trim();
};

const firebaseConfig = {
  apiKey: cleanEnv(import.meta.env.VITE_FIREBASE_API_KEY),
  authDomain: cleanEnv(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN),
  projectId: cleanEnv(import.meta.env.VITE_FIREBASE_PROJECT_ID),
  storageBucket: cleanEnv(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET),
  messagingSenderId: cleanEnv(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID),
  appId: cleanEnv(import.meta.env.VITE_FIREBASE_APP_ID),
  measurementId: cleanEnv(import.meta.env.VITE_FIREBASE_MEASUREMENT_ID) || undefined,
};

const databaseId = cleanEnv(import.meta.env.VITE_FIREBASE_DATABASE_ID);
const app = initializeApp(firebaseConfig);
export const db = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();

export const signInWithGoogle = () => signInWithPopup(auth, provider);
export const signInWithGoogleRedirect = () => signInWithRedirect(auth, provider);
export const signOutUser = () => fbSignOut(auth);

// Helper for error reporting (no PII leaked in logs or thrown messages)
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : 'unknown';
  const rawMessage = error instanceof Error ? error.message : String(error);

  if (import.meta.env.DEV) {
    console.error('Firestore Error:', { operationType, path, code, message: rawMessage });
  }

  if (code === 'permission-denied' || rawMessage.toLowerCase().includes('permission')) {
    throw new Error('Akses data ditolak. Pastikan akun Google terverifikasi dan aturan Firestore terbaru aktif.');
  }
  if (rawMessage.toLowerCase().includes('offline')) {
    throw new Error('Koneksi ke server terputus. Periksa jaringan internet Anda.');
  }
  throw new Error('Gagal menyimpan atau memuat data. Silakan coba lagi.');
}

export interface LeaderboardSyncPayload {
  userId: string;
  name: string;
  avatar: string;
  completedNpcs: string[];
  inventory: string[];
  playTimeSeconds: number;
}

export async function syncLeaderboardEntry(payload: LeaderboardSyncPayload) {
  const user = auth.currentUser;
  if (!user || user.isAnonymous || !user.emailVerified || user.uid !== payload.userId) return;

  // Keep exact name written to /users/{userId} (clamped to 15 chars) so cross-doc rules match
  const safeName = (payload.name || 'Pengembara').slice(0, 15) || 'Pengembara';
  const safeAvatar = sanitizeAvatarUrl(payload.avatar, MAX_REMOTE_AVATAR_LEN);
  const completedCount = Math.min(20, Math.max(0, new Set(payload.completedNpcs || []).size));
  const inventoryCount = Math.min(20, Math.max(0, new Set(payload.inventory || []).size));
  const playTimeSeconds = Math.min(864000, Math.max(0, Math.floor(payload.playTimeSeconds || 0)));
  const hasFinished = Boolean(payload.inventory?.includes('Surya Majapahit'));

  const path = `leaderboard/${payload.userId}`;
  try {
    await setDoc(doc(db, 'leaderboard', payload.userId), {
      userId: payload.userId,
      name: safeName,
      avatar: safeAvatar,
      completedCount,
      inventoryCount,
      playTimeSeconds,
      hasFinished,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn('Leaderboard sync warning:', path, error instanceof Error ? error.message : String(error));
    }
  }
}
