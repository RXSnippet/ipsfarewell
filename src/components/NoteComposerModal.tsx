import React, {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowLeft, Heart} from 'lucide-react';
import {
  SCHEMA_LIMITS,
  type FarewellNote,
  type NoteType,
  type UserProfile,
  type WaxColor,
} from '../types';
import {containsProfanity} from '../utils/profanity';

interface NoteComposerModalProps {
  open: boolean;
  noteType: NoteType;
  existingNote: FarewellNote | null;
  profile: UserProfile;
  onClose: () => void;
  onSave: (payload: {
    type: NoteType;
    text: string;
    waxColor: WaxColor;
    isEdit: boolean;
  }) => Promise<void>;
}

const WAX_OPTIONS: {id: WaxColor; label: string; cls: string}[] = [
  {id: 'gold', label: 'Honey Gold', cls: 'wax-gold'},
  {id: 'bronze', label: 'Antique Bronze', cls: 'wax-bronze'},
  {id: 'rose', label: 'Warm Rose', cls: 'wax-rose'},
];

type SealPhase = 'idle' | 'folding' | 'appear' | 'flap' | 'stamp' | 'float';

export const NoteComposerModal: React.FC<NoteComposerModalProps> = ({
  open,
  noteType,
  existingNote,
  profile,
  onClose,
  onSave,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState('');
  const [waxColor, setWaxColor] = useState<WaxColor>('gold');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sealPhase, setSealPhase] = useState<SealPhase>('idle');

  useEffect(() => {
    if (!open) return;
    setText(existingNote ? existingNote.text : '');
    setWaxColor(existingNote ? existingNote.waxColor : 'gold');
    setError('');
    setSubmitting(false);
    setSealPhase('idle');
    const focusTimer = window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 220);
    return () => window.clearTimeout(focusTimer);
  }, [open, existingNote, noteType]);

  const isThankYou = noteType === 'thankyou';
  const charCount = text.length;
  const nearLimit = charCount >= SCHEMA_LIMITS.NOTE_TEXT_MAX - 40;

  const sleep = (ms: number) =>
    new Promise((resolve) => window.setTimeout(resolve, ms));

  const handleSubmit = async () => {
    const trimmed = text.trim();
    setError('');

    if (Array.from(trimmed).length < SCHEMA_LIMITS.NOTE_TEXT_MIN) {
      setError(
        `Write a few warm words (at least ${SCHEMA_LIMITS.NOTE_TEXT_MIN} characters) before sealing.`,
      );
      return;
    }

    if (containsProfanity(trimmed)) {
      setError('Please keep your farewell letter kind and respectful.');
      return;
    }

    setSubmitting(true);
    try {
      await onSave({
        type: noteType,
        text: trimmed,
        waxColor,
        isEdit: Boolean(existingNote),
      });

      // Multi-stage fold -> envelope flap close -> wax stamp -> float up
      setSealPhase('folding');
      await sleep(240);
      setSealPhase('appear');
      await sleep(320);
      setSealPhase('flap');
      await sleep(420);
      setSealPhase('stamp');
      await sleep(500);
      setSealPhase('float');
      await sleep(620);

      setSealPhase('idle');
      setSubmitting(false);
      onClose();
    } catch (err) {
      setSealPhase('idle');
      setSubmitting(false);
      const raw = err instanceof Error ? err.message : '';
      if (raw.startsWith('{') && raw.includes('"error"')) {
        setError('Could not save your letter right now. Please try again.');
      } else {
        setError(
          raw || 'Could not seal your letter right now. Please try again.',
        );
      }
    }
  };

  const selectedWaxClass =
    WAX_OPTIONS.find((w) => w.id === waxColor)?.cls || 'wax-gold';

  const sealCaption =
    sealPhase === 'appear'
      ? 'Folding your letter…'
      : sealPhase === 'flap'
        ? 'Closing the envelope…'
        : sealPhase === 'stamp'
          ? 'Pressing the wax seal…'
          : 'Sending to the Notes Wall ✨';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="composer-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="composer-title"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.26}}
          className="paper-surface absolute inset-0 z-[55] flex h-[100dvh] flex-col"
        >
          {/* Header */}
          <header className="flex items-center justify-between border-b border-[#DFC1A9]/45 px-3 pt-[calc(var(--safe-top)+10px)] pb-2.5">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              aria-label="Back to wall"
              className="inline-flex h-12 w-12 items-center justify-center rounded-full text-[#8B5E34] active:scale-92 disabled:opacity-50"
            >
              <ArrowLeft className="h-[22px] w-[22px]" strokeWidth={1.8} />
            </button>

            <div className="text-center">
              <h2
                id="composer-title"
                className="font-display text-[23px] leading-tight font-bold text-[#5A3A1E]"
              >
                {existingNote
                  ? `Edit ${isThankYou ? 'Thank You' : 'Farewell'} Note`
                  : isThankYou
                    ? 'Thank You Note'
                    : 'Farewell Note'}
              </h2>
              <p className="text-[11px] font-medium text-[#8B5E34]">
                {isThankYou ? 'Class 10 · Gratitude' : 'Class 11 · Farewell'}
              </p>
            </div>

            <span className="w-12" aria-hidden="true" />
          </header>

          {/* Paper Writing Pad */}
          <div className="no-scrollbar flex-1 overflow-y-auto px-4 py-4">
            <div
              className={`rounded-[18px] border border-[#DFC1A9] bg-white px-4 pt-4 pb-3 shadow-[0_12px_30px_-12px_rgba(90,58,30,0.16)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                sealPhase !== 'idle' ? 'translate-y-5 scale-75 opacity-0' : ''
              }`}
            >
              <label htmlFor="composer-textarea" className="sr-only">
                Write your letter
              </label>
              <textarea
                ref={textareaRef}
                id="composer-textarea"
                rows={9}
                maxLength={SCHEMA_LIMITS.NOTE_TEXT_MAX}
                value={text}
                onChange={(e) => setText(e.target.value)}
                disabled={submitting}
                placeholder={
                  isThankYou
                    ? 'Thank your teachers, friends and school…'
                    : 'Say goodbye and wish the seniors luck…'
                }
                className="lined-textarea font-hand min-h-[288px] w-full resize-none border-none px-0.5 text-[23px] text-[#5A3A1E] placeholder:text-[#B09D8B] focus:outline-none"
              />

              <div className="mt-2 flex items-center justify-between border-t border-dashed border-[#DFC1A9]/65 pt-2.5">
                <span className="font-hand truncate text-[20px] text-[#8B5E34]">
                  — {profile.displayName}
                  {profile.sectionTag ? `, ${profile.sectionTag}` : ''}
                </span>
                <span
                  aria-live="polite"
                  className={`shrink-0 text-[12px] tabular-nums ${
                    nearLimit
                      ? 'font-medium text-[#BA1A1A]'
                      : 'text-[#695C52]'
                  }`}
                >
                  {charCount} / {SCHEMA_LIMITS.NOTE_TEXT_MAX}
                </span>
              </div>
            </div>

            {/* Subtle Wax Seal Variant Selector */}
            <div className="mt-4 flex items-center justify-between px-1">
              <span className="text-[12px] font-medium text-[#695C52]">
                Wax seal tone
              </span>
              <div
                role="radiogroup"
                aria-label="Wax seal color"
                className="flex items-center gap-2.5"
              >
                {WAX_OPTIONS.map((opt) => {
                  const selected = waxColor === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={opt.label}
                      disabled={submitting}
                      onClick={() => setWaxColor(opt.id)}
                      className={`flex h-11 w-11 items-center justify-center rounded-full transition-transform duration-150 active:scale-92 ${
                        selected
                          ? 'ring-2 ring-[#8B5E34] ring-offset-2 ring-offset-[#FFFBF2]'
                          : ''
                      }`}
                    >
                      <span
                        className={`block h-7 w-7 rounded-full ${opt.cls}`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="mt-3 rounded-xl bg-[#FDECEC] px-3.5 py-2.5 text-[13px] leading-snug text-[#BA1A1A]"
              >
                {error}
              </p>
            )}
          </div>

          {/* Seal & Send Footer */}
          <footer className="border-t border-[#DFC1A9]/45 bg-[#FFFBF2]/95 px-4 pt-3 pb-[calc(var(--safe-bottom)+16px)]">
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="btn-gold-grad inline-flex min-h-[50px] w-full items-center justify-center rounded-full px-6 text-[15px] font-medium text-white transition-transform duration-200 active:scale-[0.97] disabled:opacity-60"
            >
              {existingNote ? 'Update & Reseal' : 'Seal & Send'}
            </button>
          </footer>

          {/* Fold -> Wax Seal -> Float Up Animation Stage */}
          {sealPhase !== 'idle' && sealPhase !== 'folding' && (
            <div
              aria-hidden="true"
              className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-6 bg-[#FFFBF2]/96 backdrop-blur-sm"
            >
              <div
                className={`relative h-[140px] w-[212px] [perspective:800px] will-change-transform transition-all duration-[640ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  sealPhase === 'float'
                    ? '-translate-y-[220px] scale-55 -rotate-4 opacity-0'
                    : 'translate-y-0 scale-100 opacity-100'
                }`}
              >
                {/* Envelope body with crisp folded paper creases */}
                <div
                  className="absolute inset-0 overflow-hidden rounded-[10px] border border-[#D4B499]"
                  style={{
                    background:
                      'linear-gradient(170deg, #FBF3E7 0%, #F1E2CE 100%)',
                    boxShadow: 'var(--shadow-lift)',
                  }}
                >
                  <svg
                    viewBox="0 0 212 140"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    aria-hidden="true"
                  >
                    <polygon points="0,0 106,72 0,140" fill="#FAF0E2" />
                    <polygon points="212,0 106,72 212,140" fill="#F5E7D5" />
                    <polygon
                      points="0,140 84,68 128,68 212,140"
                      fill="#FFFDF9"
                    />
                    <path
                      d="M0,140 L84,68 L128,68 L212,140"
                      fill="none"
                      stroke="#D8B99D"
                      strokeWidth="1.2"
                    />
                  </svg>
                </div>
                {/* Envelope top V-flap */}
                <div
                  className="pointer-events-none absolute top-0 right-0 left-0 h-[86px] origin-top transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    filter: 'drop-shadow(0 4px 5px rgba(90, 58, 30, 0.14))',
                    transform:
                      sealPhase === 'flap' ||
                      sealPhase === 'stamp' ||
                      sealPhase === 'float'
                        ? 'rotateX(0deg)'
                        : 'rotateX(175deg)',
                  }}
                >
                  <svg
                    viewBox="0 0 212 86"
                    className="h-full w-full"
                    aria-hidden="true"
                  >
                    <path
                      d="M1,1 L211,1 L113,77 Q106,83 99,77 Z"
                      fill="#FCF5EA"
                      stroke="#D4B499"
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                {/* Wax seal drop */}
                <div
                  className={`absolute top-[76px] left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[#FFFBF2] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${selectedWaxClass} ${
                    sealPhase === 'stamp' || sealPhase === 'float'
                      ? 'scale-100 opacity-100'
                      : 'scale-[2.1] opacity-0'
                  }`}
                >
                  <Heart className="h-[18px] w-[18px] fill-current" />
                </div>
              </div>

              <p className="font-display text-[22px] font-semibold text-[#8B5E34]">
                {sealCaption}
              </p>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
