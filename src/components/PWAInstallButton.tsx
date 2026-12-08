import React, {useState} from 'react';
import {Download, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        aria-label="Install Farewell Letters app"
        title="Install app"
        className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium text-[#8B5E34] transition-transform duration-150 active:scale-95"
      >
        <Download className="h-[18px] w-[18px]" strokeWidth={1.8} />
        <span className="whitespace-nowrap">Install</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Install on iPhone or iPad"
          title="Install on iOS"
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-full px-2.5 text-[12px] font-medium text-[#8B5E34] transition-transform duration-150 active:scale-95"
        >
          <Download className="h-[18px] w-[18px]" strokeWidth={1.8} />
          <span className="whitespace-nowrap">Install</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="absolute inset-0 z-[70] flex items-center justify-center bg-[#422812]/45 p-6 backdrop-blur-[3px]"
          >
            <div className="paper-card relative w-full max-w-[330px] rounded-[20px] p-5">
              <div className="flex items-start justify-between gap-2">
                <h3
                  id="ios-install-title"
                  className="font-display text-[23px] font-bold text-[#5A3A1E]"
                >
                  Add to Home Screen
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#695C52]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed font-light text-[#695C52]">
                1. Tap the <strong className="font-medium text-[#5A3A1E]">Share</strong>{' '}
                button in Safari’s toolbar.
                <br />
                2. Scroll down and tap{' '}
                <strong className="font-medium text-[#5A3A1E]">
                  Add to Home Screen
                </strong>
                .
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="btn-gold-grad mt-5 inline-flex min-h-[48px] w-full items-center justify-center rounded-full text-[14px] font-medium text-white"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
