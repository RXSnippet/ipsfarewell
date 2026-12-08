import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {onAuthStateChanged, type User} from 'firebase/auth';
import {Home, Info, LogOut, PenLine, Trophy, WifiOff} from 'lucide-react';
import {
  auth,
  deleteLetterNote,
  fetchUserProfile,
  reportLetterNote,
  saveLetterNote,
  signInWithGoogle,
  signOutUser,
  subscribeMyStamps,
  subscribeNotes,
  toggleLetterStamp,
  upsertUserProfile,
} from './firebase';
import type {
  ActiveTab,
  ConfirmDialogRequest,
  FarewellNote,
  NoteType,
  UserProfile,
  WaxColor,
} from './types';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {DustParticles} from './components/DustParticles';
import {WelcomePopup} from './components/WelcomePopup';
import {HomeEnvelopeScreen} from './components/HomeEnvelopeScreen';
import {LoginScreen} from './components/LoginScreen';
import {NotesWallView} from './components/NotesWallView';
import {LeaderboardView} from './components/LeaderboardView';
import {NotePreviewModal} from './components/NotePreviewModal';
import {NoteReaderModal} from './components/NoteReaderModal';
import {WriteChooserSheet} from './components/WriteChooserSheet';
import {NoteComposerModal} from './components/NoteComposerModal';
import {ConfirmDialog} from './components/ConfirmDialog';
import {PWAInstallButton} from './components/PWAInstallButton';
import {AboutModal} from './components/AboutModal';

type AppStage = 'home' | 'login' | 'wall';

const SESSION_HINT_KEY = 'fl_signed_in_hint_v1';

function readSessionHint(): boolean {
  try {
    return window.localStorage.getItem(SESSION_HINT_KEY) === '1';
  } catch {
    return false;
  }
}

function writeSessionHint(active: boolean): void {
  try {
    if (active) {
      window.localStorage.setItem(SESSION_HINT_KEY, '1');
    } else {
      window.localStorage.removeItem(SESSION_HINT_KEY);
    }
  } catch {
    // Ignore storage restrictions
  }
}

