/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { BEGINNER_ROADMAP_STEPS } from './android/guideData';
import { AndroidStudioModal } from './components/AndroidStudioModal';
import { GameHud } from './components/GameHud';
import { GameOverModal, PauseModal } from './components/GameModals';
import { TitleOverlay } from './components/TitleOverlay';
import {
  loadProfile,
  recordRunInProfile,
  saveProfile,
  toggleGuideStepInProfile,
} from './game/storage';
import { BIOME_CONFIGS } from './game/trackLogic';
import type {
  BiomeId,
  GamePhase,
  GraphicsQuality,
  HudSnapshot,
  RunSummary,
  SavedProfile,
  VehicleId,
} from './game/types';
import { GameViewport, type TouchInputRef } from './three/GameViewport';

function getInitialParamsFromUrl(): {
  phase: GamePhase;
  biome: BiomeId;
  vehicle: VehicleId | null;
} {
  if (typeof window === 'undefined') {
    return { phase: 'title', biome: 'hollow-log', vehicle: null };
  }
  const params = new URLSearchParams(window.location.search);
  const autostart = params.get('autostart') === '1';
  const biomeParam = params.get('biome');
  const biome: BiomeId =
    biomeParam === 'onion-garden' || biomeParam === 'bamboo-rapids'
      ? biomeParam
      : 'hollow-log';
  const vehicleParam = params.get('vehicle');
  const vehicle: VehicleId | null =
    vehicleParam === 'roadster' || vehicleParam === 'buggy' || vehicleParam === 'monster'
      ? vehicleParam
      : null;

  return {
    phase: autostart ? 'playing' : 'title',
    biome,
    vehicle,
  };
}

