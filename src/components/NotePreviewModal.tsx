import React from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {X} from 'lucide-react';
import type {FarewellNote} from '../types';

interface NotePreviewModalProps {
  note: FarewellNote | null;
  onClose: () => void;
  onExpand: (note: FarewellNote) => void;
}

export const NotePreviewModal: React.FC<NotePreviewModalProps> = ({
  note,
  onClose,
  onExpand,
}) => {
  const typeLabel = note?.type === 'farewell' ? 'Farewell' : 'Thank You';

  return (
    <AnimatePresence>
      {note && (
        <motion.div
          key="preview-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-author"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.28, ease: [0.22, 1, 0.36, 1]}}
          className="absolute inset-0 z-40 flex items-center justify-center p-5"
        >
          {/* Backdrop */}
          <div
            onClick={onClose}
            className="absolute inset-0 bg-[#422812]/42 backdrop-blur-[3px]"
          />

          <div className="relative z-10 flex w-full max-w-[356px] flex-col items-center">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="mb-3 inline-flex h-12 w-12 items-center justify-center self-end rounded-full border border-[#DFC1A9] bg-white/95 text-[#5A3A1E] shadow-md transition-transform duration-150 active:scale-90"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Animated Opened Envelope + Rising Letter Preview */}
            <div className="relative w-full pt-[118px] [perspective:900px]">
              {/* Back Interior of Opened Envelope */}
              <div
                className="absolute right-0 bottom-0 left-0 h-[176px] rounded-[10px] border border-[#D4B499] bg-[#EAD6BE]"
                style={{boxShadow: 'var(--shadow-lift)'}}
              />

              {/* Unfolded Open Top V-Flap pointing upward */}
              <motion.div
                initial={{rotateX: 90, opacity: 0}}
                animate={{rotateX: 0, opacity: 1}}
                exit={{rotateX: 70, opacity: 0}}
                transition={{duration: 0.45, ease: [0.22, 1, 0.36, 1]}}
                className="pointer-events-none absolute right-0 bottom-[174px] left-0 h-[90px] origin-bottom"
              >
                <svg
                  viewBox="0 0 356 90"
                  preserveAspectRatio="none"
                  className="h-full w-full"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="openFlapGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F4E3CE" />
                      <stop offset="100%" stopColor="#E4CBAF" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M2,90 L168,8 Q178,3 188,8 L354,90 Z"
                    fill="url(#openFlapGrad)"
                    stroke="#D4B499"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                </svg>
              </motion.div>

              {/* Sliding Letter Sheet Preview (Tap anywhere on the note to maximize) */}
              <motion.article
                initial={{y: 78, scale: 0.94, opacity: 0}}
                animate={{y: 0, scale: 1, opacity: 1}}
                exit={{y: 54, scale: 0.94, opacity: 0}}
                transition={{
                  duration: 0.48,
                  delay: 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onClick={() => onExpand(note)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onExpand(note);
                  }
                }}
                aria-label={`Tap to open full letter from ${note.authorName}`}
                className="lined-paper-soft relative z-10 mx-4 mb-[78px] cursor-pointer rounded-[12px] border border-[#DFC1A9] px-5 pt-4.5 pb-6 shadow-[0_12px_30px_-10px_rgba(90,58,30,0.2)] transition-transform duration-150 active:scale-[0.985]"
              >
                <div className="mb-2 flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-medium tracking-[0.02em] text-[#8B5E34]">
                    {typeLabel}
                    {note.authorTag ? ` · ${note.authorTag}` : ''}
                  </span>
                  <span className="shrink-0 font-medium text-[#B8864B]">
                    Tap note to open ↗
                  </span>
                </div>

                <h3
                  id="preview-author"
                  className="font-hand text-[28px] leading-[1.1] font-semibold text-[#5A3A1E]"
                >
                  {note.authorName}
                </h3>

                <p className="font-hand mt-2.5 line-clamp-4 text-[22px] leading-[1.36] text-[#5A3A1E]">
                  {note.text}
                </p>
              </motion.article>

              {/* Realistic Folded Envelope Front Pocket (Left/Right/Bottom Folds) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 h-[132px] overflow-hidden rounded-b-[10px]"
              >
                <svg
                  viewBox="0 0 356 132"
                  preserveAspectRatio="none"
                  className="h-full w-full"
                >
                  {/* Left gusset fold */}
                  <polygon points="0,0 178,76 0,132" fill="#FAF0E2" />
                  {/* Right gusset fold */}
                  <polygon points="356,0 178,76 356,132" fill="#F4E6D3" />
                  {/* Overlapping bottom trapezoid fold */}
                  <polygon
                    points="0,132 138,54 218,54 356,132"
                    fill="#FFFDF9"
                  />
                  {/* Paper fold crease lines */}
                  <path
                    d="M0,132 L138,54 L218,54 L356,132"
                    fill="none"
                    stroke="#D8B99D"
                    strokeWidth="1.2"
                  />
                  <line
                    x1="0"
                    y1="0"
                    x2="138"
                    y2="54"
                    stroke="#DFC3A9"
                    strokeWidth="1.1"
                  />
                  <line
                    x1="356"
                    y1="0"
                    x2="218"
                    y2="54"
                    stroke="#DFC3A9"
                    strokeWidth="1.1"
                  />
                </svg>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
