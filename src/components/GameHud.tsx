import { Pause, RotateCcw, Smartphone, Volume2, VolumeX } from 'lucide-react';
import { useRef } from 'react';
import type { HudSnapshot } from '../game/types';
import type { TouchInputRef } from '../three/GameViewport';
import { BoostBoltIcon, CoinIcon, LifePipIcon } from './TinyRideEmblem';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  gyroEnabled: boolean;
  touchInputRef: React.MutableRefObject<TouchInputRef>;
  onPause: () => void;
  onRestart: () => void;
  onToggleMute: () => void;
  onToggleGyro: () => void;
}

const SPEED_LINE_ANGLES = [
  8, 22, 36, 52, 68, 112, 128, 144, 158, 172, 188, 202, 216, 232, 248, 292, 308, 324, 338, 352,
];

export function GameHud({
  hud,
  muted,
  gyroEnabled,
  touchInputRef,
  onPause,
  onRestart,
  onToggleMute,
  onToggleGyro,
}: GameHudProps) {
  const dragOriginX = useRef<number | null>(null);

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOriginX.current = e.clientX;
    touchInputRef.current.isDragging = true;
    touchInputRef.current.dragSteer = 0;
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragOriginX.current === null) return;
    const dx = e.clientX - dragOriginX.current;
    touchInputRef.current.dragSteer = Math.max(-1, Math.min(1, dx / 70));
  };

  const handleDragEnd = () => {
    dragOriginX.current = null;
    touchInputRef.current.isDragging = false;
    touchInputRef.current.dragSteer = 0;
  };

  const isDangerCallout =
    hud.calloutText !== null &&
    (hud.calloutText.includes('LIFE') ||
      hud.calloutText.includes('LIVES') ||
      hud.calloutText.includes('WRECKED'));

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5">
      {/* Dynamic Radial Speed Lines Overlay around outer edges during Nitro Boost / High Speed */}
      {hud.speedLinesOpacity > 0.03 && (
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 h-full w-full transition-opacity duration-150"
          style={{ opacity: hud.speedLinesOpacity }}
        >
          {SPEED_LINE_ANGLES.map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const innerR = idx % 2 === 0 ? 370 : 410;
            const outerR = 720;
            const x1 = 500 + Math.cos(rad) * innerR;
            const y1 = 500 + Math.sin(rad) * innerR;
            const x2 = 500 + Math.cos(rad) * outerR;
            const y2 = 500 + Math.sin(rad) * outerR;
            return (
              <line
                key={deg}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={hud.isBoosting ? '#38E8FF' : '#FFE27A'}
                strokeOpacity={idx % 2 === 0 ? 0.5 : 0.3}
                strokeWidth={idx % 2 === 0 ? 3.2 : 1.8}
                strokeLinecap="round"
              />
            );
          })}
        </svg>
      )}

      {/* Top Perimeter Clusters: Left Distance/Score/Coins, Right 3 Lives + Utility Controls */}
      <div className="relative z-10 flex items-start justify-between gap-2">
        {/* Top-Left World-Matched Telemetry Plaque */}
        <div className="rounded-xl border border-white/15 bg-[#0B0F1C]/90 px-3 py-2 shadow-[0_10px_24px_rgba(0,0,0,0.5)] sm:px-3.5 sm:py-2.5">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#38E8FF]">
            <span>{hud.biomeName}</span>
            {hud.combo > 1 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-[#F5B82E]">Combo x{hud.combo}</span>
              </>
            )}
          </div>
          <div className="mt-0.5 flex items-baseline gap-2.5">
            <span
              data-testid="hud-distance"
              className="font-display text-2xl font-bold leading-none text-[#F8FAFC] tabular-nums sm:text-3xl"
            >
              {hud.distanceMeters}m
            </span>
            <span
              data-testid="hud-score"
              className="font-display text-sm font-semibold text-[#B8C4DC] tabular-nums"
            >
              {hud.score.toLocaleString()} pts
            </span>
          </div>
          <div className="mt-1 flex items-center gap-2.5 text-xs font-semibold text-[#F8FAFC]">
            <span data-testid="hud-coins" className="inline-flex items-center gap-1 tabular-nums">
              <CoinIcon className="h-3.5 w-3.5" />
              {hud.coins}
            </span>
            {hud.tricksLanded > 0 && (
              <span className="text-[11px] font-medium text-[#38E8FF] tabular-nums">
                {hud.tricksLanded} {hud.tricksLanded === 1 ? 'Stunt' : 'Stunts'}
              </span>
            )}
          </div>
        </div>

        {/* Top-Right 3 Lives Pips & Compact Square Utility Controls */}
        <div className="flex flex-col items-end gap-1.5">
          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              tabIndex={-1}
              aria-pressed={gyroEnabled}
              aria-label={gyroEnabled ? 'Disable gyro steering' : 'Enable gyro steering'}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleGyro();
              }}
              className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-colors active:scale-95 ${
                gyroEnabled
                  ? 'border-[#38E8FF] bg-[#38E8FF] text-[#090D19]'
                  : 'border-white/15 bg-[#0B0F1C]/90 text-[#F8FAFC] hover:bg-[#17213B]'
              }`}
            >
              <Smartphone className="h-4 w-4" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-[#0B0F1C]/90 text-[#F8FAFC] transition-colors hover:bg-[#17213B] active:scale-95"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              tabIndex={-1}
              aria-label="Restart ride"
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-[#0B0F1C]/90 text-[#F8FAFC] transition-colors hover:bg-[#17213B] active:scale-95"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              aria-label="Pause game"
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-[#0B0F1C]/90 text-[#F8FAFC] transition-colors hover:bg-[#17213B] active:scale-95"
            >
              <Pause className="h-4 w-4" />
            </button>
          </div>

          <div
            data-testid="hud-lives"
            aria-label={`Lives remaining ${hud.lives} of ${hud.maxLives}`}
            className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0B0F1C]/90 px-2.5 py-1.5 shadow-[0_8px_18px_rgba(0,0,0,0.45)]"
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8C4DC]">
              Lives
            </span>
            <div className="flex items-center gap-0.5">
              {Array.from({ length: hud.maxLives }).map((_, idx) => (
                <LifePipIcon key={idx} filled={idx < hud.lives} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Calm Upper-Band Stunt / Life-Lost / Dimension Callouts (never obscures center RC car) */}
      {(hud.calloutText || hud.bannerText) && (
        <div className="pointer-events-none fixed left-1/2 top-24 z-20 -translate-x-1/2 text-center sm:top-6">
          {hud.calloutText ? (
            <p
              data-testid="hud-callout"
              className={`font-display text-lg font-bold tracking-wider hud-text-shadow sm:text-xl whitespace-nowrap ${
                isDangerCallout ? 'text-[#FF5C77]' : 'text-[#FFE27A]'
              }`}
            >
              {hud.calloutText}
            </p>
          ) : (
            <p className="font-display text-base font-bold tracking-wider text-[#38E8FF] hud-text-shadow sm:text-lg whitespace-nowrap">
              {hud.bannerText}
            </p>
          )}
        </div>
      )}

      {/* Bottom Ergonomic Mobile Thumb-Zone Controls + Compact Speed/Boost/Flip Bar */}
      <div className="relative z-10 flex flex-col gap-2 pb-1">
        <div
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragEnd}
          className="pointer-events-auto mx-auto flex w-full max-w-2xl items-end justify-between gap-1.5 sm:gap-3"
        >
          {/* Left-Thumb Steering Pads */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              tabIndex={-1}
              aria-label="Steer left"
              onPointerDown={(e) => {
                e.stopPropagation();
                touchInputRef.current.left = true;
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                touchInputRef.current.left = false;
              }}
              onPointerLeave={() => {
                touchInputRef.current.left = false;
              }}
              onPointerCancel={() => {
                touchInputRef.current.left = false;
              }}
              className="flex h-13 w-13 items-center justify-center rounded-2xl border border-white/20 bg-[#0B0F1C]/90 font-display text-lg font-bold text-[#F8FAFC] shadow-[0_10px_24px_rgba(0,0,0,0.5)] active:scale-95 active:bg-[#1E4F9A] sm:h-12 sm:w-14"
            >
              ◀
            </button>
            <button
              type="button"
              tabIndex={-1}
              aria-label="Steer right"
              onPointerDown={(e) => {
                e.stopPropagation();
                touchInputRef.current.right = true;
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                touchInputRef.current.right = false;
              }}
              onPointerLeave={() => {
                touchInputRef.current.right = false;
              }}
              onPointerCancel={() => {
                touchInputRef.current.right = false;
              }}
              className="flex h-13 w-13 items-center justify-center rounded-2xl border border-white/20 bg-[#0B0F1C]/90 font-display text-lg font-bold text-[#F8FAFC] shadow-[0_10px_24px_rgba(0,0,0,0.5)] active:scale-95 active:bg-[#1E4F9A] sm:h-12 sm:w-14"
            >
              ▶
            </button>
          </div>

          {/* Center Speedometer & Arc-Boost Meter */}
          <div className="pointer-events-none flex min-w-[106px] max-w-[170px] flex-1 flex-col items-center rounded-xl border border-white/15 bg-[#0B0F1C]/90 px-2.5 py-2 shadow-[0_10px_24px_rgba(0,0,0,0.5)] sm:px-3.5">
            <div className="flex items-baseline gap-1">
              <span
                data-testid="hud-speed"
                className="font-display text-xl font-bold leading-none text-[#F8FAFC] tabular-nums sm:text-2xl"
              >
                {hud.speedKmh}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                km/h
              </span>
              {hud.isSlowMo ? (
                <span className="ml-0.5 text-[10px] font-bold uppercase text-[#38E8FF]">
                  Stunt
                </span>
              ) : (
                hud.isAirborne && (
                  <span className="ml-0.5 text-[10px] font-bold uppercase text-[#F5B82E]">
                    Air
                  </span>
                )
              )}
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className={`h-full transition-[width] duration-75 ${
                  hud.isBoosting ? 'bg-[#38E8FF]' : 'bg-[#F5B82E]'
                }`}
                style={{ width: `${Math.max(4, Math.min(100, hud.boostCharge))}%` }}
              />
            </div>
          </div>

          {/* Right-Thumb Dual-Action Boost (grounded) / Stunt Flip (airborne) Pad */}
          <button
            type="button"
            tabIndex={-1}
            aria-label={hud.isAirborne ? 'Perform mid-air stunt flip' : 'Boost speed'}
            onPointerDown={(e) => {
              e.stopPropagation();
              touchInputRef.current.boost = true;
              touchInputRef.current.justBoosted = true;
              touchInputRef.current.justTrick = true;
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              touchInputRef.current.boost = false;
            }}
            onPointerLeave={() => {
              touchInputRef.current.boost = false;
            }}
            onPointerCancel={() => {
              touchInputRef.current.boost = false;
            }}
            className={`flex h-13 shrink-0 items-center justify-center gap-1 rounded-2xl border px-3.5 font-display text-xs font-bold tracking-wide shadow-[0_10px_24px_rgba(0,0,0,0.5)] active:scale-95 sm:h-12 sm:px-4 sm:text-sm whitespace-nowrap ${
              hud.isAirborne
                ? 'border-[#38E8FF]/80 bg-[#38E8FF] text-[#090D19] active:bg-[#6CF0FF]'
                : 'border-[#F5B82E]/70 bg-[#F5B82E] text-[#090D19] active:bg-[#FFD059]'
            }`}
          >
            <BoostBoltIcon className="h-4 w-4" />
            <span>{hud.isAirborne ? 'FLIP' : 'BOOST'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