export default function App() {
  const initialSignedInHint = useMemo(() => readSessionHint(), []);

  // Step 1 Welcome Popup & Step 2->3->4 Stage State
  const [showWelcome, setShowWelcome] = useState(!initialSignedInHint);
  const [stage, setStage] = useState<AppStage>(
    initialSignedInHint ? 'wall' : 'home',
  );

  // Firebase Auth & Profile State
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  // Live Firestore Data
  const [notes, setNotes] = useState<FarewellNote[]>([]);
  const [notesLoading, setNotesLoading] = useState(true);
  const [myStampedIds, setMyStampedIds] = useState<Set<string>>(new Set());

  // Navigation & Modal State
  const [activeTab, setActiveTab] = useState<ActiveTab>('notes');
  const [previewNoteId, setPreviewNoteId] = useState<string | null>(null);
  const [readerNoteId, setReaderNoteId] = useState<string | null>(null);
  const [stampingNoteId, setStampingNoteId] = useState<string | null>(null);
  const [writeChooserOpen, setWriteChooserOpen] = useState(false);
  const [composerState, setComposerState] = useState<{
    open: boolean;
    type: NoteType;
    existing: FarewellNote | null;
  }>({open: false, type: 'thankyou', existing: null});

  // Dialog, About & Toast
  const [dialog, setDialog] = useState<ConfirmDialogRequest | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const isOnline = useOnlineStatus();

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2600);
  }, []);

  // Auth Readiness Gate — restore logged-in users directly to the main Notes Wall
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (user) {
        try {
          const existingProfile = await fetchUserProfile(user.uid);
          if (existingProfile) {
            setProfile(existingProfile);
            writeSessionHint(true);
            setShowWelcome(false);
            setStage('wall');
          } else {
            setProfile(null);
            setShowWelcome(false);
            setStage('login');
          }
        } catch {
          setProfile({
            uid: user.uid,
            displayName: (user.displayName || 'Student').slice(0, 32),
            sectionTag: '',
            email: user.email || '',
            createdAt: Date.now(),
            updatedAt: Date.now(),
          });
          setShowWelcome(false);
          setStage('wall');
        }
      } else {
        writeSessionHint(false);
        setProfile(null);
        setStage((prev) => (prev === 'wall' ? 'home' : prev));
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Live Notes & Personal Stamps Listeners (strictly gated on authReady & completed profile)
  useEffect(() => {
    if (!authReady || !authUser || !profile) {
      setNotes([]);
      setMyStampedIds(new Set());
      setNotesLoading(true);
      return;
    }

    setNotesLoading(true);
    const unsubNotes = subscribeNotes(
      (nextNotes) => {
        setNotes(nextNotes);
        setNotesLoading(false);
      },
      () => {
        setNotesLoading(false);
        showToast('Could not sync letters right now.');
      },
    );

    const unsubStamps = subscribeMyStamps(
      authUser.uid,
      (nextSet) => setMyStampedIds(nextSet),
      () => {
        // Silent fallback; individual stamp toggles still sync cleanly
      },
    );

    return () => {
      unsubNotes();
      unsubStamps();
    };
  }, [authReady, authUser, profile, showToast]);

  const previewNote = useMemo(
    () => (previewNoteId ? notes.find((n) => n.id === previewNoteId) ?? null : null),
    [notes, previewNoteId],
  );

  const readerNote = useMemo(
    () => (readerNoteId ? notes.find((n) => n.id === readerNoteId) ?? null : null),
    [notes, readerNoteId],
  );

  const myThankYouNote = useMemo(
    () =>
      profile
        ? notes.find((n) => n.authorId === profile.uid && n.type === 'thankyou') ?? null
        : null,
    [notes, profile],
  );

  const myFarewellNote = useMemo(
    () =>
      profile
        ? notes.find((n) => n.authorId === profile.uid && n.type === 'farewell') ?? null
        : null,
    [notes, profile],
  );

  // Step 2: Home envelope tapped
  const handleHomeEnvelopeOpened = useCallback(() => {
    if (authUser && profile) {
      setStage('wall');
    } else if (!authReady && initialSignedInHint) {
      // Wait for auth hydration; useEffect will route to wall automatically
      setStage('wall');
    } else {
      setStage('login');
    }
  }, [authUser, profile, authReady, initialSignedInHint]);

  // Step 3A: Google Sign-In
  const handleGoogleSignIn = useCallback(async () => {
    const user = await signInWithGoogle();
    const existingProfile = await fetchUserProfile(user.uid);
    if (existingProfile) {
      writeSessionHint(true);
      setProfile(existingProfile);
      setShowWelcome(false);
      setStage('wall');
      showToast(`Welcome back, ${existingProfile.displayName}`);
    } else {
      // Stays on LoginScreen to confirm display name + optional section/house tag
      setProfile(null);
    }
  }, [showToast]);

  // Step 3B: Confirm Handwritten Display Name & Optional Tag
  const handleCompleteProfile = useCallback(
    async (displayName: string, sectionTag: string) => {
      if (!authUser) return;
      const saved = await upsertUserProfile(authUser, displayName, sectionTag);
      writeSessionHint(true);
      setProfile(saved);
      setShowWelcome(false);
      setStage('wall');
      showToast(`Welcome, ${saved.displayName}`);
    },
    [authUser, showToast],
  );

  // Sign Out
  const requestSignOut = useCallback(() => {
    setDialog({
      title: 'Sign out?',
      message:
        'You can sign back in anytime with Google to read, stamp, or edit your letters.',
      confirmLabel: 'Sign out',
      onConfirm: async () => {
        writeSessionHint(false);
        await signOutUser();
        setPreviewNoteId(null);
        setReaderNoteId(null);
        setWriteChooserOpen(false);
        setComposerState({open: false, type: 'thankyou', existing: null});
        setStage('home');
        showToast('Signed out');
      },
    });
  }, [showToast]);

  // Step 6: Toggle Stamp (Atomic Transaction)
  const handleToggleStamp = useCallback(
    async (note: FarewellNote): Promise<boolean> => {
      if (!profile) return false;
      if (note.authorId === profile.uid) {
        showToast('You cannot stamp your own letter.');
        return false;
      }
      setStampingNoteId(note.id);
      try {
        const res = await toggleLetterStamp(profile.uid, note.id);
        showToast(
          res.stamped ? 'Stamp pressed with warmth ✨' : 'Stamp removed',
        );
        return res.stamped;
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : 'Could not update stamp.',
        );
        return false;
      } finally {
        setStampingNoteId(null);
      }
    },
    [profile, showToast],
  );

  // Step 7: Save Note
  const handleSaveNote = useCallback(
    async (payload: {
      type: NoteType;
      text: string;
      waxColor: WaxColor;
      isEdit: boolean;
    }) => {
      if (!profile) return;
      await saveLetterNote(profile, payload);
      setActiveTab('notes');
      showToast(
        payload.isEdit
          ? 'Letter updated & resealed ✨'
          : 'Your letter joined the wall ✨',
      );
    },
    [profile, showToast],
  );

  // Delete Own Note
  const handleDeleteRequest = useCallback(
    (note: FarewellNote) => {
      setDialog({
        title: 'Delete this letter?',
        message:
          'This will permanently remove your letter and its stamps from the wall.',
        confirmLabel: 'Delete',
        destructive: true,
        onConfirm: async () => {
          await deleteLetterNote(note.id);
          setReaderNoteId(null);
          setPreviewNoteId(null);
          showToast('Letter deleted');
        },
      });
    },
    [showToast],
  );

  // Report Note for Moderation
  const handleReportRequest = useCallback(
    (note: FarewellNote) => {
      if (!profile) return;
      setDialog({
        title: 'Report this letter',
        message:
          'Let the moderators know if this note feels unkind or inappropriate.',
        confirmLabel: 'Submit Report',
        showReasonInput: true,
        onConfirm: async (reason) => {
          await reportLetterNote(profile.uid, note.id, reason);
          showToast('Report submitted. Thank you for keeping the wall kind.');
        },
      });
    },
    [profile, showToast],
  );

  return (
    <div className="paper-surface relative flex h-[100dvh] max-h-[100dvh] w-full max-w-[430px] min-w-[320px] flex-col overflow-hidden shadow-[0_0_48px_rgba(90,58,30,0.18)]">
      {/* Ambient Drifting Golden Dust */}
      <DustParticles />

      {/* STEP 1: Welcome Popup */}
      <WelcomePopup
        visible={showWelcome}
        onDismiss={() => setShowWelcome(false)}
      />

      {/* Screen Flow (Step 2 -> Step 3 -> Step 4/8) */}
      <AnimatePresence mode="wait">
        {stage === 'home' && (
          <HomeEnvelopeScreen
            key="stage-home"
            onOpened={handleHomeEnvelopeOpened}
            onOpenAbout={() => setAboutOpen(true)}
          />
        )}

        {stage === 'login' && (
          <LoginScreen
            key="stage-login"
            authUser={authUser}
            needsProfileSetup={Boolean(authUser && !profile)}
            onGoogleSignIn={handleGoogleSignIn}
            onCompleteProfile={handleCompleteProfile}
            onSignOut={async () => {
              writeSessionHint(false);
              await signOutUser();
              showToast('Signed out');
            }}
          />
        )}

        {stage === 'wall' && !profile && (
          <motion.div
            key="stage-restoring"
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.2}}
            className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center"
          >
            <p className="font-display text-[24px] font-semibold text-[#5A3A1E]">
              Farewell Letters
            </p>
            <p className="font-hand mt-1.5 text-[21px] text-[#8B5E34]">
              Opening your letterbox…
            </p>
          </motion.div>
        )}

        {stage === 'wall' && profile && (
          <motion.div
            key="stage-wall"
            initial={{opacity: 0, y: 12}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0}}
            transition={{duration: 0.36, ease: [0.22, 1, 0.36, 1]}}
            className="relative z-10 flex h-full w-full flex-col"
          >
            {/* Compact Sticky Header (keeps header + bottom nav <= 15% of viewport) */}
            <header className="z-20 flex shrink-0 items-center justify-between gap-2 border-b border-[#DFC1A9]/45 bg-[#FFFBF2]/92 px-4 pt-[calc(var(--safe-top)+8px)] pb-2 backdrop-blur-md">
              <div className="min-w-0">
                <h1 className="font-display truncate text-[23px] leading-[1.12] font-bold text-[#5A3A1E]">
                  {activeTab === 'notes' ? 'Farewell Letters' : 'Leaderboard'}
                </h1>
                <p className="truncate text-[11px] font-light text-[#695C52]">
                  {profile.displayName}
                  {profile.sectionTag ? ` · ${profile.sectionTag}` : ''}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-0.5">
                <PWAInstallButton />
                <button
                  type="button"
                  onClick={() => setAboutOpen(true)}
                  aria-label="About Farewell Letters"
                  title="About"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#8B5E34] transition-transform duration-150 active:scale-90"
                >
                  <Info className="h-[19px] w-[19px]" strokeWidth={1.8} />
                </button>
                <button
                  type="button"
                  onClick={requestSignOut}
                  aria-label="Sign out"
                  title="Sign out"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#8B5E34] transition-transform duration-150 active:scale-90"
                >
                  <LogOut className="h-[19px] w-[19px]" strokeWidth={1.8} />
                </button>
              </div>
            </header>

            {/* Offline Notice Banner */}
            {!isOnline && (
              <div
                role="status"
                className="z-20 flex items-center justify-center gap-1.5 bg-[#8B5E34] px-3 py-1.5 text-[12px] font-normal text-[#FFFBF2]"
              >
                <WifiOff className="h-3.5 w-3.5 shrink-0" />
                <span>Offline — viewing cached letters</span>
              </div>
            )}

            {/* Main Active View: Notes Wall or Leaderboard */}
            {activeTab === 'notes' ? (
              <NotesWallView
                notes={notes}
                loading={notesLoading}
                currentUid={profile.uid}
                myStampedNoteIds={myStampedIds}
                onSelectNote={(n) => setPreviewNoteId(n.id)}
                onOpenWrite={() => setWriteChooserOpen(true)}
              />
            ) : (
              <LeaderboardView
                notes={notes}
                loading={notesLoading}
                onSelectNote={(n) => setPreviewNoteId(n.id)}
              />
            )}

            {/* Sticky Thumb-Friendly Bottom Navigation */}
            <nav
              aria-label="Primary navigation"
              className="absolute right-0 bottom-0 left-0 z-20 grid grid-cols-3 border-t border-[#DFC1A9]/65 bg-[#FFFDF8]/96 px-2.5 pt-1.5 pb-[calc(var(--safe-bottom)+6px)] shadow-[0_-8px_22px_rgba(90,58,30,0.08)] backdrop-blur-md"
            >
              <button
                type="button"
                onClick={() => setActiveTab('notes')}
                aria-label="Notes Wall"
                aria-current={activeTab === 'notes' ? 'page' : undefined}
                className={`flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-2xl transition-all duration-150 active:scale-95 ${
                  activeTab === 'notes'
                    ? 'bg-[#FFEEE2]/75 text-[#8B5E34]'
                    : 'text-[#695C52]'
                }`}
              >
                <Home className="h-[19px] w-[19px]" strokeWidth={1.9} />
                <span className="text-[11px] font-medium whitespace-nowrap">
                  Notes
                </span>
              </button>

              <button
                type="button"
                onClick={() => setWriteChooserOpen(true)}
                aria-label="Write a note"
                className="flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-2xl text-[#8B5E34] transition-transform duration-150 active:scale-95"
              >
                <PenLine className="h-[19px] w-[19px]" strokeWidth={2} />
                <span className="text-[11px] font-medium whitespace-nowrap">
                  Write
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('leaderboard')}
                aria-label="Leaderboard"
                aria-current={activeTab === 'leaderboard' ? 'page' : undefined}
                className={`flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-2xl transition-all duration-150 active:scale-95 ${
                  activeTab === 'leaderboard'
                    ? 'bg-[#FFEEE2]/75 text-[#8B5E34]'
                    : 'text-[#695C52]'
                }`}
              >
                <Trophy className="h-[19px] w-[19px]" strokeWidth={1.9} />
                <span className="text-[11px] font-medium whitespace-nowrap">
                  Leaderboard
                </span>
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STEP 5A: Envelope Open & Note Preview */}
      {profile && (
        <NotePreviewModal
          note={previewNote}
          onClose={() => setPreviewNoteId(null)}
          onExpand={(n) => {
            setPreviewNoteId(null);
            setReaderNoteId(n.id);
          }}
        />
      )}

      {/* STEP 5B & 6: Full-Screen Paper Reader + Stamp Sparkles + Keepsake Image */}
      {profile && (
        <NoteReaderModal
          note={readerNote}
          currentUid={profile.uid}
          isStamped={readerNote ? myStampedIds.has(readerNote.id) : false}
          stamping={stampingNoteId === readerNote?.id}
          onClose={() => setReaderNoteId(null)}
          onToggleStamp={handleToggleStamp}
          onEdit={(n) => {
            setReaderNoteId(null);
            setComposerState({open: true, type: n.type, existing: n});
          }}
          onDelete={handleDeleteRequest}
          onReport={handleReportRequest}
          onSavedKeepsake={() => showToast('Keepsake image saved ✨')}
        />
      )}

      {/* STEP 7A: Write Role Chooser Bottom Sheet */}
      <WriteChooserSheet
        open={writeChooserOpen}
        existingThankYou={myThankYouNote}
        existingFarewell={myFarewellNote}
        onClose={() => setWriteChooserOpen(false)}
        onSelectType={(type, existing) => {
          setWriteChooserOpen(false);
          setComposerState({open: true, type, existing});
        }}
      />

      {/* STEP 7B: Lined Paper Composer + Fold & Wax-Seal Animation */}
      {profile && (
        <NoteComposerModal
          open={composerState.open}
          noteType={composerState.type}
          existingNote={composerState.existing}
          profile={profile}
          onClose={() =>
            setComposerState((s) => ({...s, open: false, existing: null}))
          }
          onSave={handleSaveNote}
        />
      )}

      {/* In-Page Confirmation & Report Dialog */}
      <ConfirmDialog dialog={dialog} onClose={() => setDialog(null)} />

      {/* About Farewell Letters Modal */}
      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />

      {/* Subtle Floating Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            role="status"
            aria-live="polite"
            initial={{opacity: 0, y: 14}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: 10}}
            transition={{duration: 0.24, ease: [0.22, 1, 0.36, 1]}}
            className="pointer-events-none absolute bottom-[calc(var(--safe-bottom)+74px)] left-1/2 z-[80] max-w-[90%] -translate-x-1/2 truncate rounded-full bg-[#5A3A1E] px-4.5 py-2.5 text-[13px] font-normal text-[#FFFBF2] shadow-[0_10px_24px_rgba(90,58,30,0.3)]"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
