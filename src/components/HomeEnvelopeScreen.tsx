import React, {useState} from 'react';
import {motion} from 'motion/react';
import {Heart} from 'lucide-react';

interface HomeEnvelopeScreenProps {
  onOpened: () => void;
  onOpenAbout: () => void;
}

export const HomeEnvelopeScreen: React.FC<HomeEnvelopeScreenProps> = ({
  onOpened,
  onOpenAbout,
}) => {
  const [opening, setOpening] = useState(false);

  const handleTap = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(() => {
      onOpened();
    }, 680);
  };

  return (
    <motion.main
      key="home-screen"
      initial={{opacity: 0, y: 14}}
      animate={{opacity: 1, y: 0}}
      exit={{opacity: 0, y: -12}}
      transition={{duration: 0.44, ease: [0.22, 1, 0.36, 1]}}
      aria-label="Welcome Envelope"
      className="relative z-10 flex h-full w-full flex-col items-center justify-between px-6 pt-[calc(var(--safe-top)+36px)] pb-[calc(var(--safe-bottom)+30px)] text-center"
    >
      <header>
        <p className="text-[11px] font-medium tracking-[0.2em] text-[#B8864B] uppercase">
          Class 10 Keepsake
        </p>
        <h2 className="font-display mt-1.5 text-[38px] leading-[1.08] font-semibold text-[#5A3A1E]">
          Farewell Letters
        </h2>
      </header>

      <div className="relative flex flex-col items-center justify-center gap-7">
        {/* Soft golden candlelight glow behind envelope */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute h-[280px] w-[280px] rounded-full transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            opening ? 'scale-[1.42] opacity-100' : 'scale-[0.86] opacity-30'
          }`}
          style={{
            background:
              'radial-gradient(circle, rgba(212, 165, 98, 0.6) 0%, rgba(184, 134, 75, 0) 70%)',
          }}
        />

        {/* Single Large Sealed Paper Envelope (completely sealed, zero note revealed) */}
        <button
          type="button"
          onClick={handleTap}
          aria-label="Tap to open envelope"
          className={`relative h-[176px] w-[268px] cursor-pointer border-none bg-transparent p-0 [perspective:950px] ${
            opening
              ? 'scale-[1.04] -translate-y-1.5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'
              : 'animate-hero-float'
          }`}
        >
          {/* Envelope Exterior Body & 4-Fold Paper Gussets (Back + Left/Right/Bottom Folds) */}
          <span
            className="absolute inset-0 overflow-hidden rounded-[10px] border border-[#D4B499]"
            style={{
              background: 'linear-gradient(180deg, #FBF3E7 0%, #F1E2CE 100%)',
              boxShadow: 'var(--shadow-lift)',
            }}
          >
            {/* Warm golden interior glow visible only once flap lifts */}
            <span
              className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                opening ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                background:
                  'radial-gradient(ellipse at 50% 18%, rgba(255, 240, 204, 0.95) 0%, rgba(241, 220, 189, 0.35) 60%, transparent 100%)',
              }}
            />

            {/* Crisp Folded Envelope Paper Geometry */}
            <svg
              viewBox="0 0 268 176"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              {/* Left side folded triangle */}
              <polygon
                points="0,0 134,92 0,176"
                fill="#FAF0E2"
              />
              {/* Right side folded triangle */}
              <polygon
                points="268,0 134,92 268,176"
                fill="#F5E7D5"
              />
              {/* Bottom overlapping trapezoid fold */}
              <polygon
                points="0,176 106,86 162,86 268,176"
                fill="#FFFDF9"
              />
              {/* Subtle crease lines for authentic paper folds */}
              <path
                d="M0,176 L106,86 L162,86 L268,176"
                fill="none"
                stroke="#D8B99D"
                strokeWidth="1.2"
              />
              <line
                x1="0"
                y1="0"
                x2="106"
                y2="86"
                stroke="#DFC3A9"
                strokeWidth="1"
              />
              <line
                x1="268"
                y1="0"
                x2="162"
                y2="86"
                stroke="#DFC3A9"
                strokeWidth="1"
              />
            </svg>
          </span>

          {/* 3D Animated Top V-Flap */}
          <span
            className="pointer-events-none absolute top-0 right-0 left-0 h-[106px] origin-top transition-transform duration-[560ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform: opening ? 'rotateX(175deg)' : 'rotateX(0deg)',
              filter: 'drop-shadow(0 5px 6px rgba(90, 58, 30, 0.14))',
            }}
          >
            <svg
              viewBox="0 0 268 106"
              className="h-full w-full"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="heroFlapGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFFDF9" />
                  <stop offset="100%" stopColor="#F3E2CE" />
                </linearGradient>
              </defs>
              <path
                d="M1,1 L267,1 L143,96 Q134,103 125,96 Z"
                fill="url(#heroFlapGrad)"
                stroke="#D4B499"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </svg>
          </span>

          {/* Embossed Gold Wax Seal seated cleanly on the V-flap tip */}
          <span
            aria-hidden="true"
            className={`wax-gold absolute top-[96px] left-1/2 flex h-[48px] w-[48px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[#FFFBF2] transition-all duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              opening ? 'scale-[1.3] opacity-0' : 'scale-100 opacity-100'
            }`}
          >
            <Heart className="h-[19px] w-[19px] fill-current" />
          </span>
        </button>

        <p className="animate-hint-pulse text-[14px] font-normal tracking-[0.04em] text-[#8B5E34]">
          Tap to open
        </p>
      </div>

      <footer className="flex flex-col items-center gap-1">
        <span className="font-hand text-[22px] leading-snug text-[#5A3A1E]">
          Made by Rupam
        </span>
        <button
          type="button"
          onClick={onOpenAbout}
          aria-label="About Farewell Letters"
          className="min-h-[44px] px-4 text-[13px] font-medium tracking-[0.02em] text-[#8B5E34] underline underline-offset-4 transition-opacity duration-150 active:opacity-70"
        >
          About
        </button>
      </footer>
    </motion.main>
  );
};
