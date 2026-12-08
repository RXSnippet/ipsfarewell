/**
 * Farewell Letters — Firebase Auth & Firestore Layer + Automatic Demo Mode
 * -------------------------------------------------------------------------
 * Replace the placeholder values in FIREBASE_CONFIG with your Firebase Web App
 * keys to switch automatically from local Demo Mode to live Firebase + Firestore.
 */

export const FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

export const IS_DEMO_MODE =
  !FIREBASE_CONFIG.apiKey || FIREBASE_CONFIG.apiKey === "YOUR_API_KEY";

/* =========================================================================
   Safe Storage Helper (works even when third-party storage is restricted)
   ========================================================================= */
const memoryStore = new Map();

function readStore(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return memoryStore.has(key) ? memoryStore.get(key) : fallback;
  }
}

function writeStore(key, value) {
  memoryStore.set(key, value);
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Fallback remains in memoryStore
  }
}

/* =========================================================================
   Seed Data for Demo Mode (Warm, nostalgic Class 10 & Class 11 letters)
   ========================================================================= */
const DEMO_NOTES_KEY = "fl_demo_notes_v1";
const DEMO_USER_KEY = "fl_demo_user_v1";
const DEMO_STAMPS_KEY = "fl_demo_stamps_v1";
const DEMO_REPORTS_KEY = "fl_demo_reports_v1";

const now = Date.now();
const HOUR = 3600 * 1000;

const SEED_NOTES = [
  {
    id: "note-1",
    authorId: "demo-aarav",
    authorName: "Aarav Sen",
    type: "thankyou",
    text: "To every teacher who stayed back after the last bell to clear one more doubt, and to the back-bench crew who turned rainy afternoons into my favourite memories — thank you. Walked in nervously in Class 6, walking out with a heart full of gratitude. Best of luck to all of us for Boards!",
    stampCount: 28,
    createdAt: now - 3 * HOUR
  },
  {
    id: "note-2",
    authorId: "demo-diya",
    authorName: "Diya Chatterjee",
    type: "farewell",
    text: "Dear Class 10 seniors, the corridors are going to feel strangely quiet without your laughter near the notice board. Thank you for always cheering for us during sports day and sharing your handwritten notes before finals. Go ace those board exams — we are rooting for you!",
    stampCount: 24,
    createdAt: now - 6 * HOUR
  },
  {
    id: "note-3",
    authorId: "demo-kabir",
    authorName: "Kabir Verma",
    type: "thankyou",
    text: "I will miss sharing tiffin boxes before the lunch bell even rang, rushing to finish lab journals, and our chaotic morning assemblies. Thank you, Sharma Ma'am, for believing in me when I doubted myself. This school will always feel like home.",
    stampCount: 19,
    createdAt: now - 11 * HOUR
  },
  {
    id: "note-4",
    authorId: "demo-meera",
    authorName: "Meera Nair",
    type: "farewell",
    text: "Wishing the brightest batch of Class 10 all the calm and confidence in the world! May every question paper feel familiar, every pen flow smoothly, and every dream you wrote in the back of your notebooks come true.",
    stampCount: 16,
    createdAt: now - 14 * HOUR
  },
  {
    id: "note-5",
    authorId: "demo-rohan",
    authorName: "Rohan Das",
    type: "thankyou",
    text: "Ten years in the same uniform, and somehow it still feels like it went by in a blink. Thank you to my best friends for turning boring revision hours into stories we'll still laugh about at our reunion.",
    stampCount: 14,
    createdAt: now - 19 * HOUR
  },
  {
    id: "note-6",
    authorId: "demo-ananya",
    authorName: "Ananya Roy",
    type: "farewell",
    text: "To our favourite seniors — thank you for making the auditorium feel electric during every fest and for never turning down a junior who needed help with Maths. Shine bright in your boards and beyond!",
    stampCount: 12,
    createdAt: now - 25 * HOUR
  },
  {
    id: "note-7",
    authorId: "demo-ishaan",
    authorName: "Ishaan Kulkarni",
    type: "thankyou",
    text: "Dear teachers, thank you for teaching us far more than textbooks — patience, kindness, and how to stand back up after a tough test. Carrying a piece of this classroom wherever I go next.",
    stampCount: 9,
    createdAt: now - 30 * HOUR
  },
  {
    id: "note-8",
    authorId: "demo-sneha",
    authorName: "Sneha Mukherjee",
    type: "farewell",
    text: "Goodbye doesn't mean forgetting! Keep your chin up during exam week, drink enough water, and remember you've got an entire batch of juniors cheering for you from the ground below.",
    stampCount: 7,
    createdAt: now - 36 * HOUR
  }
];

/* =========================================================================
   DEMO BACKEND (localStorage + instant pub-sub listener)
   ========================================================================= */
