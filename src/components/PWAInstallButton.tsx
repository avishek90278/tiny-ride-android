import { Download, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Automatically hide once already launched as an installed standalone app
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.currentTarget.blur();
          void handleClick();
        }}
        aria-label="Install Tiny Ride app on your phone"
        className={
          compact
            ? 'pointer-events-auto inline-flex items-center gap-1 rounded-md border border-[#38E8FF]/60 bg-[#0F2438] px-2 py-0.5 text-[11px] font-bold tracking-wide text-[#38E8FF] transition-colors hover:bg-[#16344F] focus-visible:outline-2 focus-visible:outline-[#38E8FF] whitespace-nowrap'
            : 'inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#38E8FF]/55 bg-[#0F2438] px-3.5 py-2 text-xs font-bold text-[#38E8FF] transition-colors hover:bg-[#16344F] focus-visible:outline-2 focus-visible:outline-[#38E8FF] sm:text-sm whitespace-nowrap'
        }
      >
        <Download className={compact ? 'h-3 w-3' : 'h-4 w-4'} />
        <span>Install App</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install Tiny Ride on your phone"
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#040711]/85 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0F1629] p-6 text-[#F5F8FF] shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#38E8FF]/15 text-[#38E8FF]">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#F5F8FF]">
                    Install Tiny Ride on Your Phone
                  </h3>
                  <p className="text-xs text-[#9FB0CE]">
                    No GitHub · No APK Mess · Plays Fullscreen Offline
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#151F38] text-[#9FB0CE] hover:text-[#F5F8FF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#C6D4EC]">
                <li>
                  1. Open this game directly in <strong className="text-[#F5F8FF]">Safari</strong>.
                </li>
                <li>
                  2. Tap the <strong className="text-[#F5F8FF]">Share</strong> button at the bottom toolbar.
                </li>
                <li>
                  3. Scroll down and tap{' '}
                  <strong className="text-[#F5B82E]">Add to Home Screen</strong>.
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#C6D4EC]">
                <li>
                  1. Open this game’s live web link directly in{' '}
                  <strong className="text-[#F5F8FF]">Google Chrome</strong> on your Android phone
                  (outside the preview frame).
                </li>
                <li>
                  2. Tap the <strong className="text-[#F5F8FF]">⋮ (3 dots)</strong> menu at the top
                  right of Chrome.
                </li>
                <li>
                  3. Tap <strong className="text-[#F5B82E]">Install app</strong> (or{' '}
                  <strong className="text-[#F5B82E]">Add to Home screen</strong>) — Tiny Ride
                  installs with its own app icon, runs fullscreen without a browser bar, and works
                  offline!
                </li>
              </ol>
            )}

            <div className="mt-4 rounded-xl border border-[#F5B82E]/30 bg-[#F5B82E]/10 p-3 text-xs leading-relaxed text-[#FFE8AD]">
              <strong className="text-[#F5B82E]">Want a Store APK/AAB via pwabuilder.com?</strong>{' '}
              AI Studio links are private behind Google login, so first deploy your GitHub repo
              free on <strong className="text-[#F5F8FF]">vercel.com</strong> or{' '}
              <strong className="text-[#F5F8FF]">netlify.com</strong> (no card needed), then paste
              that public link into <strong className="text-[#F5F8FF]">pwabuilder.com</strong>!
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-xl bg-[#F5B82E] py-2.5 text-sm font-bold text-[#090D19] transition-colors hover:bg-[#FFC745]"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="pointer-events-none fixed bottom-3 left-3 z-50 flex items-center gap-2 rounded-lg border border-[#F5B82E]/40 bg-[#090D19]/95 px-3 py-1.5 text-xs font-semibold text-[#F5B82E] shadow-lg"
    >
      <span className="h-2 w-2 rounded-full bg-[#F5B82E]" aria-hidden="true" />
      <span>Offline Mode — Playing Cached 3D Game</span>
    </div>
  );
}
