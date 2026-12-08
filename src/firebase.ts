import {initializeApp} from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  SCHEMA_LIMITS,
  type FarewellNote,
  type NoteType,
  type UserProfile,
  type WaxColor,
} from './types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({prompt: 'select_account'});

// Persist login across visits on mobile browsers
setPersistence(auth, browserLocalPersistence).catch(() => {
  // Ignore persistence fallback errors in restricted storage environments
});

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
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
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

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

export async function signInWithGoogle(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOutUser(): Promise<void> {
  await firebaseSignOut(auth);
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: String(data.uid ?? uid),
      displayName: String(data.displayName ?? ''),
      sectionTag: String(data.sectionTag ?? ''),
      email: String(data.email ?? ''),
      createdAt: toMillis(data.createdAt),
      updatedAt: toMillis(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function upsertUserProfile(
  authUser: User,
  displayNameInput: string,
  sectionTagInput: string,
): Promise<UserProfile> {
  const uid = authUser.uid;
  const path = `users/${uid}`;
  const displayName = displayNameInput
    .trim()
    .slice(0, SCHEMA_LIMITS.DISPLAY_NAME_MAX);
  const sectionTag = sectionTagInput
    .trim()
    .slice(0, SCHEMA_LIMITS.SECTION_TAG_MAX);
  const email = (authUser.email || '').trim().slice(0, 120);

  if (displayName.length < SCHEMA_LIMITS.DISPLAY_NAME_MIN) {
    throw new Error('Please enter the name you would like on your envelopes.');
  }

  try {
    const ref = doc(db, 'users', uid);
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        displayName,
        sectionTag,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid,
        displayName,
        sectionTag,
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const now = Date.now();
    return {
      uid,
      displayName,
      sectionTag,
      email,
      createdAt: existing.exists() ? toMillis(existing.data().createdAt) : now,
      updatedAt: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeNotes(
  onUpdate: (notes: FarewellNote[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'notes';
  const notesQuery = query(
    collection(db, path),
    where('visibility', '==', 'batch'),
    limit(120),
  );

  return onSnapshot(
    notesQuery,
    (snapshot) => {
      const items: FarewellNote[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          authorId: String(d.authorId ?? ''),
          authorName: String(d.authorName ?? 'Student'),
          authorTag: String(d.authorTag ?? ''),
          type: d.type === 'farewell' ? 'farewell' : 'thankyou',
          waxColor:
            d.waxColor === 'bronze' || d.waxColor === 'rose'
              ? d.waxColor
              : 'gold',
          text: String(d.text ?? ''),
          stampCount: typeof d.stampCount === 'number' ? d.stampCount : 0,
          visibility: 'batch',
          createdAt: toMillis(d.createdAt),
          updatedAt: toMillis(d.updatedAt),
        };
      });
      items.sort((a, b) => b.createdAt - a.createdAt);
      onUpdate(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export function subscribeMyStamps(
  uid: string,
  onUpdate: (stampedIds: Set<string>) => void,
  onError: (err: Error) => void,
): () => void {
  const path = `users/${uid}/stamps`;
  const stampsQuery = query(
    collection(db, 'users', uid, 'stamps'),
    where('userId', '==', uid),
    limit(120),
  );

  return onSnapshot(
    stampsQuery,
    (snapshot) => {
      const next = new Set<string>();
      snapshot.docs.forEach((d) => next.add(d.id));
      onUpdate(next);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function saveLetterNote(
  profile: UserProfile,
  payload: {
    type: NoteType;
    text: string;
    waxColor: WaxColor;
    isEdit: boolean;
  },
): Promise<string> {
  const noteId = `${profile.uid}_${payload.type}`;
  const path = `notes/${noteId}`;
  const cleanText = payload.text.trim().slice(0, SCHEMA_LIMITS.NOTE_TEXT_MAX);

  if (Array.from(cleanText).length < SCHEMA_LIMITS.NOTE_TEXT_MIN) {
    throw new Error(
      `Write a few warm words (at least ${SCHEMA_LIMITS.NOTE_TEXT_MIN} characters) before sealing.`,
    );
  }

  const ref = doc(db, 'notes', noteId);

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        text: cleanText,
        authorName: profile.displayName.slice(0, SCHEMA_LIMITS.DISPLAY_NAME_MAX),
        authorTag: profile.sectionTag.slice(0, SCHEMA_LIMITS.SECTION_TAG_MAX),
        waxColor: payload.waxColor,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        authorId: profile.uid,
        authorName: profile.displayName.slice(0, SCHEMA_LIMITS.DISPLAY_NAME_MAX),
        authorTag: profile.sectionTag.slice(0, SCHEMA_LIMITS.SECTION_TAG_MAX),
        type: payload.type,
        waxColor: payload.waxColor,
        text: cleanText,
        stampCount: 0,
        visibility: 'batch',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return noteId;
  } catch (error) {
    handleFirestoreError(
      error,
      payload.isEdit ? OperationType.UPDATE : OperationType.CREATE,
      path,
    );
  }
}

export async function deleteLetterNote(noteId: string): Promise<void> {
  const path = `notes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'notes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function toggleLetterStamp(
  uid: string,
  noteId: string,
): Promise<{stamped: boolean; stampCount: number}> {
  const path = `notes/${noteId}/stamps/${uid}`;
  const noteRef = doc(db, 'notes', noteId);
  const noteStampRef = doc(db, 'notes', noteId, 'stamps', uid);
  const userStampRef = doc(db, 'users', uid, 'stamps', noteId);

  try {
    return await runTransaction(db, async (tx) => {
      const noteSnap = await tx.get(noteRef);
      if (!noteSnap.exists()) {
        throw new Error('This letter is no longer on the wall.');
      }
      const noteData = noteSnap.data();
      if (noteData.authorId === uid) {
        throw new Error('You cannot stamp your own letter.');
      }

      const stampSnap = await tx.get(noteStampRef);
      const currentCount =
        typeof noteData.stampCount === 'number' ? noteData.stampCount : 0;

      if (stampSnap.exists()) {
        const nextCount = Math.max(0, currentCount - 1);
        tx.delete(noteStampRef);
        tx.delete(userStampRef);
        tx.update(noteRef, {stampCount: nextCount});
        return {stamped: false, stampCount: nextCount};
      } else {
        const nextCount = currentCount + 1;
        tx.set(noteStampRef, {
          userId: uid,
          createdAt: serverTimestamp(),
        });
        tx.set(userStampRef, {
          noteId,
          userId: uid,
          createdAt: serverTimestamp(),
        });
        tx.update(noteRef, {stampCount: nextCount});
        return {stamped: true, stampCount: nextCount};
      }
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('cannot stamp your own') ||
        error.message.includes('no longer on the wall'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function reportLetterNote(
  uid: string,
  noteId: string,
  reasonInput: string,
): Promise<void> {
  const path = 'reports';
  const reason = reasonInput.trim().slice(0, SCHEMA_LIMITS.REPORT_REASON_MAX);
  try {
    await addDoc(collection(db, path), {
      noteId,
      reporterId: uid,
      reason,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
