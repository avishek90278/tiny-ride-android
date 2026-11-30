import { BIOME_CONFIGS, VEHICLE_CONFIGS } from '../game/trackLogic';
import type { RunSummary } from '../game/types';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onOpenStudio: () => void;
  onBackToTitle: () => void;
}

export function PauseModal({
  onResume,
  onRestart,
  onOpenStudio,
  onBackToTitle,
}: PauseModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#060913]/80 p-4"
    >
      <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#0C1222] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
        <h2
          id="pause-title"
          className="font-display text-2xl font-bold tracking-wide text-[#F8FAFC]"
        >
          Ride Paused
        </h2>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Resume your multiverse run or open the Android 13+ APK build studio.
        </p>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="min-h-[48px] w-full rounded-xl bg-[#F5B82E] px-4 py-3 font-display text-base font-bold text-[#090D19] transition-colors hover:bg-[#FFC745]"
          >
            Resume Ride
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="min-h-[46px] w-full rounded-xl border border-white/15 bg-[#151E36] px-4 py-2.5 text-sm font-semibold text-[#F8FAFC] transition-colors hover:bg-[#1E2B4B]"
          >
            Start New Game
          </button>
          <button
            type="button"
            onClick={onOpenStudio}
            className="min-h-[46px] w-full rounded-xl border border-[#38E8FF]/45 bg-transparent px-4 py-2.5 text-sm font-semibold text-[#38E8FF] transition-colors hover:bg-[#38E8FF]/10"
          >
            Open Android APK Guide
          </button>
          <button
            type="button"
            onClick={onBackToTitle}
            className="min-h-[44px] w-full rounded-xl px-4 py-2 text-sm font-medium text-[#94A3B8] transition-colors hover:text-[#F8FAFC]"
          >
            Back to Title
          </button>
        </div>
      </div>
    </div>
  );
}

interface GameOverModalProps {
  summary: RunSummary;
  onRetry: () => void;
  onOpenStudio: () => void;
  onBackToTitle: () => void;
}

export function GameOverModal({
  summary,
  onRetry,
  onOpenStudio,
  onBackToTitle,
}: GameOverModalProps) {
  const biomeLabel = BIOME_CONFIGS[summary.biomeReached].name;
  const vehicleLabel = VEHICLE_CONFIGS[summary.vehicleId].name;
  const headline = summary.reason === 'chasm' ? 'Out of Lives · Rift Drop' : 'Out of Lives · Wrecked';
  const subtitle =
    summary.reason === 'chasm'
      ? `All 3 lives spent in ${biomeLabel} driving ${vehicleLabel}. Hit launch ramps and Sling-Ring portals for massive airtime.`
      : `All 3 lives spent colliding with hazards in ${biomeLabel} driving ${vehicleLabel}.`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-title"
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#060913]/82 p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0C1222] p-6 shadow-[0_24px_64px_rgba(0,0,0,0.8)]">
        <div className="flex items-baseline justify-between gap-2">
          <h2
            id="gameover-title"
            className="font-display text-2xl font-bold tracking-wide text-[#F8FAFC]"
          >
            {headline}
          </h2>
          {summary.isNewBest && (
            <span className="font-display text-xs font-bold uppercase tracking-wider text-[#F5B82E]">
              New Record
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-[#94A3B8]">{subtitle}</p>

        {/* Focused 3-column tabular run summary strip */}
        <div className="mt-5 grid grid-cols-3 gap-2.5 border-y border-white/10 py-4">
          <div>
            <div className="text-[11px] font-medium text-[#94A3B8]">Score</div>
            <div className="mt-0.5 font-display text-xl font-bold text-[#F8FAFC] tabular-nums">
              {summary.score.toLocaleString()}
            </div>
            <div className="text-[11px] text-[#94A3B8] tabular-nums">
              Best {summary.bestScore.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-[#94A3B8]">Distance</div>
            <div className="mt-0.5 font-display text-xl font-bold text-[#F8FAFC] tabular-nums">
              {summary.distanceMeters}m
            </div>
            <div className="text-[11px] text-[#94A3B8] tabular-nums">
              {summary.jumpsCleared} ramps · {summary.maxAirTime.toFixed(1)}s air
            </div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-[#94A3B8]">Relics &amp; Stunts</div>
            <div className="mt-0.5 font-display text-xl font-bold text-[#F5B82E] tabular-nums">
              {summary.coins}
            </div>
            <div className="text-[11px] text-[#38E8FF] tabular-nums">
              {summary.tricksLanded} flips · {summary.signsSmashed} gates
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={onRetry}
            className="min-h-[48px] w-full rounded-xl bg-[#F5B82E] px-4 py-3 font-display text-base font-bold text-[#090D19] transition-colors hover:bg-[#FFC745]"
          >
            Play New Game
          </button>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onOpenStudio}
              className="min-h-[44px] rounded-xl border border-[#38E8FF]/45 bg-transparent px-3 py-2 text-sm font-semibold text-[#38E8FF] transition-colors hover:bg-[#38E8FF]/10 whitespace-nowrap"
            >
              Android Guide
            </button>
            <button
              type="button"
              onClick={onBackToTitle}
              className="min-h-[44px] rounded-xl border border-white/15 bg-[#151E36] px-3 py-2 text-sm font-semibold text-[#F8FAFC] transition-colors hover:bg-[#1E2B4B] whitespace-nowrap"
            >
              Switch Car / Title
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
