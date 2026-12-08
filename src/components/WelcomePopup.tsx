import React, {useEffect, useRef} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {Sparkles} from 'lucide-react';

interface WelcomePopupProps {
  visible: boolean;
  onDismiss: () => void;
}

export const WelcomePopup: React.FC<WelcomePopupProps> = ({
  visible,
  onDismiss,
}) => {
  const dismissedRef = useRef(false);

  useEffect(() => {
    if (!visible) return;
    dismissedRef.current = false;
    const timer = window.setTimeout(() => {
      if (!dismissedRef.current) {
        dismissedRef.current = true;
        onDismiss();
      }
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [visible, onDismiss]);

  const handleContinue = () => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    onDismiss();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.section
          key="welcome-popup"
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-title"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.34, ease: [0.22, 1, 0.36, 1]}}
          className="absolute inset-0 z-50 flex items-center justify-center bg-[#FFFBF2]/90 p-6 backdrop-blur-md"
        >
          <motion.div
            initial={{opacity: 0, y: 20, scale: 0.94}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: -12, scale: 0.93}}
            transition={{duration: 0.45, ease: [0.22, 1, 0.36, 1]}}
            className="paper-card relative w-full max-w-[336px] rounded-[22px] px-6 pt-8 pb-6 text-center"
          >
            <div
              className="wax-gold mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full text-[#FFFBF2]"
              aria-hidden="true"
            >
              <Sparkles className="h-5 w-5" strokeWidth={1.8} />
            </div>

            <h1
              id="welcome-title"
              className="font-display text-balance text-[25px] leading-[1.24] font-bold tracking-[0.02em] text-[#5A3A1E]"
            >
              BEST OF LUCK FOR YOUR BOARD EXAMINATIONS ✨
            </h1>

            <p className="font-hand mt-2.5 mb-6 text-[24px] leading-snug text-[#8B5E34]">
              Write a letter. Keep a memory.
            </p>

            <div
              className="mb-5 h-[3px] w-full overflow-hidden rounded-full bg-[#F2DFD2]"
              aria-hidden="true"
            >
              <div className="btn-gold-grad animate-welcome-progress h-full w-full" />
            </div>

            <button
              type="button"
              onClick={handleContinue}
              className="btn-gold-grad inline-flex min-h-[48px] w-full items-center justify-center rounded-full px-6 text-[15px] font-medium tracking-[0.01em] text-white transition-transform duration-200 active:scale-[0.97]"
            >
              Continue
            </button>
          </motion.div>
        </motion.section>
      )}
    </AnimatePresence>
  );
};