function createDemoBackend() {
  const listeners = new Set();

  function getNotes() {
    const existing = readStore(DEMO_NOTES_KEY, null);
    if (Array.isArray(existing) && existing.length > 0) return existing;
    writeStore(DEMO_NOTES_KEY, SEED_NOTES);
    return [...SEED_NOTES];
  }

  function getStampsMap() {
    return readStore(DEMO_STAMPS_KEY, {});
  }

  function emit() {
    const notes = getNotes().sort((a, b) => b.createdAt - a.createdAt);
    const stampsMap = getStampsMap();
    listeners.forEach((cb) => cb(notes, stampsMap));
  }

  return {
    isDemo: true,

    async getCurrentUser() {
      return readStore(DEMO_USER_KEY, null);
    },

    async signInWithEmail(email, password, displayName) {
      await new Promise((r) => setTimeout(r, 320));
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !cleanEmail.includes("@")) {
        throw new Error("Please enter a valid email address.");
      }
      if (!password || password.length < 6) {
        throw new Error("Password should be at least 6 characters.");
      }
      const existing = readStore(DEMO_USER_KEY, null);
      const fallbackName = cleanEmail.split("@")[0].replace(/[._-]+/g, " ");
      const formattedFallback = fallbackName
        .split(" ")
        .filter(Boolean)
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join(" ");

      const name =
        (displayName && displayName.trim()) ||
        (existing && existing.email === cleanEmail && existing.displayName) ||
        formattedFallback ||
        "Student";

      const user = {
        uid: "u_" + btoa(cleanEmail).replace(/[^a-zA-Z0-9]/g, "").slice(0, 14),
        email: cleanEmail,
        displayName: name
      };
      writeStore(DEMO_USER_KEY, user);
      return user;
    },

    async signOut() {
      writeStore(DEMO_USER_KEY, null);
    },

    subscribeNotes(callback) {
      listeners.add(callback);
      emit();
      return () => listeners.delete(callback);
    },

    async saveNote(user, { id, type, text }) {
      const notes = getNotes();
      if (id) {
        const idx = notes.findIndex((n) => n.id === id && n.authorId === user.uid);
        if (idx === -1) throw new Error("You can only edit your own letter.");
        notes[idx] = { ...notes[idx], text, authorName: user.displayName };
        writeStore(DEMO_NOTES_KEY, notes);
        emit();
        return notes[idx];
      }

      const duplicate = notes.find((n) => n.authorId === user.uid && n.type === type);
      if (duplicate) {
        throw new Error("You already sealed a note of this type. You can edit it anytime.");
      }

      const newNote = {
        id: "note_" + Date.now(),
        authorId: user.uid,
        authorName: user.displayName,
        type,
        text,
        stampCount: 0,
        createdAt: Date.now()
      };
      notes.unshift(newNote);
      writeStore(DEMO_NOTES_KEY, notes);
      emit();
      return newNote;
    },

    async deleteNote(user, noteId) {
      const notes = getNotes();
      const target = notes.find((n) => n.id === noteId);
      if (!target || target.authorId !== user.uid) {
        throw new Error("You can only delete your own letter.");
      }
      const next = notes.filter((n) => n.id !== noteId);
      writeStore(DEMO_NOTES_KEY, next);
      emit();
    },

    async toggleStamp(user, noteId) {
      const notes = getNotes();
      const idx = notes.findIndex((n) => n.id === noteId);
      if (idx === -1) throw new Error("Letter not found.");
      if (notes[idx].authorId === user.uid) {
        throw new Error("You cannot stamp your own letter.");
      }

      const stampsMap = getStampsMap();
      const noteStamps = stampsMap[noteId] || {};
      let stamped;

      if (noteStamps[user.uid]) {
        delete noteStamps[user.uid];
        notes[idx].stampCount = Math.max(0, (notes[idx].stampCount || 0) - 1);
        stamped = false;
      } else {
        noteStamps[user.uid] = true;
        notes[idx].stampCount = (notes[idx].stampCount || 0) + 1;
        stamped = true;
      }

      stampsMap[noteId] = noteStamps;
      writeStore(DEMO_STAMPS_KEY, stampsMap);
      writeStore(DEMO_NOTES_KEY, notes);
      emit();
      return { stamped, stampCount: notes[idx].stampCount };
    },

    async reportNote(user, noteId, reason) {
      const reports = readStore(DEMO_REPORTS_KEY, []);
      reports.push({
        noteId,
        reporterId: user.uid,
        reason: reason || "Flagged by user",
        createdAt: Date.now()
      });
      writeStore(DEMO_REPORTS_KEY, reports);
    }
  };
}

/* =========================================================================
   LIVE FIREBASE v10 MODULAR BACKEND (loaded dynamically when keys are set)
   ========================================================================= */
