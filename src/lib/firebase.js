import { initializeApp, getApps } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { collection, doc, getDoc, getDocs, getFirestore, onSnapshot, setDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId
);

let app = null;
let auth = null;
let db = null;
let googleProvider = null;

if (isFirebaseConfigured) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
}

export function subscribeToAuth(callback) {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle() {
  if (!auth || !googleProvider) {
    throw new Error(
      'Google Sign-In is not configured yet. Add your VITE_FIREBASE_* keys in .env.local or Vercel Environment Variables.'
    );
  }
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutGoogle() {
  if (!auth) return;
  await firebaseSignOut(auth);
}

export async function loadUserProgress(uid) {
  if (!db || !uid) return null;
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

export async function saveUserProgress(uid, payload) {
  if (!db || !uid) return;
  const ref = doc(db, 'users', uid);
  await setDoc(
    ref,
    {
      solved: Array.isArray(payload.solved) ? payload.solved : [],
      solvedAt: payload.solvedAt && typeof payload.solvedAt === 'object' ? payload.solvedAt : {},
      saved: Array.isArray(payload.saved) ? payload.saved : [],
      completed: Array.isArray(payload.completed) ? payload.completed : [],
      email: payload.email || '',
      displayName: payload.displayName || '',
      updatedAt: Date.now(),
    },
    { merge: true }
  );
}

function mapUserSummary(docSnap) {
  const data = docSnap.data() || {};
  const updatedAt =
    typeof data.updatedAt === 'number'
      ? data.updatedAt
      : data.updatedAt?.toMillis?.() || 0;
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  let todaySolvedCount = 0;
  if (data.solvedAt && typeof data.solvedAt === 'object') {
    for (const stamp of Object.values(data.solvedAt)) {
      const d = new Date(stamp);
      if (Number.isNaN(d.getTime())) continue;
      if (`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}` === todayKey) {
        todaySolvedCount += 1;
      }
    }
  }
  return {
    uid: docSnap.id,
    displayName: data.displayName || '',
    email: data.email || '',
    todaySolvedCount,
    solvedCount: Array.isArray(data.solved) ? data.solved.length : 0,
    completedContestsCount: Array.isArray(data.completed) ? data.completed.length : 0,
    updatedAt,
  };
}

export async function listSignedInUsers() {
  if (!db) return [];
  const snap = await getDocs(collection(db, 'users'));
  return snap.docs.map(mapUserSummary).sort((a, b) => b.updatedAt - a.updatedAt);
}

export function subscribeToSignedInUsers(onData, onError) {
  if (!db) {
    onData([]);
    return () => {};
  }
  return onSnapshot(
    collection(db, 'users'),
    (snap) => {
      onData(snap.docs.map(mapUserSummary).sort((a, b) => b.updatedAt - a.updatedAt));
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}
