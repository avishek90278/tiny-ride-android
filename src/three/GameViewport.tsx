import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import {
  computeChaseCameraPose,
  computeGyroSteer,
  computeVelocityMotionBlur,
} from '../game/cameraAndControls';
import {
  BIOME_CONFIGS,
  createInitialCarState,
  generateInitialTrack,
  generateTrackSegment,
  stepCarPhysics,
} from '../game/trackLogic';
import type {
  BiomeId,
  CarInput,
  CarState,
  GamePhase,
  GraphicsQuality,
  HudSnapshot,
  RunSummary,
  TrackSegment,
  VehicleId,
} from '../game/types';
import {
  AaaCinematicShader,
  createMultiverseEnvironment,
  createMultiverseSkyDome,
} from './aaaShaders';
import { type RcVehicleRig, createRcVehicle } from './carBuilder';
import { createCosmicWatcherTitan } from './cosmicTitan';
import { SoundEngine } from './soundEngine';
import { createProceduralTextures } from './textures';
import {
  AmbientDustField,
  type BuiltSegment,
  ParticlePool,
  SharedWorldGeometries,
  TireTrackPool,
  buildSegmentMesh,
  createWorldMaterials,
} from './worldBuilder';

export interface TouchInputRef {
  left: boolean;
  right: boolean;
  dragSteer: number;
  isDragging: boolean;
  boost: boolean;
  justBoosted: boolean;
  justTrick: boolean;
}

interface GameViewportProps {
  phase: GamePhase;
  startBiome: BiomeId;
  vehicleId: VehicleId;
  graphicsQuality: GraphicsQuality;
  runNonce: number;
  muted: boolean;
  gyroEnabled: boolean;
  touchInputRef: React.MutableRefObject<TouchInputRef>;
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onGameOver: (summary: Omit<RunSummary, 'bestScore' | 'isNewBest'>) => void;
  onTogglePause: () => void;
  onQuickRestart: () => void;
  onToggleMute: () => void;
  onStartFromKey: () => void;
}

const SKY_TOP_BY_BIOME: Record<BiomeId, number> = {
  'hollow-log': 0x050712,
  'onion-garden': 0x0b061f,
  'bamboo-rapids': 0x020b16,
};

const SKY_ACCENT_BY_BIOME: Record<BiomeId, number> = {
  'hollow-log': 0x5b35c8,
  'onion-garden': 0x9333ea,
  'bamboo-rapids': 0x0ea5e9,
};

const SKY_RIFT_BY_BIOME: Record<BiomeId, number> = {
  'hollow-log': 0xffb830,
  'onion-garden': 0xffd166,
  'bamboo-rapids': 0x38e8ff,
};

const RIM_LIGHT_BY_BIOME: Record<BiomeId, number> = {
  'hollow-log': 0x38e8ff,
  'onion-garden': 0xc084fc,
  'bamboo-rapids': 0x38e8ff,
};

