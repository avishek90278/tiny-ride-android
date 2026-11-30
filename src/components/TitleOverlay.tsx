import { BIOME_CONFIGS, BIOME_ORDER, VEHICLE_CONFIGS, VEHICLE_ORDER } from '../game/trackLogic';
import type { BiomeId, GraphicsQuality, VehicleId } from '../game/types';
import { OfflineIndicator, PWAInstallButton } from './PWAInstallButton';
import { CoinIcon, TinyRideEmblem } from './TinyRideEmblem';

const QUALITY_LABELS: Record<GraphicsQuality, string> = {
  ultra: 'Ultra AAA',
  high: 'High PBR',
  performance: '120fps Perf',
};

interface TitleOverlayProps {
  selectedBiome: BiomeId;
  selectedVehicle: VehicleId;
  graphicsQuality: GraphicsQuality;
  gyroEnabled: boolean;
  bestScore: number;
  bestDistance: number;
  totalCoins: number;
  completedGuideCount: number;
  totalGuideSteps: number;
  onSelectBiome: (biome: BiomeId) => void;
  onSelectVehicle: (vehicle: VehicleId) => void;
  onCycleQuality: () => void;
  onToggleGyro: () => void;
  onStartGame: () => void;
  onOpenStudio: () => void;
}

export function TitleOverlay({
  selectedBiome,
  selectedVehicle,
  graphicsQuality,
  gyroEnabled,
  bestScore,
  bestDistance,
  totalCoins,
  completedGuideCount,
  totalGuideSteps,
  onSelectBiome,
  onSelectVehicle,
  onCycleQuality,
  onToggleGyro,
  onStartGame,
  onOpenStudio,
}: TitleOverlayProps) {
  const activeVehicle = VEHICLE_CONFIGS[selectedVehicle];

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3.5 sm:p-6">
      {/* Top negative-space title crest + quiet personal best metadata + AAA graphics preset toggle */}
      <div className="flex flex-col items-center pt-0.5 sm:pt-2">
        <TinyRideEmblem className="w-[248px] sm:w-[350px] drop-shadow-[0_12px_28px_rgba(4,7,18,0.8)]" />
        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#0B0F1C]/88 px-3 py-1 text-xs font-medium text-[#F1F5F9] shadow-[0_8px_20px_rgba(0,0,0,0.5)]">
          <span className="tabular-nums">Best {bestScore.toLocaleString()}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{bestDistance}m</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <CoinIcon className="h-3.5 w-3.5" />
            {totalCoins.toLocaleString()}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            APK Guide {completedGuideCount}/{totalGuideSteps}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onCycleQuality();
            }}
            aria-label={`Graphics quality: ${QUALITY_LABELS[graphicsQuality]}. Click to switch`}
            className="pointer-events-auto ml-1 rounded-md border border-[#38E8FF]/55 bg-[#121B33] px-2 py-0.5 text-[11px] font-bold tracking-wide text-[#38E8FF] transition-colors hover:bg-[#1A2647] focus-visible:outline-2 focus-visible:outline-[#38E8FF]"
          >
            {QUALITY_LABELS[graphicsQuality]}
          </button>
          <button
            type="button"
            aria-pressed={gyroEnabled}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleGyro();
            }}
            aria-label={`Gyro steering: ${gyroEnabled ? 'On' : 'Off'}. Click to toggle`}
            className={`pointer-events-auto rounded-md border px-2 py-0.5 text-[11px] font-bold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-[#F5B82E] ${
              gyroEnabled
                ? 'border-[#F5B82E] bg-[#F5B82E] text-[#090D19]'
                : 'border-white/20 bg-[#121B33] text-[#CBD5E1] hover:bg-[#1A2647]'
            }`}
          >
            {gyroEnabled ? 'Gyro On' : 'Gyro Off'}
          </button>
          <PWAInstallButton compact />
        </div>
      </div>
      <OfflineIndicator />

      {/* Bottom anchor keeps center 3D RC vehicle live turntable completely unobstructed */}
      <div className="pointer-events-auto mx-auto flex w-full max-w-lg flex-col items-center gap-2 pb-1">
        {/* Selectable Hero Machine Strip (live-swaps the 3D car in center viewport) */}
        <div className="w-full rounded-xl border border-white/15 bg-[#0B0F1C]/92 p-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.6)]">
          <div className="mb-1 flex items-center justify-between px-1.5 text-[11px] text-[#B8C4DC]">
            <span className="font-semibold text-[#F8FAFC]">{activeVehicle.name}</span>
            <span className="truncate text-[#38E8FF]">{activeVehicle.role}</span>
          </div>
          <div
            role="radiogroup"
            aria-label="Choose RC vehicle"
            className="grid grid-cols-3 gap-1.5"
          >
            {VEHICLE_ORDER.map((id) => {
              const v = VEHICLE_CONFIGS[id];
              const active = selectedVehicle === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSelectVehicle(id)}
                  className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-[#38E8FF] ${
                    active
                      ? 'bg-[#18223D] text-[#F8FAFC] font-bold ring-1 ring-[#38E8FF]'
                      : 'bg-transparent text-[#B8C4DC] hover:bg-white/10 font-medium'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/70"
                    style={{ backgroundColor: v.primaryHex }}
                    aria-hidden="true"
                  />
                  <span className="truncate text-xs sm:text-sm whitespace-nowrap">{v.shortName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Three-dimension multiverse switcher */}
        <div
          role="radiogroup"
          aria-label="Choose starting dimension"
          className="grid w-full grid-cols-3 gap-1.5 rounded-xl border border-white/15 bg-[#0B0F1C]/92 p-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.6)]"
        >
          {BIOME_ORDER.map((id) => {
            const cfg = BIOME_CONFIGS[id];
            const active = selectedBiome === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onSelectBiome(id)}
                className={`min-h-[40px] rounded-lg px-2 py-1.5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-[#F5B82E] ${
                  active
                    ? 'bg-[#F5B82E] text-[#090D19] font-bold'
                    : 'bg-transparent text-[#CBD5E1] hover:bg-white/10 font-medium'
                }`}
              >
                <span className="block truncate text-xs sm:text-sm whitespace-nowrap">{cfg.shortName}</span>
              </button>
            );
          })}
        </div>

        {/* Two focused primary/secondary menu actions */}
        <div className="flex w-full gap-2">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onStartGame();
            }}
            className="flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-[#F5B82E] px-5 py-2.5 font-display text-base font-bold tracking-wide text-[#090D19] shadow-[0_10px_28px_rgba(0,0,0,0.55)] transition-transform hover:bg-[#FFC745] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-white sm:text-lg whitespace-nowrap"
          >
            Enter Multiverse
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenStudio();
            }}
            className="flex min-h-[48px] flex-1 items-center justify-center rounded-xl border border-[#38E8FF]/45 bg-[#0B0F1C]/92 px-4 py-2.5 text-xs font-semibold text-[#F8FAFC] shadow-[0_10px_28px_rgba(0,0,0,0.55)] transition-colors hover:bg-[#141D34] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[#38E8FF] sm:text-sm whitespace-nowrap"
          >
            Android APK Guide
          </button>
        </div>

        {/* Single flat borderless control hint */}
        <p className="text-center text-[11px] text-[#CBD5E1] hud-text-shadow sm:text-xs">
          3 Lives · A/D or Tilt Gyro Steer · Space Boost &amp; Mid-Air Flips · P Pause
        </p>
      </div>
    </div>
  );
}
