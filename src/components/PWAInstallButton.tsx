import { Download, Share, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Hide completely when already launched from home screen
  if (isInstalled) {
    return null;
  }

  // Chromium / Android / Desktop install flow
  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] border border-[#c7b38d]/35 bg-[#1b1713]/85 px-3 py-1 font-mono text-[10px] font-medium tracking-[0.12em] text-[#efe5cf] shadow-[0_2px_8px_rgba(0,0,0,0.6)] transition-colors hover:border-[#f2c464]/70 hover:text-[#ffe3a3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap"
      >
        <Download className="h-3 w-3" />
        <span>ADD TO HOME</span>
      </button>
    );
  }

  // iPhone / iPad Safari guided Add to Home Screen flow
  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] border border-[#c7b38d]/35 bg-[#1b1713]/85 px-3 py-1 font-mono text-[10px] font-medium tracking-[0.12em] text-[#efe5cf] shadow-[0_2px_8px_rgba(0,0,0,0.6)] transition-colors hover:border-[#f2c464]/70 hover:text-[#ffe3a3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap"
        >
          <Share className="h-3 w-3" />
          <span>ADD TO HOME</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="relative w-full max-w-xs rounded-[16px] border border-[#5d4630] bg-[#1b1714] p-5 text-left text-[#efe5cf] shadow-[0_24px_60px_rgba(0,0,0,0.9)]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close instructions"
                className="absolute top-3 right-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#b9ad99] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-3 pr-6">
                <img
                  src="/apple-touch-icon.png"
                  alt="RetroTube app icon"
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 shrink-0 rounded-xl border border-black/40 shadow-md"
                />
                <div>
                  <h2
                    id="ios-install-title"
                    className="font-display text-base font-semibold tracking-wide text-[#f6eedc]"
                  >
                    Add RetroTube
                  </h2>
                  <p className="font-mono text-[10px] tracking-[0.08em] text-[#c7b38d]">
                    iPhone &amp; iPad Home Screen
                  </p>
                </div>
              </div>

              <ol className="mt-4 space-y-2 text-[13px] leading-relaxed text-[#dfd5c1]">
                <li>
                  1. Tap the <strong className="text-[#ffe3a3]">Share</strong>{' '}
                  button in Safari&apos;s toolbar.
                </li>
                <li>
                  2. Scroll down and tap{' '}
                  <strong className="text-[#ffe3a3]">Add to Home Screen</strong>.
                </li>
                <li>
                  3. Tap <strong className="text-[#ffe3a3]">Add</strong> in the
                  top-right corner.
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mech-btn mt-4 w-full cursor-pointer rounded-md border border-white/10 py-2 font-mono text-xs font-medium tracking-[0.12em] text-[#efe5cf] focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                DONE
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
