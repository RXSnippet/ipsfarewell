import React, {useState} from 'react';
import {motion} from 'motion/react';
import type {User} from 'firebase/auth';
import {Mail, Loader2} from 'lucide-react';
import {SCHEMA_LIMITS} from '../types';

interface LoginScreenProps {
  authUser: User | null;
  needsProfileSetup: boolean;
  onGoogleSignIn: () => Promise<void>;
  onCompleteProfile: (displayName: string, sectionTag: string) => Promise<void>;
  onSignOut: () => Promise<void>;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  authUser,
  needsProfileSetup,
  onGoogleSignIn,
  onCompleteProfile,
  onSignOut,
}) => {
  const [displayName, setDisplayName] = useState(
    authUser?.displayName?.slice(0, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || '',
  );
  const [sectionTag, setSectionTag] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Keep pre-filled Google display name synced when authUser arrives
  React.useEffect(() => {
    if (authUser?.displayName && !displayName) {
      setDisplayName(
        authUser.displayName.slice(0, SCHEMA_LIMITS.DISPLAY_NAME_MAX),
      );
    }
  }, [authUser, displayName]);

  const handleGoogleClick = async () => {
    setError('');
    setLoading(true);
    try {
      await onGoogleSignIn();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not sign in with Google right now.';
      if (msg.includes('popup-closed-by-user')) {
        setError('Sign-in was cancelled. Tap Continue whenever you are ready.');
      } else if (msg.includes('popup-blocked')) {
        setError('Please allow popups for this page to sign in with Google.');
      } else {
        setError('Unable to sign in right now. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = displayName.trim();
    if (!trimmed) {
      setError('Please write the name you want shown on your envelopes.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await onCompleteProfile(trimmed, sectionTag.trim());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not save your name right now.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.main
      key="login-screen"
      initial={{opacity: 0, y: 16}}
      animate={{opacity: 1, y: 0}}
      exit={{opacity: 0, y: -12}}
      transition={{duration: 0.42, ease: [0.22, 1, 0.36, 1]}}
      aria-label="Sign in"
      className="relative z-10 flex h-full w-full flex-col justify-center overflow-y-auto px-5 pt-[calc(var(--safe-top)+20px)] pb-[calc(var(--safe-bottom)+20px)]"
    >
      <div className="paper-card mx-auto w-full max-w-[360px] rounded-[22px] px-6 pt-7 pb-6">
        <div className="mb-6 text-center">
          <div
            className="wax-gold mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full text-[#FFFBF2]"
            aria-hidden="true"
          >
            <Mail className="h-5 w-5" strokeWidth={1.8} />
          </div>

          <h1 className="font-display text-[29px] leading-tight font-semibold text-[#5A3A1E]">
            {needsProfileSetup ? 'Sign Your Name' : 'Open the Letterbox'}
          </h1>
          <p className="mt-1.5 text-[13px] leading-relaxed font-light text-[#695C52]">
            {needsProfileSetup
              ? 'This name appears in handwriting on the front of every envelope you seal.'
              : 'Sign in with your Google account to read classmate letters, press stamps, and leave a farewell note.'}
          </p>
        </div>

        {!needsProfileSetup ? (
          <div className="flex flex-col gap-3.5">
            {error && (
              <p
                role="alert"
                className="rounded-xl bg-[#FDECEC] px-3.5 py-2.5 text-[13px] leading-snug text-[#BA1A1A]"
              >
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={handleGoogleClick}
              disabled={loading}
              className="btn-gold-grad inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-full px-6 text-[15px] font-medium text-white transition-transform duration-200 active:scale-[0.97] disabled:opacity-65"
            >
              {loading ? (
                <>
                  <Loader2 className="h-[18px] w-[18px] animate-spin" />
                  <span>Opening letterbox…</span>
                </>
              ) : (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    className="h-[18px] w-[18px] shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      fill="#FFFBF2"
                      d="M21.35 11.1h-9.18v2.92h5.27c-.23 1.48-1.69 4.35-5.27 4.35-3.17 0-5.76-2.62-5.76-5.87s2.59-5.87 5.76-5.87c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.78 4.1 14.68 3.2 12.17 3.2 7.21 3.2 3.2 7.21 3.2 12.5s4.01 9.3 8.97 9.3c5.18 0 8.61-3.64 8.61-8.77 0-.59-.06-1.04-.15-1.93z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </>
              )}
            </button>

            <p className="mt-1 text-center text-[12px] font-light text-[#695C52]">
              You’ll stay signed in on return visits. Your email stays private.
            </p>
          </div>
        ) : (
          <form onSubmit={handleProfileSubmit} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="profile-name"
                className="text-[13px] font-medium text-[#5A3A1E]"
              >
                Your handwritten name
              </label>
              <input
                id="profile-name"
                type="text"
                autoComplete="name"
                required
                maxLength={SCHEMA_LIMITS.DISPLAY_NAME_MAX}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="min-h-[48px] w-full rounded-xl border border-[#DFC1A9] bg-[#FFFBF2] px-3.5 text-[16px] text-[#5A3A1E] placeholder:text-[#A4917F] focus:border-[#8B5E34] focus:ring-2 focus:ring-[#B8864B]/25 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="profile-tag"
                className="text-[13px] font-medium text-[#5A3A1E]"
              >
                Section or House{' '}
                <span className="font-light text-[#695C52]">(optional)</span>
              </label>
              <input
                id="profile-tag"
                type="text"
                maxLength={SCHEMA_LIMITS.SECTION_TAG_MAX}
                value={sectionTag}
                onChange={(e) => setSectionTag(e.target.value)}
                placeholder="e.g. 10-B · Tagore"
                className="min-h-[48px] w-full rounded-xl border border-[#DFC1A9] bg-[#FFFBF2] px-3.5 text-[16px] text-[#5A3A1E] placeholder:text-[#A4917F] focus:border-[#8B5E34] focus:ring-2 focus:ring-[#B8864B]/25 focus:outline-none"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-[#FDECEC] px-3.5 py-2.5 text-[13px] leading-snug text-[#BA1A1A]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-gold-grad mt-1 inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full px-6 text-[15px] font-medium text-white transition-transform duration-200 active:scale-[0.97] disabled:opacity-65"
            >
              {loading ? (
                <>
                  <Loader2 className="h-[18px] w-[18px] animate-spin" />
                  <span>Entering wall…</span>
                </>
              ) : (
                <span>Continue to Notes Wall</span>
              )}
            </button>

            <button
              type="button"
              onClick={onSignOut}
              disabled={loading}
              className="min-h-[44px] w-full text-center text-[13px] font-normal text-[#8B5E34] active:opacity-70"
            >
              Use a different Google account
            </button>
          </form>
        )}
      </div>
    </motion.main>
  );
};