async function createFirebaseBackend() {
  const CDN = "https://www.gstatic.com/firebasejs/10.12.2";
  const [appMod, authMod, fsMod] = await Promise.all([
    import(`${CDN}/firebase-app.js`),
    import(`${CDN}/firebase-auth.js`),
    import(`${CDN}/firebase-firestore.js`)
  ]);

  const app = appMod.initializeApp(FIREBASE_CONFIG);
  const auth = authMod.getAuth(app);
  const db = fsMod.getFirestore(app);
  await authMod.setPersistence(auth, authMod.browserLocalPersistence);

  return {
    isDemo: false,

    getCurrentUser() {
      return new Promise((resolve) => {
        const unsub = authMod.onAuthStateChanged(auth, async (u) => {
          unsub();
          if (!u) return resolve(null);
          const snap = await fsMod.getDoc(fsMod.doc(db, "users", u.uid));
          const displayName =
            (snap.exists() && snap.data().displayName) || u.displayName || "Student";
          resolve({ uid: u.uid, email: u.email, displayName });
        });
      });
    },

    async signInWithEmail(email, password, displayName) {
      let cred;
      try {
        cred = await authMod.signInWithEmailAndPassword(auth, email.trim(), password);
      } catch (err) {
        if (err.code === "auth/user-not-found" || err.code === "auth/invalid-credential") {
          cred = await authMod.createUserWithEmailAndPassword(auth, email.trim(), password);
        } else {
          throw new Error(err.message || "Could not sign in. Please check your details.");
        }
      }

      const u = cred.user;
      const userRef = fsMod.doc(db, "users", u.uid);
      const snap = await fsMod.getDoc(userRef);
      const finalName =
        (displayName && displayName.trim()) ||
        (snap.exists() && snap.data().displayName) ||
        u.displayName ||
        email.split("@")[0];

      await fsMod.setDoc(
        userRef,
        { displayName: finalName, email: u.email, updatedAt: fsMod.serverTimestamp() },
        { merge: true }
      );
      if (u.displayName !== finalName) {
        await authMod.updateProfile(u, { displayName: finalName });
      }
      return { uid: u.uid, email: u.email, displayName: finalName };
    },

    async signOut() {
      await authMod.signOut(auth);
    },

    subscribeNotes(callback) {
      const q = fsMod.query(
        fsMod.collection(db, "notes"),
        fsMod.orderBy("createdAt", "desc")
      );
      return fsMod.onSnapshot(q, async (snapshot) => {
        const notes = [];
        const stampsMap = {};
        const uid = auth.currentUser?.uid;

        for (const docSnap of snapshot.docs) {
          const d = docSnap.data();
          notes.push({
            id: docSnap.id,
            authorId: d.authorId,
            authorName: d.authorName,
            type: d.type,
            text: d.text,
            stampCount: d.stampCount || 0,
            createdAt: d.createdAt?.toMillis ? d.createdAt.toMillis() : Date.now()
          });
          if (uid) {
            const st = await fsMod.getDoc(fsMod.doc(db, "notes", docSnap.id, "stamps", uid));
            if (st.exists()) stampsMap[docSnap.id] = { [uid]: true };
          }
        }
        callback(notes, stampsMap);
      });
    },

    async saveNote(user, { id, type, text }) {
      if (id) {
        const ref = fsMod.doc(db, "notes", id);
        await fsMod.updateDoc(ref, { text, authorName: user.displayName });
        return { id, type, text };
      }
      const docRef = await fsMod.addDoc(fsMod.collection(db, "notes"), {
        authorId: user.uid,
        authorName: user.displayName,
        type,
        text,
        stampCount: 0,
        createdAt: fsMod.serverTimestamp()
      });
      return { id: docRef.id, type, text };
    },

    async deleteNote(_user, noteId) {
      await fsMod.deleteDoc(fsMod.doc(db, "notes", noteId));
    },

    async toggleStamp(user, noteId) {
      const noteRef = fsMod.doc(db, "notes", noteId);
      const stampRef = fsMod.doc(db, "notes", noteId, "stamps", user.uid);

      return fsMod.runTransaction(db, async (tx) => {
        const noteSnap = await tx.get(noteRef);
        if (!noteSnap.exists()) throw new Error("Letter not found.");
        const noteData = noteSnap.data();
        if (noteData.authorId === user.uid) {
          throw new Error("You cannot stamp your own letter.");
        }
        const stampSnap = await tx.get(stampRef);
        const current = noteData.stampCount || 0;
        if (stampSnap.exists()) {
          tx.delete(stampRef);
          tx.update(noteRef, { stampCount: Math.max(0, current - 1) });
          return { stamped: false, stampCount: Math.max(0, current - 1) };
        } else {
          tx.set(stampRef, { createdAt: fsMod.serverTimestamp() });
          tx.update(noteRef, { stampCount: current + 1 });
          return { stamped: true, stampCount: current + 1 };
        }
      });
    },

    async reportNote(user, noteId, reason) {
      await fsMod.addDoc(fsMod.collection(db, "reports"), {
        noteId,
        reporterId: user.uid,
        reason: reason || "Flagged by user",
        createdAt: fsMod.serverTimestamp()
      });
    }
  };
}

let backendPromise = null;

export function getBackend() {
  if (!backendPromise) {
    backendPromise = IS_DEMO_MODE
      ? Promise.resolve(createDemoBackend())
      : createFirebaseBackend();
  }
  return backendPromise;
}
