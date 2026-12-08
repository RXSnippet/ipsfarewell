import React, {useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  Download,
  Flag,
  Pencil,
  Stamp,
  Trash2,
  X,
} from 'lucide-react';
import type {FarewellNote, WaxColor} from '../types';
import {downloadKeepsakeImage} from '../utils/keepsakeExport';

interface NoteReaderModalProps {
  note: FarewellNote | null;
  currentUid: string;
  isStamped: boolean;
  stamping: boolean;
  onClose: () => void;
  onToggleStamp: (note: FarewellNote) => Promise<boolean>;
  onEdit: (note: FarewellNote) => void;
  onDelete: (note: FarewellNote) => void;
  onReport: (note: FarewellNote) => void;
  onSavedKeepsake: () => void;
}

const SPARKLES = Array.from({length: 12}, (_, i) => {
  const angle = (Math.PI * 2 * i) / 12;
  const dist = 36 + (i % 3) * 18;
  return {
    id: i,
    sx: `${Math.cos(angle) * dist}px`,
    sy: `${Math.sin(angle) * dist - 10}px`,
  };
});

const WAX_CLASS: Record<WaxColor, string> = {
  gold: 'wax-gold',
  bronze: 'wax-bronze',
  rose: 'wax-rose',
};

export const NoteReaderModal: React.FC<NoteReaderModalProps> = ({
  note,
  currentUid,
  isStamped,
  stamping,
  onClose,
  onToggleStamp,
  onEdit,
  onDelete,
  onReport,
  onSavedKeepsake,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const startYRef = useRef(0);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [stampAnimKey, setStampAnimKey] = useState(0);
  const [showSparkles, setShowSparkles] = useState(false);
  const [savingImage, setSavingImage] = useState(false);

  const isMine = note ? note.authorId === currentUid : false;
  const typeLabel =
    note?.type === 'farewell'
      ? 'Class 11 · Farewell Note'
      : 'Class 10 · Thank You Note';

  const handleTouchStart = (e: React.TouchEvent) => {
    if ((scrollRef.current?.scrollTop ?? 0) > 2) return;
    startYRef.current = e.touches[0].clientY;
    setDragY(0);
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const dy = e.touches[0].clientY - startYRef.current;
    if (dy > 0) {
      setDragY(Math.min(dy, 260));
    }
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (dragY > 105) {
      setDragY(0);
      onClose();
    } else {
      setDragY(0);
    }
  };

  const handleStampPress = async () => {
    if (!note || isMine || stamping) return;
    const stampedNow = await onToggleStamp(note);
    if (stampedNow) {
      setStampAnimKey((k) => k + 1);
      setShowSparkles(true);
      window.setTimeout(() => setShowSparkles(false), 680);
    }
  };

  const handleSaveKeepsake = async () => {
    if (!note || savingImage) return;
    setSavingImage(true);
    try {
      await downloadKeepsakeImage(note);
      onSavedKeepsake();
    } finally {
      setSavingImage(false);
    }
  };

  return (
    <AnimatePresence>
      {note && (
        <motion.div
          key="reader-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reader-author"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.26, ease: [0.22, 1, 0.36, 1]}}
          className="absolute inset-0 z-50 flex items-end bg-[#422812]/38"
        >
          <motion.div
            initial={{y: 42, scale: 0.96, opacity: 0}}
            animate={{y: dragY, scale: 1, opacity: 1}}
            exit={{y: 48, scale: 0.96, opacity: 0}}
            transition={
              isDragging
                ? {duration: 0}
                : {duration: 0.38, ease: [0.22, 1, 0.36, 1]}
            }
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="lined-paper-soft relative flex h-[100dvh] w-full flex-col will-change-transform"
          >
            {/* Swipe-down affordance bar */}
            <div
              className="flex justify-center pt-[calc(var(--safe-top)+8px)] pb-1"
              aria-hidden="true"
            >
              <span className="h-1 w-10 rounded-full bg-[#DFC1A9]" />
            </div>

            {/* Header */}
            <header className="flex items-center justify-between gap-2 px-4 pt-1 pb-2.5">
              <div className="min-w-0">
                <p className="truncate text-[12px] font-medium text-[#8B5E34]">
                  {typeLabel}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSaveKeepsake}
                  disabled={savingImage}
                  aria-label="Save letter as keepsake image"
                  title="Save keepsake image"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#F9EFE8] text-[#8B5E34] transition-transform duration-150 active:scale-92"
                >
                  <Download className="h-[18px] w-[18px]" strokeWidth={1.8} />
                </button>

                {isMine && (
                  <>
                    <button
                      type="button"
                      onClick={() => onEdit(note)}
                      aria-label="Edit your letter"
                      title="Edit letter"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#F9EFE8] text-[#8B5E34] transition-transform duration-150 active:scale-92"
                    >
                      <Pencil className="h-[18px] w-[18px]" strokeWidth={1.8} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(note)}
                      aria-label="Delete your letter"
                      title="Delete letter"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#FDECEC] text-[#BA1A1A] transition-transform duration-150 active:scale-92"
                    >
                      <Trash2 className="h-[18px] w-[18px]" strokeWidth={1.8} />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close letter"
                  className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#DFC1A9] bg-white/95 text-[#5A3A1E] shadow-sm transition-transform duration-150 active:scale-90"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </header>

            {/* Scrollable Full Handwritten Letter */}
            <div
              ref={scrollRef}
              className="no-scrollbar flex-1 overflow-y-auto px-6 pt-3 pb-8"
            >
              <p className="mb-3 text-[12px] tracking-[0.03em] text-[#695C52]">
                {new Date(note.createdAt).toLocaleDateString(undefined, {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>

              <p className="font-hand mb-8 text-[26px] leading-[36px] font-normal break-words whitespace-pre-wrap text-[#5A3A1E]">
                {note.text}
              </p>

              <div className="flex items-end justify-between gap-4 border-t border-dashed border-[#B8864B]/40 pt-4">
                <div
                  aria-hidden="true"
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[16px] text-[#FFFBF2] ${WAX_CLASS[note.waxColor]}`}
                >
                  ✦
                </div>

                <div className="min-w-0 text-right">
                  <span className="block text-[12px] italic text-[#695C52]">
                    With warmth,
                  </span>
                  <h3
                    id="reader-author"
                    className="font-hand mt-0.5 text-[32px] leading-tight font-semibold break-words text-[#8B5E34]"
                  >
                    {note.authorName}
                  </h3>
                  {note.authorTag && (
                    <p className="mt-0.5 text-[12px] font-normal text-[#695C52]">
                      {note.authorTag}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Footer: Give Stamp + Sparkle Burst + Keepsake/Report */}
            <footer className="flex flex-col items-center gap-2 border-t border-[#DFC1A9]/55 bg-[#FFFBF2]/95 px-5 pt-3 pb-[calc(var(--safe-bottom)+14px)] backdrop-blur-sm">
              <div className="relative flex w-full justify-center">
                <button
                  key={stampAnimKey}
                  type="button"
                  disabled={isMine || stamping}
                  onClick={handleStampPress}
                  aria-label={
                    isMine
                      ? 'Your own letter'
                      : isStamped
                        ? 'Remove postage stamp'
                        : 'Give Stamp'
                  }
                  className={`inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl px-5 text-[15px] font-semibold shadow-sm transition-transform duration-200 active:scale-[0.97] disabled:opacity-60 ${
                    stampAnimKey > 0 ? 'animate-stamp-bounce' : ''
                  } ${
                    isStamped
                      ? 'btn-gold-grad border-2 border-transparent text-white'
                      : 'border-2 border-dashed border-[#B8864B] bg-white text-[#8B5E34]'
                  }`}
                >
                  <Stamp className="h-5 w-5 shrink-0" strokeWidth={1.8} />
                  <span className="whitespace-nowrap">
                    {isMine
                      ? 'Your own letter'
                      : isStamped
                        ? 'Stamped ✦ (Tap to remove)'
                        : 'Give Stamp'}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[14px] tabular-nums ${
                      isStamped ? 'bg-white/25 text-white' : 'bg-[#8B5E34]/12 text-[#8B5E34]'
                    }`}
                  >
                    {note.stampCount}
                  </span>
                </button>

                {/* Golden Sparkle Burst */}
                {showSparkles && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-visible"
                  >
                    {SPARKLES.map((sp) => (
                      <span
                        key={sp.id}
                        className="sparkle-particle"
                        style={
                          {
                            '--sx': sp.sx,
                            '--sy': sp.sy,
                          } as React.CSSProperties
                        }
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="flex w-full items-center justify-between px-1">
                <button
                  type="button"
                  onClick={handleSaveKeepsake}
                  disabled={savingImage}
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-[12px] font-medium text-[#8B5E34] active:opacity-70"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{savingImage ? 'Preparing image…' : 'Save keepsake image'}</span>
                </button>

                {!isMine && (
                  <button
                    type="button"
                    onClick={() => onReport(note)}
                    className="inline-flex min-h-[40px] items-center gap-1 text-[12px] text-[#695C52] underline underline-offset-2 active:opacity-70"
                  >
                    <Flag className="h-3.5 w-3.5" />
                    <span>Report note</span>
                  </button>
                )}
              </div>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
