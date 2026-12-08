import React from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Heart, X} from 'lucide-react';

interface AboutModalProps {
  open: boolean;
  onClose: () => void;
}

const INSTAGRAM_URL =
  'https://www.instagram.com/rupamorigins?dmpr=ZDNlZDc0MzIxNw==';

export const AboutModal: React.FC<AboutModalProps> = ({open, onClose}) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="about-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-modal-title"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.24, ease: [0.22, 1, 0.36, 1]}}
          className="absolute inset-0 z-[70] flex items-center justify-center p-5"
        >
          <div
            onClick={onClose}
            className="absolute inset-0 bg-[#422812]/44 backdrop-blur-[3px]"
          />

          <motion.div
            initial={{opacity: 0, y: 16, scale: 0.95}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 10, scale: 0.96}}
            transition={{duration: 0.3, ease: [0.22, 1, 0.36, 1]}}
            className="paper-card relative z-10 w-full max-w-[344px] rounded-[22px] px-6 pt-6 pb-5 text-center"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close About"
              className="absolute top-3.5 right-3.5 inline-flex h-11 w-11 items-center justify-center rounded-full text-[#695C52] transition-transform duration-150 active:scale-90"
            >
              <X className="h-5 w-5" />
            </button>

            <div
              className="wax-gold mx-auto mb-3.5 flex h-11 w-11 items-center justify-center rounded-full text-[#FFFBF2]"
              aria-hidden="true"
            >
              <Heart className="h-[18px] w-[18px] fill-current" />
            </div>

            <h2
              id="about-modal-title"
              className="font-display text-[26px] leading-tight font-bold text-[#5A3A1E]"
            >
              About Farewell Letters
            </h2>

            <p className="font-hand mt-1 text-[21px] text-[#8B5E34]">
              Write a letter. Keep a memory.
            </p>

            <p className="mt-3 text-[13px] leading-relaxed font-light text-[#695C52]">
              Farewell Letters is a quiet digital letterbox crafted for Class 10
              and Class 11 students to exchange handwritten thank-you notes,
              farewell wishes, and board-exam blessings. Seal your words in a
              keepsake envelope, press stamps onto your favourite letters, and
              save cherished notes to look back on years from now.
            </p>

            <div className="mt-5 border-t border-dashed border-[#DFC1A9]/80 pt-4">
              <p className="text-[12px] font-medium tracking-[0.02em] text-[#5A3A1E]">
                Made by Rupam
              </p>

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit Rupam on Instagram (@rupamorigins)"
                className="mt-3 inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-full border border-[#DFC1A9] bg-[#FFFBF2] px-5 text-[14px] font-medium text-[#8B5E34] shadow-xs transition-transform duration-150 active:scale-[0.97]"
              >
                {/* Crisp Instagram Logo SVG */}
                <svg
                  viewBox="0 0 24 24"
                  width="19"
                  height="19"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                  <circle cx="12" cy="12" r="4.2" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
                <span>@rupamorigins</span>
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
