import React from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Feather, Sparkles} from 'lucide-react';
import type {FarewellNote, NoteType} from '../types';

interface WriteChooserSheetProps {
  open: boolean;
  existingThankYou: FarewellNote | null;
  existingFarewell: FarewellNote | null;
  onClose: () => void;
  onSelectType: (type: NoteType, existing: FarewellNote | null) => void;
}

export const WriteChooserSheet: React.FC<WriteChooserSheetProps> = ({
  open,
  existingThankYou,
  existingFarewell,
  onClose,
  onSelectType,
}) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="write-chooser"
          role="dialog"
          aria-modal="true"
          aria-labelledby="write-sheet-title"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.25}}
          className="absolute inset-0 z-40 flex items-end"
        >
          <div
            onClick={onClose}
            className="absolute inset-0 bg-[#422812]/42 backdrop-blur-[3px]"
          />

          <motion.div
            initial={{y: '100%'}}
            animate={{y: 0}}
            exit={{y: '100%'}}
            transition={{duration: 0.36, ease: [0.22, 1, 0.36, 1]}}
            className="paper-card relative z-10 w-full rounded-t-[26px] rounded-b-none px-5 pt-2.5 pb-[calc(var(--safe-bottom)+20px)]"
          >
            <div className="mb-3 flex justify-center" aria-hidden="true">
              <span className="h-1 w-10 rounded-full bg-[#DFC1A9]" />
            </div>

            <h2
              id="write-sheet-title"
              className="font-display text-center text-[26px] font-bold text-[#5A3A1E]"
            >
              Who are you writing as?
            </h2>
            <p className="mt-1 mb-5 text-center text-[13px] font-light text-[#695C52]">
              You can seal one Thank You note and one Farewell note.
            </p>

            <div className="mb-3 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => onSelectType('thankyou', existingThankYou)}
                className="flex min-h-[78px] w-full items-center gap-3.5 rounded-2xl border border-[#DFC1A9] bg-[#FFFBF2] px-4 py-3.5 text-left transition-transform duration-150 active:scale-[0.98]"
              >
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFEEE2] text-[#8B5E34]"
                >
                  <Feather className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <span className="flex flex-col gap-0.5">
                  <strong className="text-[15px] font-semibold text-[#5A3A1E]">
                    I’m in Class 10
                  </strong>
                  <span className="text-[12px] font-light text-[#695C52]">
                    Write a Thank You Note to teachers, friends &amp; school
                  </span>
                  {existingThankYou && (
                    <span className="mt-0.5 text-[11px] font-medium text-[#8B5E34]">
                      Already sealed · Tap to edit your note
                    </span>
                  )}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSelectType('farewell', existingFarewell)}
                className="flex min-h-[78px] w-full items-center gap-3.5 rounded-2xl border border-[#DFC1A9] bg-[#FFFBF2] px-4 py-3.5 text-left transition-transform duration-150 active:scale-[0.98]"
              >
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F2DFD2] text-[#8B5E34]"
                >
                  <Sparkles className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <span className="flex flex-col gap-0.5">
                  <strong className="text-[15px] font-semibold text-[#5A3A1E]">
                    I’m in Class 11
                  </strong>
                  <span className="text-[12px] font-light text-[#695C52]">
                    Write a Farewell Note wishing the Class 10 seniors luck
                  </span>
                  {existingFarewell && (
                    <span className="mt-0.5 text-[11px] font-medium text-[#8B5E34]">
                      Already sealed · Tap to edit your note
                    </span>
                  )}
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] w-full rounded-full text-[14px] font-medium text-[#8B5E34] active:opacity-70"
            >
              Cancel
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