/** Detect software WebGL (SwiftShader/llvmpipe) strictly via GPU renderer string */
function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function GameViewport({
  phase,
  startBiome,
  vehicleId,
  graphicsQuality,
  runNonce,
  muted,
  gyroEnabled,
  touchInputRef,
  onHudUpdate,
  onGameOver,
  onTogglePause,
  onQuickRestart,
  onToggleMute,
  onStartFromKey,
}: GameViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const phaseRef = useRef<GamePhase>(phase);
  const startBiomeRef = useRef<BiomeId>(startBiome);
  const vehicleIdRef = useRef<VehicleId>(vehicleId);
  const qualityRef = useRef<GraphicsQuality>(graphicsQuality);
  const runNonceRef = useRef<number>(runNonce);
  const mutedRef = useRef<boolean>(muted);
  const gyroEnabledRef = useRef<boolean>(gyroEnabled);
  const callbacksRef = useRef({
    onHudUpdate,
    onGameOver,
    onTogglePause,
    onQuickRestart,
    onToggleMute,
    onStartFromKey,
  });

  phaseRef.current = phase;
  startBiomeRef.current = startBiome;
  vehicleIdRef.current = vehicleId;
  qualityRef.current = graphicsQuality;
  mutedRef.current = muted;
  gyroEnabledRef.current = gyroEnabled;
  callbacksRef.current = {
    onHudUpdate,
    onGameOver,
    onTogglePause,
    onQuickRestart,
    onToggleMute,
    onStartFromKey,
  };

  const resetSignalRef = useRef<{ nonce: number; biome: BiomeId; vehicle: VehicleId }>({
    nonce: runNonce,
    biome: startBiome,
    vehicle: vehicleId,
  });

  useEffect(() => {
    resetSignalRef.current = { nonce: runNonce, biome: startBiome, vehicle: vehicleId };
    runNonceRef.current = runNonce;
  }, [runNonce, startBiome, vehicleId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    const getDesiredPixelRatio = (q: GraphicsQuality): number => {
      if (isSoftwareGl) return 1;
      const dpr = window.devicePixelRatio || 1;
      // Keep crisp native Retina/HiDPI pixel ratio on Ultra & High so nothing ever looks blurry!
      if (q === 'performance') return Math.min(dpr, 1.25);
      return Math.min(dpr, 2);
    };

    const initialDpr = getDesiredPixelRatio(qualityRef.current);
    renderer.setPixelRatio(initialDpr);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initialW = Math.max(container.clientWidth, 320);
    const initialH = Math.max(container.clientHeight, 240);
    renderer.setSize(initialW, initialH);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialBiomeCfg = BIOME_CONFIGS[startBiomeRef.current];
    const bgColor = new THREE.Color(initialBiomeCfg.skyColor);
    const fogColor = new THREE.Color(initialBiomeCfg.fogColor);
    scene.background = bgColor;
    const fog = new THREE.FogExp2(fogColor.getHex(), initialBiomeCfg.fogDensity);
    scene.fog = fog;

    // High-Contrast Cosmic Multiverse Studio PMREM HDR IBL on EVERY device!
    const envRT = createMultiverseEnvironment(renderer);
    scene.environment = envRT.texture;

    const camera = new THREE.PerspectiveCamera(62, initialW / initialH, 0.25, 420);

    // Cosmic Starfield + Galactic Band + Sacred-Geometry Multiverse Rift Sky Dome
    const skyDome = createMultiverseSkyDome();
    scene.add(skyDome.mesh);

    // Colossal Galactus-Like Celestial Watcher Titan + Orbiting Galaxies & Ringed Planets
    const cosmicWatcher = createCosmicWatcherTitan();
    scene.add(cosmicWatcher.root);

    // Crisp 3-Point Marvel Multiverse Lighting Rig (Warm Gold Key + Cool Cosmic Hemi + Electric Rim)
    const hemiLight = new THREE.HemisphereLight(
      initialBiomeCfg.hemiSky,
      initialBiomeCfg.hemiGround,
      initialBiomeCfg.hemiIntensity,
    );
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(
      initialBiomeCfg.sunColor,
      initialBiomeCfg.sunIntensity,
    );
    sunLight.position.set(14, 28, 12);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(2048, 2048);
      sunLight.shadow.camera.near = 2;
      sunLight.shadow.camera.far = 96;
      sunLight.shadow.camera.left = -22;
      sunLight.shadow.camera.right = 22;
      sunLight.shadow.camera.top = 22;
      sunLight.shadow.camera.bottom = -22;
      sunLight.shadow.bias = -0.0004;
      sunLight.shadow.normalBias = 0.02;
    }
    scene.add(sunLight);
    scene.add(sunLight.target);

    // Crisp Electric Rim/Backlight separating sculpted hero cars & crystal spires from deep cosmos
    const rimLight = new THREE.DirectionalLight(RIM_LIGHT_BY_BIOME[startBiomeRef.current], 1.35);
    rimLight.position.set(-14, 12, -22);
    scene.add(rimLight);
    scene.add(rimLight.target);

    // RAZOR-SHARP 4x MSAA HDR Post-Processing Stack on GPU!
    // Fixes blurriness completely:
    // 1. Hardware 4x MSAA Half-Float RenderTarget prevents jagged/muddy EffectComposer downsampling
    // 2. High-threshold selective HDR Bloom (1.08) glows ONLY true HDR portals/lights (ZERO scene haze!)
    // 3. OutputPass (ACES Filmic + sRGB) runs BEFORE Contrast-Adaptive Sharpening (CAS)
    // 4. 5-tap CAS Micro-Sharpen restores crisp AAA edge definition!
    let composer: EffectComposer | null = null;
    let msaaTarget: THREE.WebGLRenderTarget | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    let cinematicPass: ShaderPass | null = null;

    if (!isSoftwareGl) {
      const rtW = Math.max(1, Math.floor(initialW * initialDpr));
      const rtH = Math.max(1, Math.floor(initialH * initialDpr));
      msaaTarget = new THREE.WebGLRenderTarget(rtW, rtH, {
        type: THREE.HalfFloatType,
        samples: 4,
      });

      composer = new EffectComposer(renderer, msaaTarget);
      composer.setPixelRatio(initialDpr);
      composer.setSize(initialW, initialH);

      composer.addPass(new RenderPass(scene, camera));

      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(initialW, initialH),
        0.34, // crisp selective HDR bloom
        0.26, // tight halo radius so nothing ever smears!
        1.08, // >1.0 threshold: ONLY HDR portals, Arc cores & energy rails bloom!
      );
      composer.addPass(bloomPass);

      composer.addPass(new OutputPass());

      cinematicPass = new ShaderPass(AaaCinematicShader);
      cinematicPass.uniforms.uResolution.value.set(rtW, rtH);
      composer.addPass(cinematicPass);
    }

    const sharedTimeUniform = { value: 0 };

    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
    const worldMats = createWorldMaterials(textures, sharedTimeUniform);
    const sharedGeos = new SharedWorldGeometries();

    let carRig: RcVehicleRig = createRcVehicle(vehicleIdRef.current, textures);
    scene.add(carRig.root);

    const particles = new ParticlePool(200);
    scene.add(particles.mesh);

    const tireTracks = new TireTrackPool(96);
    scene.add(tireTracks.mesh);

    const ambientDust = new AmbientDustField(textures.dustSprite, 68);
    scene.add(ambientDust.points);

    const sound = new SoundEngine();
    sound.setMuted(mutedRef.current);

    const trackGroup = new THREE.Group();
    scene.add(trackGroup);

    let segments: TrackSegment[] = [];
    let builtSegments: BuiltSegment[] = [];
    let car: CarState = createInitialCarState(startBiomeRef.current, vehicleIdRef.current);
    let appliedNonce = resetSignalRef.current.nonce;
    let appliedBiome = resetSignalRef.current.biome;
    let appliedVehicle = resetSignalRef.current.vehicle;
    let appliedQuality = qualityRef.current;
    let gameOverDispatched = false;
    let bannerText: string | null = null;
    let bannerTimer = 0;
    let calloutText: string | null = null;
    let calloutTimer = 0;

    const _camTarget = new THREE.Vector3();
    const _camDesired = new THREE.Vector3();
    const _targetSky = new THREE.Color();
    const _targetTop = new THREE.Color();
    const _targetAccent = new THREE.Color();
    const _targetRift = new THREE.Color();
    const _targetRim = new THREE.Color();
    const _targetFog = new THREE.Color();
    const _targetSun = new THREE.Color();
    const _targetHemiSky = new THREE.Color();
    const _targetHemiGround = new THREE.Color();

    function applyGraphicsQuality(q: GraphicsQuality): void {
      appliedQuality = q;
      const dpr = getDesiredPixelRatio(q);
      renderer.setPixelRatio(dpr);
      const w = Math.max(container?.clientWidth ?? initialW, 320);
      const h = Math.max(container?.clientHeight ?? initialH, 240);
      if (composer) {
        composer.setPixelRatio(dpr);
        composer.setSize(w, h);
      }
      if (cinematicPass) {
        cinematicPass.uniforms.uResolution.value.set(Math.floor(w * dpr), Math.floor(h * dpr));
        cinematicPass.enabled = q !== 'performance';
        cinematicPass.uniforms.uSharpen.value = q === 'ultra' ? 0.44 : 0.34;
      }
      if (!isSoftwareGl) {
        renderer.shadowMap.enabled = q !== 'performance';
        if (bloomPass) {
          bloomPass.enabled = q !== 'performance';
          bloomPass.strength = q === 'ultra' ? 0.36 : 0.24;
        }
      }
    }

    applyGraphicsQuality(qualityRef.current);

    function swapVehicleRig(nextVehicle: VehicleId): void {
      if (carRig.vehicleId === nextVehicle) return;
      scene.remove(carRig.root);
      carRig.dispose();
      carRig = createRcVehicle(nextVehicle, textures);
      scene.add(carRig.root);
    }

    function clearBuiltTrack(): void {
      for (const b of builtSegments) {
        trackGroup.remove(b.group);
      }
      builtSegments = [];
    }

    function resetWorld(biome: BiomeId, nextVehicle: VehicleId): void {
      swapVehicleRig(nextVehicle);
      clearBuiltTrack();
      tireTracks.clear();
      segments = generateInitialTrack(biome, 8);
      for (const seg of segments) {
        const built = buildSegmentMesh(seg, worldMats, sharedGeos);
        builtSegments.push(built);
        trackGroup.add(built.group);
      }
      car = createInitialCarState(biome, nextVehicle);
      gameOverDispatched = false;
      bannerText = BIOME_CONFIGS[biome].name;
      bannerTimer = 2.0;
      calloutText = null;
      calloutTimer = 0;

      carRig.root.position.set(car.x, car.y, car.z);
      carRig.root.rotation.set(0, 0, 0);
      carRig.bodyGroup.position.set(0, 0, 0);
      carRig.bodyGroup.rotation.set(0, 0, 0);
      carRig.bodyGroup.visible = true;
      (carRig.respawnHalo.material as THREE.MeshBasicMaterial).opacity = 0;

      camera.position.set(car.x, car.y + 4.4, car.z + 8.5);
      camera.lookAt(car.x, car.y + 1.2, car.z - 10);

      const cfg = BIOME_CONFIGS[biome];
      bgColor.setHex(cfg.skyColor);
      fogColor.setHex(cfg.fogColor);
      fog.color.copy(fogColor);
      fog.density = cfg.fogDensity;
      sunLight.color.setHex(cfg.sunColor);
      sunLight.intensity = cfg.sunIntensity;
      hemiLight.color.setHex(cfg.hemiSky);
      hemiLight.groundColor.setHex(cfg.hemiGround);
      hemiLight.intensity = cfg.hemiIntensity;
      rimLight.color.setHex(RIM_LIGHT_BY_BIOME[biome]);

      skyDome.uniforms.uTopColor.value.setHex(SKY_TOP_BY_BIOME[biome]);
      skyDome.uniforms.uHorizonColor.value.setHex(cfg.skyColor);
      skyDome.uniforms.uAccentColor.value.setHex(SKY_ACCENT_BY_BIOME[biome]);
      skyDome.uniforms.uRiftColor.value.setHex(SKY_RIFT_BY_BIOME[biome]);
      skyDome.mesh.position.set(car.x, car.y, car.z);
      cosmicWatcher.update(car.x, car.y, car.z, performance.now() * 0.001, biome, 0.016);
    }

    resetWorld(startBiomeRef.current, vehicleIdRef.current);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const keys = new Set<string>();
    let keyJustBoosted = false;
    let keyJustTrick = false;

    const handleKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      const currentPhase = phaseRef.current;

      if (currentPhase === 'studio') return;

      if (currentPhase === 'title' && (code === 'Enter' || code === 'Space')) {
        e.preventDefault();
        sound.unlock();
        callbacksRef.current.onStartFromKey();
        return;
      }

      if (code === 'Escape' || code === 'KeyP') {
        if (currentPhase === 'playing' || currentPhase === 'paused') {
          e.preventDefault();
          callbacksRef.current.onTogglePause();
        }
        return;
      }

      if (code === 'KeyM') {
        callbacksRef.current.onToggleMute();
        return;
      }

      if (
        code === 'KeyR' &&
        (currentPhase === 'playing' || currentPhase === 'paused' || currentPhase === 'gameover')
      ) {
        e.preventDefault();
        callbacksRef.current.onQuickRestart();
        return;
      }

      if (currentPhase === 'playing') {
        if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
          if (!keys.has(code)) {
            keyJustBoosted = true;
            keyJustTrick = true;
          }
          e.preventDefault();
        }
        if (code === 'KeyE' || code === 'KeyQ' || code === 'ShiftLeft' || code === 'ShiftRight') {
          if (!keys.has(code)) keyJustTrick = true;
          e.preventDefault();
        }
        if (code === 'ArrowLeft' || code === 'ArrowRight') {
          e.preventDefault();
        }
        sound.unlock();
        keys.add(code);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.code);
    };

    const clearInputs = () => {
      keys.clear();
      keyJustBoosted = false;
      keyJustTrick = false;
      touchInputRef.current.left = false;
      touchInputRef.current.right = false;
      touchInputRef.current.isDragging = false;
      touchInputRef.current.dragSteer = 0;
      touchInputRef.current.boost = false;
      touchInputRef.current.justBoosted = false;
      touchInputRef.current.justTrick = false;
    };

    let gyroSteerRaw = 0;
    let gyroSteerFiltered = 0;
    let gyroBaseline: number | null = null;
    let lastGyroEnabled = gyroEnabledRef.current;

    const handleDeviceOrientation = (ev: DeviceOrientationEvent) => {
      if (!gyroEnabledRef.current) return;
      const screenAngle =
        typeof window.screen?.orientation?.angle === 'number'
          ? window.screen.orientation.angle
          : typeof (window as unknown as { orientation?: number }).orientation === 'number'
            ? ((window as unknown as { orientation?: number }).orientation ?? 0)
            : 0;
      const normalized = ((screenAngle % 360) + 360) % 360;
      const rawAxis =
        normalized === 90
          ? (ev.beta ?? 0)
          : normalized === 270
            ? -(ev.beta ?? 0)
            : normalized === 180
              ? -(ev.gamma ?? 0)
              : (ev.gamma ?? 0);

      if (gyroBaseline === null && Number.isFinite(rawAxis)) {
        // Capture subtle resting angle (clamped so extreme upside-down tilts don't lock steering)
        gyroBaseline = Math.max(-12, Math.min(12, rawAxis));
      }
      gyroSteerRaw = computeGyroSteer(ev.gamma, ev.beta, screenAngle, gyroBaseline ?? 0);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('deviceorientation', handleDeviceOrientation);
    window.addEventListener('blur', clearInputs);
    document.addEventListener('visibilitychange', clearInputs);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(1, Math.floor(entry.contentRect.width));
      const h = Math.max(1, Math.floor(entry.contentRect.height));
      const dpr = renderer.getPixelRatio();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (composer) {
        composer.setSize(w, h);
      }
      if (bloomPass) {
        bloomPass.resolution.set(w, h);
      }
      if (cinematicPass) {
        cinematicPass.uniforms.uResolution.value.set(Math.floor(w * dpr), Math.floor(h * dpr));
      }
    });
    resizeObserver.observe(container);

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let hudAccumulator = 0;
    let dirtDustAccumulator = 0;
    let tireTrackAccumulator = 0;
    let sparkAccumulator = 0;
    let titleOrbitAngle = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync =
        typeof gl.fenceSync === 'function' ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    function pushHudSnapshot(): void {
      const cfg = BIOME_CONFIGS[car.currentBiome];
      const speedKmh = Math.round(car.speed * 3.6);
      const isBoosting = car.boostActiveTimer > 0 && car.boostCharge > 0;
      const speedRatio = Math.max(0, Math.min(1, (speedKmh - 92) / 55));
      const speedLinesOpacity =
        car.crashTimer > 0 || car.gameOver
          ? 0
          : Math.min(0.72, speedRatio * 0.45 + (isBoosting ? 0.32 : 0));

      callbacksRef.current.onHudUpdate({
        speedKmh,
        distanceMeters: Math.round(car.distanceMeters),
        score: Math.round(car.score),
        coins: car.coins,
        combo: car.combo,
        boostCharge: Math.round(car.boostCharge),
        lives: car.lives,
        maxLives: car.maxLives,
        signsSmashed: car.signsSmashed,
        tricksLanded: car.tricksLanded,
        maxAirTime: Number(car.maxAirTime.toFixed(1)),
        biome: car.currentBiome,
        biomeName: cfg.shortName,
        isAirborne: !car.grounded && car.crashTimer <= 0,
        isBoosting,
        isSlowMo: car.timeScale < 0.85,
        isCrashing: car.crashTimer > 0,
        speedLinesOpacity,
        bannerText: bannerTimer > 0 ? bannerText : null,
        calloutText: calloutTimer > 0 ? calloutText : null,
      });
    }

    function tick(): void {
      if (disposed) return;

      const now = performance.now();
      const rawDt = Math.max(0.001, (now - lastTime) / 1000);
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);
      const timeSec = now * 0.001;

      sound.setMuted(mutedRef.current);

      if (qualityRef.current !== appliedQuality) {
        applyGraphicsQuality(qualityRef.current);
      }

      const sig = resetSignalRef.current;
      if (
        sig.nonce !== appliedNonce ||
        (phaseRef.current === 'title' &&
          (sig.biome !== appliedBiome || sig.vehicle !== appliedVehicle))
      ) {
        appliedNonce = sig.nonce;
        appliedBiome = sig.biome;
        appliedVehicle = sig.vehicle;
        clearInputs();
        resetWorld(sig.biome, sig.vehicle);
        pushHudSnapshot();
      }

      const activePhase = phaseRef.current;

      if (activePhase === 'title' || activePhase === 'playing') {
        sharedTimeUniform.value = timeSec;
        worldMats.sunbeamMat.uniforms.uTime.value = timeSec;
        worldMats.nitroRingCore.uniforms.uTime.value = timeSec;
        skyDome.uniforms.uTime.value = timeSec;
        textures.waterRapidsColor.offset.y -= dt * 1.6;
        textures.waterRapidsNormal.offset.y -= dt * 1.8;
        ambientDust.update(car.x, car.y, car.z, timeSec);

        for (let i = 0; i < builtSegments.length; i++) {
          const b = builtSegments[i];
          b.collectibleMeshes.forEach((mesh) => {
            if (!mesh.visible) return;
            if (mesh.userData.kind === 'coin') {
              mesh.rotation.y += dt * 3.6;
            } else {
              const pulse = 1 + Math.sin(timeSec * 5.0 + mesh.position.z * 0.1) * 0.055;
              mesh.scale.setScalar(pulse);
            }
          });
        }
      }

      if (activePhase === 'title') {
        titleOrbitAngle += dt * 0.34;
        const radius = 5.2;
        const camX = car.x + Math.sin(titleOrbitAngle) * radius * 0.56;
        const camZ = car.z + 5.6 + Math.cos(titleOrbitAngle) * 1.2;
        const camY = car.y + 2.55 + Math.sin(titleOrbitAngle * 1.4) * 0.18;
        camera.position.set(camX, camY, camZ);
        camera.lookAt(car.x, car.y + 0.4, car.z - 4.5);
        camera.fov += (56 - camera.fov) * (1 - Math.exp(-6 * dt));
        camera.updateProjectionMatrix();

        skyDome.mesh.position.set(car.x, car.y, car.z);
        cosmicWatcher.update(car.x, car.y, car.z, timeSec, car.currentBiome, dt);
        carRig.boostLight.intensity = 1.65;
        carRig.antennaPivot.rotation.z = Math.sin(now * 0.004) * 0.08;
        carRig.antennaPivot.rotation.x = Math.cos(now * 0.003) * 0.06;
        carRig.bodyGroup.position.y = Math.sin(now * 0.014) * 0.015;
        carRig.bodyGroup.rotation.set(0, 0, 0);
        if (cinematicPass) {
          cinematicPass.uniforms.uChromatic.value = 0;
          cinematicPass.uniforms.uMotionBlur.value = 0;
          cinematicPass.uniforms.uMotionLateral.value = 0;
        }
        sound.updateMotor(0, false, false, 1);
      } else if (activePhase === 'playing') {
        if (bannerTimer > 0) bannerTimer = Math.max(0, bannerTimer - dt);
        if (calloutTimer > 0) calloutTimer = Math.max(0, calloutTimer - dt);

        // Reset gyro calibration whenever user toggles gyro steering on/off
        if (gyroEnabledRef.current !== lastGyroEnabled) {
          lastGyroEnabled = gyroEnabledRef.current;
          gyroBaseline = null;
          gyroSteerRaw = 0;
          gyroSteerFiltered = 0;
        }
        if (gyroEnabledRef.current) {
          gyroSteerFiltered += (gyroSteerRaw - gyroSteerFiltered) * (1 - Math.exp(-12 * dt));
        } else {
          gyroSteerFiltered = 0;
        }

        let manualSteer = 0;
        if (keys.has('ArrowLeft') || keys.has('KeyA') || touchInputRef.current.left) manualSteer -= 1;
        if (keys.has('ArrowRight') || keys.has('KeyD') || touchInputRef.current.right) manualSteer += 1;

        let steer = 0;
        if (touchInputRef.current.isDragging) {
          steer = Math.max(-1, Math.min(1, touchInputRef.current.dragSteer));
        } else if (manualSteer !== 0) {
          steer = manualSteer;
        } else if (gyroEnabledRef.current) {
          steer = gyroSteerFiltered;
        }

        const boostHeld =
          keys.has('Space') ||
          keys.has('ArrowUp') ||
          keys.has('KeyW') ||
          touchInputRef.current.boost;
        const justBoosted = keyJustBoosted || touchInputRef.current.justBoosted;
        const justTrick = keyJustTrick || touchInputRef.current.justTrick;
        keyJustBoosted = false;
        keyJustTrick = false;
        touchInputRef.current.justBoosted = false;
        touchInputRef.current.justTrick = false;

        const input: CarInput = {
          steer,
          boost: boostHeld,
          justBoosted,
          justTrick,
        };

        const events = stepCarPhysics(car, input, segments, dt);

        for (const ev of events) {
          if (ev.type === 'ramp-launch') {
            sound.playRampLaunch();
            particles.spawnBurst(ev.x, ev.y + 0.2, ev.z, 14, [0xf5b82e, 0x38e8ff, 0xffffff], 1.15, 0.9, false);
          } else if (ev.type === 'land') {
            sound.playLanding(ev.intensity);
            const burstCols =
              car.currentBiome === 'bamboo-rapids' ? [0x38e8ff, 0x818cf8] : [0xf5b82e, 0xc084fc];
            particles.spawnBurst(ev.x, ev.y + 0.1, ev.z, 16, burstCols, 1.0, 0.9, false);
          } else if (ev.type === 'coin') {
            sound.playCoin(car.combo);
            particles.spawnBurst(ev.x, ev.y, ev.z, 9, [0xffd54a, 0xfff3b8, 0xf5b82e], 0.85, 0.72, false);
            if (ev.collectibleId) {
              for (const b of builtSegments) {
                const m = b.collectibleMeshes.get(ev.collectibleId);
                if (m) {
                  m.visible = false;
                  break;
                }
              }
            }
          } else if (ev.type === 'nitro-ring') {
            sound.playNitroRing();
            particles.spawnBurst(ev.x, ev.y, ev.z, 26, [0xffb830, 0xfff1a8, 0x38e8ff], 1.45, 1.05, false);
            if (ev.label) {
              calloutText = ev.label.replace('NITRO RING', 'SLING PORTAL');
              calloutTimer = 1.6;
            }
            if (ev.collectibleId) {
              for (const b of builtSegments) {
                const m = b.collectibleMeshes.get(ev.collectibleId);
                if (m) {
                  m.visible = false;
                  break;
                }
              }
            }
          } else if (ev.type === 'stunt-trick') {
            sound.playStuntTrick();
            particles.spawnBurst(ev.x, ev.y + 0.4, ev.z, 20, [0x38e8ff, 0xf5b82e, 0xc084fc], 1.25, 0.95, false);
            if (ev.label) {
              calloutText = ev.label;
              calloutTimer = 1.65;
            }
          } else if (ev.type === 'smash-sign') {
            sound.playSignSmash(car.combo);
            particles.spawnBurst(ev.x, ev.y + 0.5, ev.z, 24, [0xf5b82e, 0x38e8ff, 0xffffff], 1.35, 1.1, true);
            if (ev.obstacleId) {
              for (const b of builtSegments) {
                const m = b.obstacleMeshes.get(ev.obstacleId);
                if (m) {
                  m.visible = false;
                  break;
                }
              }
            }
          } else if (ev.type === 'life-lost-crash' || ev.type === 'life-lost-fall') {
            sound.playCrashWreck(Boolean(ev.isWater));
            if (ev.isWater) {
              particles.spawnBurst(ev.x, ev.y + 0.2, ev.z, 36, [0x38e8ff, 0xc084fc, 0xffffff], 1.55, 1.35, false);
            } else {
              const wreckCols =
                car.vehicleId === 'buggy'
                  ? [0x6d28d9, 0x38e8ff, 0xf5b82e, 0xffffff]
                  : car.vehicleId === 'monster'
                    ? [0x181a24, 0xc066ff, 0xf5b82e, 0xd8dee8]
                    : [0xc81e2b, 0xf5b82e, 0x38e8ff, 0xffffff];
              particles.spawnBurst(ev.x, ev.y + 0.5, ev.z, 34, wreckCols, 1.5, 1.25, true);
            }
            if (ev.label) {
              calloutText = ev.label;
              calloutTimer = 1.85;
            }
          } else if (ev.type === 'respawn') {
            sound.playRespawn();
            particles.spawnBurst(ev.x, ev.y, ev.z, 18, [0x38e8ff, 0xffffff, 0xf5b82e], 1.0, 0.85, false);
            if (ev.label) {
              calloutText = 'PORTAL RESPAWN';
              calloutTimer = 1.35;
            }
          } else if (ev.type === 'boost') {
            sound.playBoost();
          } else if (ev.type === 'biome-change' && ev.biome) {
            bannerText = BIOME_CONFIGS[ev.biome].name;
            bannerTimer = 2.6;
          }
        }

        const furthest = segments[segments.length - 1];
        if (furthest && car.z - furthest.zEnd < 185) {
          const nextSeg = generateTrackSegment(
            furthest.index + 1,
            furthest.zEnd,
            startBiomeRef.current,
            furthest.endY,
          );
          segments.push(nextSeg);
          const built = buildSegmentMesh(nextSeg, worldMats, sharedGeos);
          builtSegments.push(built);
          trackGroup.add(built.group);
        }
        while (segments.length > 10 && segments[0].zEnd > car.z + 28) {
          segments.shift();
          const old = builtSegments.shift();
          if (old) trackGroup.remove(old.group);
        }

        // Grounded energy sparks & glowing neon tire trails!
        if (car.grounded && car.crashTimer <= 0 && !car.gameOver) {
          dirtDustAccumulator += dt;
          if (dirtDustAccumulator >= 0.09) {
            dirtDustAccumulator = 0;
            const sparkCols =
              car.currentBiome === 'bamboo-rapids'
                ? [0x38e8ff, 0xc084fc]
                : car.currentBiome === 'onion-garden'
                  ? [0xf5b82e, 0xc084fc]
                  : [0xf5b82e, 0x38e8ff];
            particles.spawnBurst(car.x - 0.72, car.y + 0.14, car.z + 1.1, 1, sparkCols, 0.42, 0.45, false);
            particles.spawnBurst(car.x + 0.72, car.y + 0.14, car.z + 1.1, 1, sparkCols, 0.42, 0.45, false);
          }

          tireTrackAccumulator += dt;
          if (tireTrackAccumulator >= 0.042) {
            tireTrackAccumulator = 0;
            const rearTrackW = car.vehicleId === 'monster' ? 0.98 : 0.78;
            tireTracks.stamp(car.x - rearTrackW, car.y, car.z + 0.75, car.yaw, car.roll * 0.5);
            tireTracks.stamp(car.x + rearTrackW, car.y, car.z + 0.75, car.yaw, car.roll * 0.5);
          }

          if (car.driftIntensity > 0.32) {
            sparkAccumulator += dt;
            if (sparkAccumulator >= 0.045) {
              sparkAccumulator = 0;
              const sideSign = car.steerVisual >= 0 ? -1 : 1;
              particles.spawnBurst(
                car.x + sideSign * 0.85,
                car.y + 0.18,
                car.z + 0.95,
                3,
                [0xffc83d, 0x38e8ff, 0xffffff],
                0.95,
                0.55,
                false,
              );
            }
          }
        }

        particles.update(dt * car.timeScale);

        carRig.root.position.set(car.x, car.y, car.z);
        carRig.root.rotation.set(car.pitch, car.yaw, car.roll);

        carRig.bodyGroup.position.y = car.suspensionOffset;
        carRig.bodyGroup.rotation.set(car.trickAngleX, car.trickAngleY, car.trickAngleZ);

        for (let w = 0; w < 4; w++) {
          const comp = car.wheelCompression[w];
          carRig.wheelHubs[w].position.y = carRig.wheelBaseY[w] + comp * 0.65;
          const isLeft = w === 0 || w === 2;
          carRig.suspensionArms[w].rotation.z = (isLeft ? 1 : -1) * comp * 1.45;
        }

        const haloMat = carRig.respawnHalo.material as THREE.MeshBasicMaterial;
        if (car.invulnTimer > 0 && car.crashTimer <= 0) {
          haloMat.opacity = 0.5 + Math.sin(now * 0.02) * 0.24;
          carRig.respawnHalo.rotation.z += dt * 3.5;
          carRig.bodyGroup.visible = Math.floor(car.invulnTimer * 16) % 2 === 0;
        } else {
          haloMat.opacity = 0;
          carRig.bodyGroup.visible = true;
        }

        carRig.frontLeftPivot.rotation.y = -car.steerVisual * 0.44;
        carRig.frontRightPivot.rotation.y = -car.steerVisual * 0.44;
        for (const w of carRig.wheels) {
          w.rotation.x = -car.wheelSpin;
        }
        carRig.antennaPivot.rotation.x = car.antennaAngleX;
        carRig.antennaPivot.rotation.z = car.antennaAngleZ;

        const heightAboveRoad = Math.max(0, car.y);
        const shadowOpacity = car.grounded ? 0.76 : Math.max(0.08, 0.6 - heightAboveRoad * 0.11);
        (carRig.contactShadow.material as THREE.MeshBasicMaterial).opacity = shadowOpacity;
        carRig.contactShadow.position.y = car.grounded ? 0.03 : -heightAboveRoad + 0.03;

        const isBoosting = car.boostActiveTimer > 0 && car.boostCharge > 0 && car.crashTimer <= 0;
        const flameMat = carRig.boostGlowLeft.material as THREE.MeshBasicMaterial;
        flameMat.opacity = isBoosting ? 0.94 : 0;
        const targetBoostLight = isBoosting ? 5.2 : 1.5;
        carRig.boostLight.intensity += (targetBoostLight - carRig.boostLight.intensity) * (1 - Math.exp(-12 * dt));
        if (isBoosting) {
          const pulse = 0.88 + Math.sin(now * 0.055) * 0.3;
          carRig.boostGlowLeft.scale.set(1, pulse, 1);
          carRig.boostGlowRight.scale.set(1, pulse, 1);
        }

        if (cinematicPass) {
          // Velocity-based radial + lateral motion blur & subtle peak-speed chromatic split
          const blurParams = computeVelocityMotionBlur(
            car.speed,
            car.vx,
            isBoosting,
            !car.grounded,
            car.crashTimer > 0 || car.gameOver,
          );
          const blurLerp = 1 - Math.exp(-9 * dt);
          cinematicPass.uniforms.uMotionBlur.value +=
            (blurParams.strength - cinematicPass.uniforms.uMotionBlur.value) * blurLerp;
          cinematicPass.uniforms.uMotionLateral.value +=
            (blurParams.lateralX - cinematicPass.uniforms.uMotionLateral.value) * blurLerp;
          cinematicPass.uniforms.uChromatic.value +=
            (blurParams.chromatic - cinematicPass.uniforms.uChromatic.value) * blurLerp;
        }

        // Smooth Multiverse Dimension atmosphere, sky dome & colossal Celestial Watcher
        const cfg = BIOME_CONFIGS[car.currentBiome];
        const envLerp = 1 - Math.exp(-2.2 * dt);
        bgColor.lerp(_targetSky.setHex(cfg.skyColor), envLerp);
        fogColor.lerp(_targetFog.setHex(cfg.fogColor), envLerp);
        fog.color.copy(fogColor);
        fog.density += (cfg.fogDensity - fog.density) * envLerp;
        sunLight.color.lerp(_targetSun.setHex(cfg.sunColor), envLerp);
        sunLight.intensity += (cfg.sunIntensity - sunLight.intensity) * envLerp;
        hemiLight.color.lerp(_targetHemiSky.setHex(cfg.hemiSky), envLerp);
        hemiLight.groundColor.lerp(_targetHemiGround.setHex(cfg.hemiGround), envLerp);
        rimLight.color.lerp(_targetRim.setHex(RIM_LIGHT_BY_BIOME[car.currentBiome]), envLerp);

        skyDome.uniforms.uTopColor.value.lerp(
          _targetTop.setHex(SKY_TOP_BY_BIOME[car.currentBiome]),
          envLerp,
        );
        skyDome.uniforms.uHorizonColor.value.copy(bgColor);
        skyDome.uniforms.uAccentColor.value.lerp(
          _targetAccent.setHex(SKY_ACCENT_BY_BIOME[car.currentBiome]),
          envLerp,
        );
        skyDome.uniforms.uRiftColor.value.lerp(
          _targetRift.setHex(SKY_RIFT_BY_BIOME[car.currentBiome]),
          envLerp,
        );
        skyDome.mesh.position.set(car.x, car.y, car.z);
        cosmicWatcher.update(car.x, car.y, car.z, timeSec, car.currentBiome, dt);

        sunLight.position.set(car.x + 14, car.y + 26, car.z + 10);
        sunLight.target.position.set(car.x, car.y, car.z - 8);
        sunLight.target.updateMatrixWorld();

        rimLight.position.set(car.x - 14, car.y + 12, car.z - 22);
        rimLight.target.position.set(car.x, car.y + 1, car.z);
        rimLight.target.updateMatrixWorld();

        const shakeAmp = car.trauma * car.trauma * 0.34;
        const shakeX = (Math.random() - 0.5) * shakeAmp;
        const shakeY = (Math.random() - 0.5) * shakeAmp;

        // Centered behind-the-car chase camera with dramatic zoom-out on jumps (zero sideways turn!)
        const camPose = computeChaseCameraPose(car, isBoosting, shakeX, shakeY);
        _camDesired.set(camPose.posX, camPose.posY, camPose.posZ);
        const camDamp = 1 - Math.exp(-8.5 * dt);
        camera.position.lerp(_camDesired, camDamp);

        _camTarget.set(camPose.lookX, camPose.lookY, camPose.lookZ);
        camera.lookAt(_camTarget);
        camera.rotation.z += camPose.rollZ;

        camera.fov += (camPose.fov - camera.fov) * (1 - Math.exp(-6.2 * dt));
        camera.updateProjectionMatrix();

        sound.updateMotor(
          car.speed * 3.6,
          !car.grounded,
          !car.gameOver && car.crashTimer <= 0,
          car.timeScale,
        );

        hudAccumulator += dt;
        if (hudAccumulator >= 0.075 || car.gameOver || events.length > 0) {
          hudAccumulator = 0;
          pushHudSnapshot();
        }

        if (car.gameOver && !gameOverDispatched) {
          gameOverDispatched = true;
          sound.updateMotor(0, false, false, 1);
          callbacksRef.current.onGameOver({
            distanceMeters: Math.round(car.distanceMeters),
            score: Math.round(car.score),
            coins: car.coins,
            tricksLanded: car.tricksLanded,
            maxAirTime: Number(car.maxAirTime.toFixed(1)),
            signsSmashed: car.signsSmashed,
            jumpsCleared: car.jumpsCleared,
            biomeReached: car.currentBiome,
            vehicleId: car.vehicleId,
            reason: car.gameOverReason ?? 'hazard',
          });
        }
      } else {
        sound.updateMotor(0, false, false, 1);
      }

      if (activePhase !== 'studio') {
        if (composer && !isSoftwareGl && appliedQuality !== 'performance') {
          composer.render();
        } else {
          renderer.render(scene, camera);
        }
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('deviceorientation', handleDeviceOrientation);
      window.removeEventListener('blur', clearInputs);
      document.removeEventListener('visibilitychange', clearInputs);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      sound.dispose();
      cosmicWatcher.dispose();
      skyDome.dispose();
      particles.dispose();
      tireTracks.dispose();
      ambientDust.dispose();
      carRig.dispose();
      worldMats.dispose();
      sharedGeos.dispose();
      textures.dispose();
      envRT.dispose();
      msaaTarget?.dispose();
      composer?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [touchInputRef]);

  return (
    <div
      ref={mountRef}
      data-testid="tiny-ride-canvas"
      className="fixed inset-0 h-full w-full overflow-hidden game-surface"
      aria-label="Tiny Ride Multiverse 3D stunt track"
    />
  );
}