export default function App() {
  const initial = getInitialParamsFromUrl();

  const [phase, setPhase] = useState<GamePhase>(initial.phase);
  const [returnPhase, setReturnPhase] = useState<GamePhase>('title');
  const [selectedBiome, setSelectedBiome] = useState<BiomeId>(initial.biome);
  const [runNonce, setRunNonce] = useState<number>(1);
  const [profile, setProfile] = useState<SavedProfile>(() => {
    const loaded = loadProfile();
    return initial.vehicle ? { ...loaded, selectedVehicle: initial.vehicle } : loaded;
  });
  const [runSummary, setRunSummary] = useState<RunSummary | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(() => ({
    speedKmh: 70,
    distanceMeters: 0,
    score: 0,
    coins: 0,
    combo: 1,
    boostCharge: 60,
    lives: 3,
    maxLives: 3,
    signsSmashed: 0,
    tricksLanded: 0,
    maxAirTime: 0,
    biome: initial.biome,
    biomeName: BIOME_CONFIGS[initial.biome].shortName,
    isAirborne: false,
    isBoosting: false,
    isSlowMo: false,
    isCrashing: false,
    speedLinesOpacity: 0,
    bannerText: BIOME_CONFIGS[initial.biome].name,
    calloutText: null,
  }));

  const touchInputRef = useRef<TouchInputRef>({
    left: false,
    right: false,
    dragSteer: 0,
    isDragging: false,
    boost: false,
    justBoosted: false,
    justTrick: false,
  });

  // Mirror state machine to document.body.dataset.state for testability & lifecycle hygiene
  useEffect(() => {
    document.body.dataset.state = phase;
  }, [phase]);

  const startNewRun = useCallback(() => {
    document.body.dataset.state = 'playing';
    setRunSummary(null);
    setRunNonce((n) => n + 1);
    setPhase('playing');
  }, []);

  const handleSelectVehicle = useCallback((vehicle: VehicleId) => {
    setProfile((prev) => {
      const next: SavedProfile = { ...prev, selectedVehicle: vehicle };
      saveProfile(next);
      return next;
    });
  }, []);

  const handleCycleQuality = useCallback(() => {
    const order: GraphicsQuality[] = ['ultra', 'high', 'performance'];
    setProfile((prev) => {
      const nextIdx = (order.indexOf(prev.graphicsQuality) + 1) % order.length;
      const next: SavedProfile = { ...prev, graphicsQuality: order[nextIdx] };
      saveProfile(next);
      return next;
    });
  }, []);

  const handleTogglePause = useCallback(() => {
    setPhase((prev) => {
      if (prev === 'playing') return 'paused';
      if (prev === 'paused') return 'playing';
      return prev;
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    setProfile((prev) => {
      const next: SavedProfile = { ...prev, audioMuted: !prev.audioMuted };
      saveProfile(next);
      return next;
    });
  }, []);

  const handleToggleGyro = useCallback(() => {
    setProfile((prev) => {
      const turningOn = !prev.gyroEnabled;
      if (turningOn && typeof window !== 'undefined') {
        const devOrient = window.DeviceOrientationEvent as unknown as {
          requestPermission?: () => Promise<'granted' | 'denied'>;
        };
        if (typeof devOrient?.requestPermission === 'function') {
          try {
            void devOrient.requestPermission().catch(() => {});
          } catch {
            // Ignore permission prompt errors on desktop / non-HTTPS contexts
          }
        }
      }
      const next: SavedProfile = { ...prev, gyroEnabled: turningOn };
      saveProfile(next);
      return next;
    });
  }, []);

  const handleOpenStudio = useCallback((from: GamePhase) => {
    setReturnPhase(from);
    setPhase('studio');
  }, []);

  const handleCloseStudio = useCallback(() => {
    setPhase(returnPhase === 'playing' ? 'paused' : returnPhase);
  }, [returnPhase]);

  const handleToggleGuideStep = useCallback((stepId: string) => {
    setProfile((prev) => {
      const next = toggleGuideStepInProfile(prev, stepId);
      saveProfile(next);
      return next;
    });
  }, []);

  const handleGameOver = useCallback(
    (rawSummary: Omit<RunSummary, 'bestScore' | 'isNewBest'>) => {
      setProfile((prev) => {
        const isNewBest = rawSummary.score > prev.bestScore;
        const next = recordRunInProfile(
          prev,
          rawSummary.score,
          rawSummary.distanceMeters,
          rawSummary.signsSmashed,
          rawSummary.coins,
        );
        saveProfile(next);
        setRunSummary({
          ...rawSummary,
          bestScore: next.bestScore,
          isNewBest,
        });
        return next;
      });
      setPhase('gameover');
    },
    [],
  );

  const handleBackToTitle = useCallback(() => {
    setRunSummary(null);
    setRunNonce((n) => n + 1);
    setPhase('title');
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#090B14]">
      {/* Isolated WebGL 3D World Viewport */}
      <GameViewport
        phase={phase}
        startBiome={selectedBiome}
        vehicleId={profile.selectedVehicle}
        graphicsQuality={profile.graphicsQuality}
        runNonce={runNonce}
        muted={profile.audioMuted}
        gyroEnabled={profile.gyroEnabled}
        touchInputRef={touchInputRef}
        onHudUpdate={setHud}
        onGameOver={handleGameOver}
        onTogglePause={handleTogglePause}
        onQuickRestart={startNewRun}
        onToggleMute={handleToggleMute}
        onStartFromKey={startNewRun}
      />

      {/* Title Screen Stage over live 3D Cosmic Multiverse & Celestial Watcher */}
      {phase === 'title' && (
        <TitleOverlay
          selectedBiome={selectedBiome}
          selectedVehicle={profile.selectedVehicle}
          graphicsQuality={profile.graphicsQuality}
          gyroEnabled={profile.gyroEnabled}
          bestScore={profile.bestScore}
          bestDistance={profile.bestDistance}
          totalCoins={profile.totalCoins}
          completedGuideCount={profile.completedGuideSteps.length}
          totalGuideSteps={BEGINNER_ROADMAP_STEPS.length}
          onSelectBiome={setSelectedBiome}
          onSelectVehicle={handleSelectVehicle}
          onCycleQuality={handleCycleQuality}
          onToggleGyro={handleToggleGyro}
          onStartGame={startNewRun}
          onOpenStudio={() => handleOpenStudio('title')}
        />
      )}

      {/* Active Gameplay HUD & Ergonomic Mobile Touch Pads */}
      {phase === 'playing' && (
        <GameHud
          hud={hud}
          muted={profile.audioMuted}
          gyroEnabled={profile.gyroEnabled}
          touchInputRef={touchInputRef}
          onPause={() => setPhase('paused')}
          onRestart={startNewRun}
          onToggleMute={handleToggleMute}
          onToggleGyro={handleToggleGyro}
        />
      )}

      {/* Paused Modal */}
      {phase === 'paused' && (
        <PauseModal
          onResume={() => setPhase('playing')}
          onRestart={startNewRun}
          onOpenStudio={() => handleOpenStudio('paused')}
          onBackToTitle={handleBackToTitle}
        />
      )}

      {/* Game Over Modal with Frozen Run Snapshot */}
      {phase === 'gameover' && runSummary && (
        <GameOverModal
          summary={runSummary}
          onRetry={startNewRun}
          onOpenStudio={() => handleOpenStudio('gameover')}
          onBackToTitle={handleBackToTitle}
        />
      )}

      {/* Beginner Android 13+ Kotlin Compose MVVM + Filament Vulkan Cloud APK Studio */}
      {phase === 'studio' && (
        <AndroidStudioModal
          completedStepIds={profile.completedGuideSteps}
          onToggleStep={handleToggleGuideStep}
          onClose={handleCloseStudio}
        />
      )}
    </div>
  );
}
