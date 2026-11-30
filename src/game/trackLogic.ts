import type {
  BiomeConfig,
  BiomeId,
  CarInput,
  CarState,
  CollectibleDef,
  CollisionEvent,
  ObstacleDef,
  RampDef,
  SegmentFeature,
  StuntTrickKind,
  SurfaceSample,
  TrackSegment,
  VehicleConfig,
  VehicleId,
} from './types';

export const BIOME_ORDER: BiomeId[] = ['hollow-log', 'onion-garden', 'bamboo-rapids'];

export const VEHICLE_ORDER: VehicleId[] = ['roadster', 'buggy', 'monster'];

export const VEHICLE_CONFIGS: Record<VehicleId, VehicleConfig> = {
  roadster: {
    id: 'roadster',
    name: 'Mk-IX Arc Racer',
    shortName: 'Mk-IX Arc',
    role: 'Arc-Core Speed & Precision',
    speedBonus: 1.5,
    gripMultiplier: 1.05,
    jumpMultiplier: 1.0,
    flipSpeedMultiplier: 1.0,
    magnetRadius: 1.65,
    primaryHex: '#C81E2B',
    accentHex: '#F5B82E',
    stats: { speed: 9, grip: 8, stunt: 8 },
  },
  buggy: {
    id: 'buggy',
    name: 'Quantum Wasp',
    shortName: 'Quantum',
    role: 'Pym-Jump Air & Fast Flips',
    speedBonus: 2.2,
    gripMultiplier: 0.96,
    jumpMultiplier: 1.18,
    flipSpeedMultiplier: 1.32,
    magnetRadius: 1.75,
    primaryHex: '#6D28D9',
    accentHex: '#38E8FF',
    stats: { speed: 10, grip: 7, stunt: 10 },
  },
  monster: {
    id: 'monster',
    name: 'Vibranium Rhino',
    shortName: 'Vibranium',
    role: 'Kinetic Grip & Relic Magnet',
    speedBonus: 0.4,
    gripMultiplier: 1.28,
    jumpMultiplier: 1.06,
    flipSpeedMultiplier: 0.92,
    magnetRadius: 2.65,
    primaryHex: '#181A24',
    accentHex: '#B84DFF',
    stats: { speed: 7, grip: 10, stunt: 8 },
  },
};

export const BIOME_CONFIGS: Record<BiomeId, BiomeConfig> = {
  'hollow-log': {
    id: 'hollow-log',
    name: 'Sanctum Mirror Dimension',
    shortName: 'Mirror Realm',
    subtitle: 'Fractured kaleidoscopes & sling-ring portals',
    skyColor: 0x0c1022,
    fogColor: 0x0d1226,
    fogDensity: 0.0046,
    sunColor: 0xffd27a,
    sunIntensity: 2.55,
    hemiSky: 0x6ecbff,
    hemiGround: 0x1b1428,
    hemiIntensity: 1.15,
    accentHex: '#F5B82E',
  },
  'onion-garden': {
    id: 'onion-garden',
    name: 'Bifrost Cosmic Citadel',
    shortName: 'Bifrost Bridge',
    subtitle: 'Prismatic rainbow bridge & gilded spires',
    skyColor: 0x120b29,
    fogColor: 0x160f30,
    fogDensity: 0.0042,
    sunColor: 0xffe49e,
    sunIntensity: 2.65,
    hemiSky: 0x9f7aea,
    hemiGround: 0x1f1636,
    hemiIntensity: 1.2,
    accentHex: '#C084FC',
  },
  'bamboo-rapids': {
    id: 'bamboo-rapids',
    name: 'Subatomic Quantum Nexus',
    shortName: 'Quantum Realm',
    subtitle: 'Plasma rapids, crystal pylons & energy bridges',
    skyColor: 0x061624,
    fogColor: 0x071a2b,
    fogDensity: 0.0048,
    sunColor: 0x9cf4ff,
    sunIntensity: 2.5,
    hemiSky: 0x38e8ff,
    hemiGround: 0x0c1d2c,
    hemiIntensity: 1.2,
    accentHex: '#38E8FF',
  },
};

const SEGMENT_LENGTH = 36;
const DEFAULT_HALF_WIDTH = 4.6;
const GRAVITY = 28;
const SEGMENTS_PER_BIOME = 6;
const MAX_LIVES = 3;

function seededRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function getBiomeForSegmentIndex(index: number, startBiome: BiomeId): BiomeId {
  const startOffset = BIOME_ORDER.indexOf(startBiome);
  const biomeStep = Math.floor(index / SEGMENTS_PER_BIOME);
  return BIOME_ORDER[(startOffset + biomeStep) % BIOME_ORDER.length];
}

export function createInitialCarState(
  startBiome: BiomeId,
  vehicleId: VehicleId = 'roadster',
): CarState {
  const vCfg = VEHICLE_CONFIGS[vehicleId];
  return {
    vehicleId,
    x: 0,
    y: 0,
    z: -4,
    vx: 0,
    vy: 0,
    speed: 19 + vCfg.speedBonus * 0.4,
    baseMaxSpeed: 24 + vCfg.speedBonus,
    yaw: 0,
    pitch: 0,
    roll: 0,
    grounded: true,
    airTime: 0,
    currentJumpAir: 0,
    maxAirTime: 0,
    wheelSpin: 0,
    steerVisual: 0,
    wheelCompression: [0, 0, 0, 0],
    suspensionOffset: 0,
    suspensionVel: 0,
    antennaAngleX: 0,
    antennaAngleZ: 0,
    antennaVelX: 0,
    antennaVelZ: 0,
    boostCharge: 60,
    boostActiveTimer: 0,
    coyoteTimer: 0,
    invulnTimer: 0,
    hitstopTimer: 0,
    trauma: 0,
    timeScale: 1,
    stuntCamBlend: 0,
    activeTrick: null,
    trickProgress: 0,
    trickAngleX: 0,
    trickAngleY: 0,
    trickAngleZ: 0,
    tricksLanded: 0,
    lives: MAX_LIVES,
    maxLives: MAX_LIVES,
    crashTimer: 0,
    crashVelY: 0,
    crashSpinX: 0,
    crashSpinZ: 0,
    crashReason: null,
    respawnTimer: 0,
    respawnSafeZ: -4,
    driftIntensity: 0,
    distanceMeters: 0,
    score: 0,
    coins: 0,
    combo: 1,
    comboTimer: 0,
    signsSmashed: 0,
    jumpsCleared: 0,
    currentBiome: startBiome,
    gameOver: false,
    gameOverReason: null,
    lastRampId: null,
  };
}

function addCoinArc(
  collectibles: CollectibleDef[],
  prefix: string,
  x: number,
  zStart: number,
  zEnd: number,
  baseY: number,
  peakY: number,
  count: number,
): void {
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const cz = zStart + (zEnd - zStart) * t;
    const arc = Math.sin(t * Math.PI);
    collectibles.push({
      id: `${prefix}-coin-${i}`,
      kind: 'coin',
      x,
      y: baseY + 0.85 + arc * peakY,
      z: cz,
      radius: 0.72,
      collected: false,
    });
  }
}

export function generateTrackSegment(
  index: number,
  zStart: number,
  startBiome: BiomeId,
  prevEndY = 0,
): TrackSegment {
  const biome = getBiomeForSegmentIndex(index, startBiome);
  const localIdx = index % SEGMENTS_PER_BIOME;
  const zEnd = zStart - SEGMENT_LENGTH;
  const ramps: RampDef[] = [];
  const obstacles: ObstacleDef[] = [];
  const collectibles: CollectibleDef[] = [];

  let feature: SegmentFeature = 'log-tunnel';
  let halfWidth = DEFAULT_HALF_WIDTH;
  let gapStart: number | undefined;
  let gapEnd: number | undefined;
  let bridgeX: number | undefined;
  let bridgeHalfWidth: number | undefined;
  let halfPipeCurvature = 0;
  let isWetMud = biome === 'bamboo-rapids';
  let waterY: number | undefined;

  const baseY = prevEndY;
  const endY = prevEndY;

  // Segment 0: Welcoming opening stunt showcase (car survives first 5+ seconds with zero input!)
  if (index === 0) {
    feature =
      biome === 'hollow-log'
        ? 'log-tunnel'
        : biome === 'onion-garden'
          ? 'onion-straight'
          : 'bamboo-mud';
    ramps.push({
      id: `ramp-${index}-0`,
      x: 0,
      width: 3.6,
      zStart: zStart - 18,
      zEnd: zStart - 25,
      height: 1.35,
      launchVy: 11.2,
      speedBoost: 3.8,
      isBigJump: true,
    });
    // Inviting coin arc leading up the opening ramp + floating nitro ring ahead of the car!
    addCoinArc(collectibles, `seg-${index}`, 0, zStart - 19.5, zStart - 25.5, baseY + 0.55, 1.35, 3);
    collectibles.push({
      id: `seg-${index}-ring`,
      kind: 'nitro-ring',
      x: 0,
      y: baseY + 3.1,
      z: zStart - 29.5,
      radius: 2.1,
      collected: false,
    });
  } else if (biome === 'hollow-log') {
    const pattern: SegmentFeature[] = [
      'log-tunnel',
      'chasm-jump',
      'forest-clearing',
      'log-tunnel',
      'chasm-jump',
      'forest-clearing',
    ];
    feature = pattern[localIdx % pattern.length];

    if (feature === 'chasm-jump') {
      gapStart = zStart - 16.5;
      gapEnd = zStart - 26.5;
      ramps.push({
        id: `ramp-${index}-chasm`,
        x: 0,
        width: 4.8,
        zStart: zStart - 9.5,
        zEnd: zStart - 16.3,
        height: 1.65,
        launchVy: 14.0,
        speedBoost: 4.8,
        isBigJump: true,
      });
      collectibles.push({
        id: `seg-${index}-ring`,
        kind: 'nitro-ring',
        x: 0,
        y: baseY + 3.6,
        z: zStart - 21.5,
        radius: 2.2,
        collected: false,
      });
      addCoinArc(collectibles, `seg-${index}`, 0, zStart - 18, zStart - 25, baseY + 1.4, 2.2, 4);
    } else if (feature === 'forest-clearing') {
      halfWidth = 5.4;
      const side = seededRand(index * 3.1) > 0.5 ? 1 : -1;
      // Solid hazards: giant tree trunk + mossy boulder on alternate lanes
      obstacles.push({
        id: `obs-${index}-trunk`,
        kind: 'tree-trunk',
        x: side * 2.1,
        z: zStart - 14,
        width: 2.0,
        height: 6.5,
        destructible: false,
        smashed: false,
      });
      obstacles.push({
        id: `obs-${index}-boulder`,
        kind: 'boulder',
        x: -side * 1.9,
        z: zStart - 27,
        width: 2.1,
        height: 1.7,
        destructible: false,
        smashed: false,
      });
      obstacles.push({
        id: `obs-${index}-sign`,
        kind: 'arrow-sign',
        x: -side * 1.6,
        z: zStart - 14,
        width: 1.3,
        height: 1.8,
        destructible: true,
        smashed: false,
      });
      addCoinArc(collectibles, `seg-${index}`, -side * 2.0, zStart - 8, zStart - 20, baseY, 0, 4);
    } else {
      const rSide = seededRand(index * 5.7) > 0.5 ? 1 : -1;
      // Fallen timber log hazard on one side + smashable arrow sign + hop ramp
      obstacles.push({
        id: `obs-${index}-log`,
        kind: 'fallen-log',
        x: rSide * 2.35,
        z: zStart - 15,
        width: 2.3,
        height: 1.15,
        destructible: false,
        smashed: false,
      });
      obstacles.push({
        id: `obs-${index}-sign`,
        kind: 'arrow-sign',
        x: -rSide * 1.5,
        z: zStart - 15,
        width: 1.3,
        height: 1.8,
        destructible: true,
        smashed: false,
      });
      ramps.push({
        id: `ramp-${index}-hop`,
        x: -rSide * 0.7,
        width: 3.1,
        zStart: zStart - 22,
        zEnd: zStart - 28,
        height: 1.25,
        launchVy: 10.6,
        speedBoost: 3.2,
        isBigJump: false,
      });
      addCoinArc(collectibles, `seg-${index}`, -rSide * 0.7, zStart - 27, zStart - 33, baseY + 0.8, 1.5, 3);
    }
  } else if (biome === 'onion-garden') {
    const pattern: SegmentFeature[] = [
      'onion-straight',
      'brick-canal',
      'mud-halfpipe',
      'onion-straight',
      'brick-canal',
      'mud-halfpipe',
    ];
    feature = pattern[localIdx % pattern.length];

    if (feature === 'brick-canal') {
      halfWidth = 4.5;
      gapStart = zStart - 15.5;
      gapEnd = zStart - 26.0;
      waterY = baseY - 3.4;
      ramps.push({
        id: `ramp-${index}-canal`,
        x: 0,
        width: 5.0,
        zStart: zStart - 8.5,
        zEnd: zStart - 15.3,
        height: 1.7,
        launchVy: 14.3,
        speedBoost: 5.0,
        isBigJump: true,
      });
      collectibles.push({
        id: `seg-${index}-ring`,
        kind: 'nitro-ring',
        x: 0,
        y: baseY + 3.8,
        z: zStart - 20.8,
        radius: 2.2,
        collected: false,
      });
      addCoinArc(collectibles, `seg-${index}`, 0, zStart - 17, zStart - 25, baseY + 1.5, 2.1, 4);
      obstacles.push({
        id: `obs-${index}-barrier`,
        kind: 'road-barrier',
        x: seededRand(index * 7.3) > 0.5 ? 1.7 : -1.7,
        z: zStart - 31.5,
        width: 1.8,
        height: 1.3,
        destructible: true,
        smashed: false,
      });
    } else if (feature === 'mud-halfpipe') {
      halfWidth = 5.4;
      halfPipeCurvature = 0.085;
      const side = seededRand(index * 6.3) > 0.5 ? 1 : -1;
      // Deep mud pothole (side lane on opening lap, center lane later to force carving half-pipe banks!)
      obstacles.push({
        id: `obs-${index}-pit`,
        kind: 'pothole',
        x: index <= 2 ? side * 2.15 : 0,
        z: zStart - 19,
        width: 2.2,
        height: 0.4,
        destructible: false,
        smashed: false,
      });
      obstacles.push({
        id: `obs-${index}-sign-a`,
        kind: 'arrow-sign',
        x: -side * 2.2,
        z: zStart - 14,
        width: 1.3,
        height: 1.8,
        destructible: true,
        smashed: false,
      });
      addCoinArc(
        collectibles,
        `seg-${index}`,
        side * 2.6,
        zStart - 10,
        zStart - 28,
        baseY + halfPipeCurvature * 2.6 * 2.6,
        0.2,
        5,
      );
    } else {
      const bSide = seededRand(index * 9.1) > 0.5 ? 1 : -1;
      // Solid garden boulder + pothole hazard + smashable striped roadwork barrier
      obstacles.push({
        id: `obs-${index}-boulder`,
        kind: 'boulder',
        x: bSide * 2.0,
        z: zStart - 14,
        width: 2.0,
        height: 1.65,
        destructible: false,
        smashed: false,
      });
      obstacles.push({
        id: `obs-${index}-pit`,
        kind: 'pothole',
        x: -bSide * 1.9,
        z: zStart - 26,
        width: 2.2,
        height: 0.4,
        destructible: false,
        smashed: false,
      });
      obstacles.push({
        id: `obs-${index}-barrier-a`,
        kind: 'road-barrier',
        x: -bSide * 1.6,
        z: zStart - 14,
        width: 1.9,
        height: 1.3,
        destructible: true,
        smashed: false,
      });
      addCoinArc(collectibles, `seg-${index}`, bSide * 1.8, zStart - 20, zStart - 31, baseY, 0, 4);
    }
  } else {
    // Bamboo Forest & Muddy River Rapids
    isWetMud = true;
    const pattern: SegmentFeature[] = [
      'bamboo-mud',
      'rapids-jump',
      'plank-bridge',
      'bamboo-mud',
      'rapids-jump',
      'plank-bridge',
    ];
    feature = pattern[localIdx % pattern.length];

    if (feature === 'rapids-jump') {
      halfWidth = 4.6;
      gapStart = zStart - 15.0;
      gapEnd = zStart - 26.5;
      waterY = baseY - 2.6;
      ramps.push({
        id: `ramp-${index}-rapids`,
        x: 0,
        width: 5.2,
        zStart: zStart - 8.2,
        zEnd: zStart - 14.8,
        height: 1.8,
        launchVy: 14.6,
        speedBoost: 5.2,
        isBigJump: true,
      });
      collectibles.push({
        id: `seg-${index}-ring`,
        kind: 'nitro-ring',
        x: 0,
        y: baseY + 3.9,
        z: zStart - 20.5,
        radius: 2.25,
        collected: false,
      });
      addCoinArc(collectibles, `seg-${index}`, 0, zStart - 16.5, zStart - 25, baseY + 1.6, 2.3, 4);
      obstacles.push({
        id: `obs-${index}-sign-rapids`,
        kind: 'arrow-sign',
        x: seededRand(index * 4.3) > 0.5 ? 1.3 : -1.3,
        z: zStart - 31.5,
        width: 1.3,
        height: 1.8,
        destructible: true,
        smashed: false,
      });
    } else if (feature === 'plank-bridge') {
      halfWidth = 4.6;
      gapStart = zStart - 11.0;
      gapEnd = zStart - 26.0;
      waterY = baseY - 2.4;
      bridgeX = 0;
      bridgeHalfWidth = 2.15;
      addCoinArc(collectibles, `seg-${index}`, 0, zStart - 12, zStart - 25, baseY, 0, 5);
      obstacles.push({
        id: `obs-${index}-boulder-end`,
        kind: 'boulder',
        x: seededRand(index * 2.9) > 0.5 ? 2.2 : -2.2,
        z: zStart - 31.5,
        width: 1.9,
        height: 1.6,
        destructible: false,
        smashed: false,
      });
    } else {
      halfWidth = 5.0;
      const side = seededRand(index * 8.1) > 0.5 ? 1 : -1;
      // Fallen wet bamboo log + river boulder + smashable directional signs
      obstacles.push({
        id: `obs-${index}-log`,
        kind: 'fallen-log',
        x: side * 2.35,
        z: zStart - 13,
        width: 2.3,
        height: 1.15,
        destructible: false,
        smashed: false,
      });
      obstacles.push({
        id: `obs-${index}-boulder`,
        kind: 'boulder',
        x: -side * 2.0,
        z: zStart - 26,
        width: 2.0,
        height: 1.65,
        destructible: false,
        smashed: false,
      });
      obstacles.push({
        id: `obs-${index}-sign-1`,
        kind: 'arrow-sign',
        x: -side * 1.6,
        z: zStart - 13,
        width: 1.3,
        height: 1.8,
        destructible: true,
        smashed: false,
      });
      obstacles.push({
        id: `obs-${index}-sign-2`,
        kind: 'arrow-sign',
        x: side * 1.5,
        z: zStart - 26,
        width: 1.3,
        height: 1.8,
        destructible: true,
        smashed: false,
      });
      addCoinArc(collectibles, `seg-${index}`, -side * 1.6, zStart - 7, zStart - 18, baseY, 0, 4);
    }
  }

  return {
    index,
    biome,
    feature,
    zStart,
    zEnd,
    length: SEGMENT_LENGTH,
    halfWidth,
    baseY,
    endY,
    gapStart,
    gapEnd,
    bridgeX,
    bridgeHalfWidth,
    halfPipeCurvature,
    isWetMud,
    waterY,
    ramps,
    obstacles,
    collectibles,
  };
}

export function generateInitialTrack(startBiome: BiomeId, count = 8): TrackSegment[] {
  const segments: TrackSegment[] = [];
  let zCursor = 12;
  let yCursor = 0;
  for (let i = 0; i < count; i++) {
    const seg = generateTrackSegment(i, zCursor, startBiome, yCursor);
    segments.push(seg);
    zCursor = seg.zEnd;
    yCursor = seg.endY;
  }
  return segments;
}

export function sampleTrackSurface(segments: TrackSegment[], x: number, z: number): SurfaceSample {
  let seg = segments[0];
  for (let i = 0; i < segments.length; i++) {
    const s = segments[i];
    if (z <= s.zStart + 0.001 && z >= s.zEnd - 0.001) {
      seg = s;
      break;
    }
  }

  if (!seg) {
    return {
      groundY: 0,
      slopeZ: 0,
      bankAngle: 0,
      isGap: false,
      isWater: false,
      isWetMud: false,
      onRamp: null,
      biome: 'hollow-log',
      halfWidth: DEFAULT_HALF_WIDTH,
      segmentIndex: 0,
    };
  }

  const t = Math.max(0, Math.min(1, (seg.zStart - z) / seg.length));
  let groundY = seg.baseY + (seg.endY - seg.baseY) * t;
  let slopeZ = (seg.endY - seg.baseY) / seg.length;
  let bankAngle = 0;

  if (seg.halfPipeCurvature > 0) {
    const clampedX = Math.max(-seg.halfWidth, Math.min(seg.halfWidth, x));
    groundY += seg.halfPipeCurvature * clampedX * clampedX;
    bankAngle = Math.atan(2 * seg.halfPipeCurvature * clampedX);
  }

  let isGap = false;
  let isWater = false;
  if (seg.gapStart !== undefined && seg.gapEnd !== undefined) {
    if (z < seg.gapStart && z > seg.gapEnd) {
      const onBridge =
        seg.bridgeX !== undefined &&
        seg.bridgeHalfWidth !== undefined &&
        Math.abs(x - seg.bridgeX) <= seg.bridgeHalfWidth;
      if (!onBridge) {
        isGap = true;
        isWater = seg.waterY !== undefined;
        groundY = seg.waterY !== undefined ? seg.waterY - 4 : seg.baseY - 12;
      }
    }
  }

  let onRamp: RampDef | null = null;
  for (let i = 0; i < seg.ramps.length; i++) {
    const ramp = seg.ramps[i];
    if (
      z <= ramp.zStart &&
      z >= ramp.zEnd &&
      Math.abs(x - ramp.x) <= ramp.width * 0.5 + 0.45
    ) {
      const rampLen = Math.max(0.1, ramp.zStart - ramp.zEnd);
      const rt = Math.max(0, Math.min(1, (ramp.zStart - z) / rampLen));
      const rampY = seg.baseY + rt * ramp.height;
      if (rampY >= groundY - 0.1) {
        groundY = rampY;
        slopeZ = ramp.height / rampLen;
        onRamp = ramp;
        isGap = false;
      }
    }
  }

  return {
    groundY,
    slopeZ,
    bankAngle,
    isGap,
    isWater,
    isWetMud: seg.isWetMud,
    onRamp,
    biome: seg.biome,
    halfWidth: seg.halfWidth,
    segmentIndex: seg.index,
  };
}

/** Finds a guaranteed safe solid Z coordinate ahead of a crash or pitfall for air-drop respawn */
function findSafeRespawnZ(segments: TrackSegment[], currentZ: number): number {
  let targetZ = currentZ - 2.0;
  for (const seg of segments) {
    if (targetZ <= seg.zStart && targetZ >= seg.zEnd) {
      if (seg.gapStart !== undefined && seg.gapEnd !== undefined) {
        if (targetZ <= seg.gapStart + 1.5 && targetZ >= seg.gapEnd - 1.5) {
          return seg.gapEnd - 2.8;
        }
      }
      return targetZ;
    }
  }
  return targetZ;
}

function triggerLifeLoss(
  car: CarState,
  segments: TrackSegment[],
  reason: 'chasm' | 'hazard',
  isWater: boolean,
  events: CollisionEvent[],
  obstacleId?: string,
): void {
  car.lives = Math.max(0, car.lives - 1);
  car.combo = 1;
  car.comboTimer = 0;
  car.activeTrick = null;
  car.trickProgress = 0;
  car.timeScale = 1;
  car.stuntCamBlend = 0;
  car.trauma = 1.0;
  car.hitstopTimer = 0.065;
  car.crashTimer = car.lives === 0 ? 0.82 : 0.72;
  car.crashReason = reason;
  car.crashVelY = reason === 'chasm' ? 3.5 : 8.8;
  car.crashSpinX = (Math.random() > 0.5 ? 1 : -1) * 7.5;
  car.crashSpinZ = (car.vx >= 0 ? -1 : 1) * 9.2;
  car.respawnSafeZ = findSafeRespawnZ(segments, car.z);

  const label =
    car.lives === 0
      ? 'WRECKED · NO LIVES LEFT'
      : car.lives === 1
        ? 'FINAL LIFE!'
        : `${car.lives} LIVES LEFT`;

  events.push({
    type: reason === 'chasm' ? 'life-lost-fall' : 'life-lost-crash',
    x: car.x,
    y: car.y + 0.5,
    z: car.z,
    intensity: 1,
    obstacleId,
    label,
    isWater,
  });
}

export function stepCarPhysics(
  car: CarState,
  input: CarInput,
  segments: TrackSegment[],
  rawDt: number,
): CollisionEvent[] {
  const events: CollisionEvent[] = [];
  if (car.gameOver) return events;

  const realDt = Math.min(Math.max(rawDt, 0.001), 0.05);
  const vCfg = VEHICLE_CONFIGS[car.vehicleId];

  // 1. Hitstop impact freeze
  if (car.hitstopTimer > 0) {
    car.hitstopTimer = Math.max(0, car.hitstopTimer - realDt);
    return events;
  }

  car.trauma = Math.max(0, car.trauma - realDt * 1.75);

  // 2. Tumbling 3D Crash Wreck Phase (runs on realDt for crisp drama)
  if (car.crashTimer > 0) {
    car.crashTimer = Math.max(0, car.crashTimer - realDt);
    car.speed = Math.max(0, car.speed - 24 * realDt);
    car.z -= car.speed * 0.35 * realDt;
    car.crashVelY -= 24 * realDt;
    car.y += car.crashVelY * realDt;
    if (car.crashReason === 'hazard' && car.y < 0) {
      car.y = 0;
      car.crashVelY = Math.abs(car.crashVelY) * 0.42;
    }
    car.pitch += car.crashSpinX * realDt;
    car.roll += car.crashSpinZ * realDt;

    if (car.crashTimer <= 0) {
      if (car.lives <= 0) {
        car.gameOver = true;
        car.gameOverReason = car.crashReason ?? 'hazard';
        return events;
      }
      // Air-Drop Respawn onto nearest clear safe track lane!
      car.x = 0;
      car.z = car.respawnSafeZ;
      const safeSurface = sampleTrackSurface(segments, 0, car.z);
      car.y = safeSurface.groundY + 3.0;
      car.vx = 0;
      car.vy = -4.0;
      car.speed = 18 + vCfg.speedBonus * 0.4;
      car.pitch = 0;
      car.roll = 0;
      car.yaw = 0;
      car.trickAngleX = 0;
      car.trickAngleY = 0;
      car.trickAngleZ = 0;
      car.grounded = false;
      car.invulnTimer = 2.1;
      car.respawnTimer = 0.55;
      car.crashReason = null;
      events.push({
        type: 'respawn',
        x: car.x,
        y: car.y,
        z: car.z,
        intensity: 0.7,
        label: 'AIR-DROP RESPAWN',
      });
    }
    return events;
  }

  // 3. Cinematic Slow-Mo Bullet-Time near high jump apex
  const inHeroAir = !car.grounded && car.y > 1.8 && car.currentJumpAir > 0.14 && car.currentJumpAir < 0.85;
  const targetTimeScale = inHeroAir ? 0.62 : 1.0;
  car.timeScale += (targetTimeScale - car.timeScale) * Math.min(1, 9 * realDt);
  const targetStuntCam = inHeroAir ? 1.0 : 0.0;
  car.stuntCamBlend += (targetStuntCam - car.stuntCamBlend) * Math.min(1, 6.5 * realDt);

  const dt = realDt * car.timeScale;

  car.invulnTimer = Math.max(0, car.invulnTimer - realDt);
  car.respawnTimer = Math.max(0, car.respawnTimer - realDt);

  if (car.comboTimer > 0) {
    car.comboTimer -= realDt;
    if (car.comboTimer <= 0) {
      car.combo = 1;
    }
  }

  // Progressive speed ramp scaled by chosen vehicle
  const distanceRamp = Math.min(11, car.distanceMeters / 150);
  car.baseMaxSpeed = 24 + vCfg.speedBonus + distanceRamp;

  // Mid-Air Stunt Trick Trigger (Boost/Space or Trick tap while airborne!)
  const wantsTrick = (input.justBoosted || input.justTrick) && !car.grounded && car.y > 0.9 && !car.activeTrick;
  if (wantsTrick) {
    const trickKind: StuntTrickKind =
      input.steer < -0.25 || input.steer > 0.25
        ? 'BARREL ROLL'
        : car.vy > 1.5
          ? 'FRONT FLIP'
          : 'TAIL WHIP';
    car.activeTrick = trickKind;
    car.trickProgress = 0;
    car.tricksLanded += 1;
    car.combo = Math.min(10, car.combo + 1);
    car.comboTimer = 4.8;
    const bonus = trickKind === 'FRONT FLIP' ? 300 : 250;
    car.score += bonus * car.combo;
    car.boostCharge = Math.min(100, car.boostCharge + 30);
    events.push({
      type: 'stunt-trick',
      x: car.x,
      y: car.y,
      z: car.z,
      intensity: 1,
      label: `${trickKind} +${bonus * car.combo}`,
    });
  }

  // Boost activation (on ground or mid-air thrust)
  if ((input.boost || input.justBoosted) && car.boostCharge > 10) {
    if (car.boostActiveTimer <= 0) {
      events.push({ type: 'boost', x: car.x, y: car.y, z: car.z, intensity: 1 });
    }
    car.boostActiveTimer = Math.max(car.boostActiveTimer, 0.2);
  }

  const isBoosting = car.boostActiveTimer > 0 && car.boostCharge > 0;
  if (isBoosting) {
    car.boostActiveTimer = Math.max(0, car.boostActiveTimer - realDt);
    car.boostCharge = Math.max(0, car.boostCharge - 34 * realDt);
  } else {
    car.boostCharge = Math.min(100, car.boostCharge + 8.5 * realDt);
  }

  const surfaceBefore = sampleTrackSurface(segments, car.x, car.z);

  if (surfaceBefore.biome !== car.currentBiome) {
    car.currentBiome = surfaceBefore.biome;
    events.push({
      type: 'biome-change',
      x: car.x,
      y: car.y,
      z: car.z,
      intensity: 1,
      biome: surfaceBefore.biome,
    });
  }

  // Wet mud slows roadster slightly, while Monster RC grips straight through!
  const mudFactor = surfaceBefore.isWetMud && car.grounded ? (car.vehicleId === 'monster' ? 0.99 : 0.94) : 1.0;
  const targetSpeed = (isBoosting ? car.baseMaxSpeed + 10.5 : car.baseMaxSpeed) * mudFactor;
  const accelRate = isBoosting ? 18 : 9.5;
  car.speed += (targetSpeed - car.speed) * Math.min(1, accelRate * dt);

  // Lateral steering scaled by vehicle grip
  const steerGrip = (car.grounded ? (surfaceBefore.isWetMud ? 9.5 : 13.5) : 5.6) * vCfg.gripMultiplier;
  const maxLateralSpeed = (car.grounded ? 11.8 : 6.5) * Math.sqrt(vCfg.gripMultiplier);
  const targetVx = input.steer * maxLateralSpeed;
  car.vx += (targetVx - car.vx) * Math.min(1, steerGrip * dt);

  if (car.grounded && Math.abs(surfaceBefore.bankAngle) > 0.01) {
    car.vx -= Math.sin(surfaceBefore.bankAngle) * 7.5 * dt;
  }

  // Track drift intensity for sparks & dark tire ribbons
  const rawDrift =
    car.grounded && Math.abs(input.steer) > 0.35 && car.speed > 18
      ? Math.min(1, (Math.abs(car.vx) / 10) * (surfaceBefore.isWetMud ? 1.2 : 0.9))
      : 0;
  car.driftIntensity += (rawDrift - car.driftIntensity) * Math.min(1, 10 * dt);

  car.x += car.vx * dt;
  const maxAllowedX = surfaceBefore.halfWidth - 0.85;
  if (car.x > maxAllowedX) {
    car.x = maxAllowedX;
    car.vx = Math.min(0, car.vx * -0.25);
  } else if (car.x < -maxAllowedX) {
    car.x = -maxAllowedX;
    car.vx = Math.max(0, car.vx * -0.25);
  }

  const dz = car.speed * dt;
  car.z -= dz;
  car.distanceMeters += dz;
  car.score += dz * 1.4 * car.combo;

  const surface = sampleTrackSurface(segments, car.x, car.z);

  // Ramp launch detection
  if (surface.onRamp && car.grounded) {
    const ramp = surface.onRamp;
    const rampLen = Math.max(0.1, ramp.zStart - ramp.zEnd);
    const rt = (ramp.zStart - car.z) / rampLen;
    if (rt >= 0.72 && car.lastRampId !== ramp.id) {
      car.lastRampId = ramp.id;
      car.vy = (ramp.launchVy + (isBoosting ? 2.4 : 0)) * vCfg.jumpMultiplier;
      car.speed = Math.min(car.baseMaxSpeed + 14, car.speed + ramp.speedBoost);
      car.grounded = false;
      car.y = Math.max(car.y, surface.groundY + 0.16);
      car.boostCharge = Math.min(100, car.boostCharge + 18);
      car.jumpsCleared += 1;
      car.score += 120 * car.combo;
      events.push({
        type: 'ramp-launch',
        x: car.x,
        y: car.y,
        z: car.z,
        intensity: ramp.isBigJump ? 1 : 0.7,
      });
    }
  }

  // Vertical physics & grounding
  const wasGrounded = car.grounded;
  if (car.grounded) {
    if (surface.isGap) {
      car.grounded = false;
      car.coyoteTimer = 0.1;
      if (car.vy < 1.5 && surfaceBefore.onRamp) {
        car.vy = surfaceBefore.onRamp.launchVy * 0.92 * vCfg.jumpMultiplier;
      }
    } else if (car.y > surface.groundY + 0.35 && car.vy > 0) {
      car.grounded = false;
    } else {
      car.y = surface.groundY;
      car.vy = 0;
    }
  }

  if (!car.grounded) {
    car.coyoteTimer = Math.max(0, car.coyoteTimer - dt);
    car.vy -= GRAVITY * dt;
    car.y += car.vy * dt;
    car.currentJumpAir += dt;
    car.airTime += dt;
    if (car.currentJumpAir > car.maxAirTime) {
      car.maxAirTime = car.currentJumpAir;
    }

    // Advance active mid-air stunt flip animation
    if (car.activeTrick) {
      car.trickProgress = Math.min(1, car.trickProgress + realDt * 2.15 * vCfg.flipSpeedMultiplier);
      const ease = car.trickProgress * car.trickProgress * (3 - 2 * car.trickProgress);
      if (car.activeTrick === 'BARREL ROLL') {
        car.trickAngleZ = ease * Math.PI * 2;
      } else if (car.activeTrick === 'FRONT FLIP') {
        car.trickAngleX = -ease * Math.PI * 2;
      } else {
        car.trickAngleY = Math.sin(ease * Math.PI) * 1.45;
      }
      if (car.trickProgress >= 1) {
        car.activeTrick = null;
        car.trickAngleX = 0;
        car.trickAngleY = 0;
        car.trickAngleZ = 0;
      }
    }

    // Landing on solid track
    if (!surface.isGap && car.vy <= 0 && car.y <= surface.groundY + 0.08) {
      const impactStrength = Math.min(1, Math.abs(car.vy) / 18);
      car.y = surface.groundY;
      car.vy = 0;
      car.grounded = true;
      car.activeTrick = null;
      car.trickAngleX = 0;
      car.trickAngleY = 0;
      car.trickAngleZ = 0;
      car.suspensionVel -= impactStrength * 5.2;
      if (!wasGrounded && car.currentJumpAir > 0.2) {
        car.score += Math.round(car.currentJumpAir * 95 * car.combo);
        events.push({
          type: 'land',
          x: car.x,
          y: car.y,
          z: car.z,
          intensity: impactStrength,
        });
      }
      car.currentJumpAir = 0;
    }

    // Falling into chasm or white-water rapids costs 1 life (and respawns if lives > 0)
    if (car.y < -3.0) {
      triggerLifeLoss(car, segments, 'chasm', surface.isWater, events);
      return events;
    }
  } else {
    // Smoothly settle any residual trick angles on ground
    car.trickAngleX *= Math.exp(-14 * dt);
    car.trickAngleY *= Math.exp(-14 * dt);
    car.trickAngleZ *= Math.exp(-14 * dt);
  }

  // Collectible Coins & Nitro Rings
  for (let s = 0; s < segments.length; s++) {
    const seg = segments[s];
    if (car.z > seg.zStart + 3 || car.z < seg.zEnd - 3) continue;
    for (let c = 0; c < seg.collectibles.length; c++) {
      const item = seg.collectibles[c];
      if (item.collected) continue;
      const dx = car.x - item.x;
      const dy = car.y + 0.65 - item.y;
      const dzItem = car.z - item.z;
      const pickupRad = item.kind === 'nitro-ring' ? item.radius + 0.65 : vCfg.magnetRadius;
      if (dx * dx + dy * dy + dzItem * dzItem <= pickupRad * pickupRad) {
        item.collected = true;
        if (item.kind === 'coin') {
          car.coins += 1;
          car.score += 50 * car.combo;
          car.boostCharge = Math.min(100, car.boostCharge + 4);
          events.push({
            type: 'coin',
            x: item.x,
            y: item.y,
            z: item.z,
            intensity: 0.6,
            collectibleId: item.id,
          });
        } else {
          // Nitro Ring aerial surge!
          car.boostCharge = Math.min(100, car.boostCharge + 45);
          car.boostActiveTimer = Math.max(car.boostActiveTimer, 0.95);
          car.combo = Math.min(10, car.combo + 1);
          car.comboTimer = 4.8;
          car.score += 200 * car.combo;
          car.trauma = Math.min(1, car.trauma + 0.25);
          events.push({
            type: 'nitro-ring',
            x: item.x,
            y: item.y,
            z: item.z,
            intensity: 1,
            collectibleId: item.id,
            label: `NITRO RING +${200 * car.combo}`,
          });
        }
      }
    }
  }

  // Obstacles, Potholes & Destructible Signs
  for (let s = 0; s < segments.length; s++) {
    const seg = segments[s];
    if (car.z > seg.zStart + 2 || car.z < seg.zEnd - 2) continue;
    for (let o = 0; o < seg.obstacles.length; o++) {
      const obs = seg.obstacles[o];
      if (obs.smashed) continue;
      const dx = Math.abs(car.x - obs.x);
      const dzObs = Math.abs(car.z - obs.z);
      const hitW = obs.width * 0.5 + 0.72;
      const hitZ = obs.kind === 'pothole' ? 1.15 : 1.25;

      // Pothole only hits grounded cars; tall obstacles can be jumped cleanly over
      const verticalHit =
        obs.kind === 'pothole'
          ? car.grounded && car.y <= seg.baseY + 0.35
          : car.y < seg.baseY + obs.height * 0.85;

      if (dx < hitW && dzObs < hitZ && verticalHit) {
        if (obs.destructible) {
          obs.smashed = true;
          car.signsSmashed += 1;
          car.combo = Math.min(10, car.combo + 1);
          car.comboTimer = 4.4;
          car.score += 90 * car.combo;
          car.boostCharge = Math.min(100, car.boostCharge + 14);
          car.trauma = Math.min(1, car.trauma + 0.32);
          car.hitstopTimer = 0.032;
          events.push({
            type: 'smash-sign',
            x: obs.x,
            y: car.y + 0.6,
            z: obs.z,
            intensity: 0.75,
            obstacleId: obs.id,
          });
        } else if (car.invulnTimer <= 0) {
          // Solid hazard crash -> Lose 1 of 3 Lives + Cinematic Crash Tumble + Respawn!
          obs.smashed = true; // Prevent re-colliding with same hazard after respawn
          triggerLifeLoss(car, segments, obs.kind === 'pothole' ? 'chasm' : 'hazard', false, events, obs.id);
          return events;
        }
      }
    }
  }

  // Secondary spring kinematics & independent 4-wheel suspension travel
  const dampFactor = 1 - Math.exp(-10 * dt);
  car.steerVisual += (input.steer - car.steerVisual) * dampFactor;
  car.wheelSpin += car.speed * dt * 2.15;

  const targetPitch = car.grounded
    ? Math.atan(surface.slopeZ)
    : Math.max(-0.42, Math.min(0.45, car.vy * 0.034));
  car.pitch += (targetPitch - car.pitch) * (1 - Math.exp(-9 * dt));

  const targetRoll = -car.steerVisual * 0.2 + surface.bankAngle * 0.85;
  car.roll += (targetRoll - car.roll) * (1 - Math.exp(-11 * dt));

  const targetYaw = -car.vx * 0.026;
  car.yaw += (targetYaw - car.yaw) * (1 - Math.exp(-12 * dt));

  const suspAccel = -88 * car.suspensionOffset - 10.5 * car.suspensionVel;
  car.suspensionVel += suspAccel * dt;
  car.suspensionOffset += car.suspensionVel * dt;
  car.suspensionOffset = Math.max(-0.26, Math.min(0.26, car.suspensionOffset));

  // Compute independent 4-wheel compression [FL, FR, RL, RR] with road-ripple bump & steering weight transfer
  const ripple = car.grounded ? Math.sin(car.z * 2.4) * 0.035 : -0.14;
  const rippleR = car.grounded ? Math.cos(car.z * 2.6 + 1.1) * 0.035 : -0.14;
  const rollWeight = car.steerVisual * 0.065;
  const pitchWeight = isBoosting ? 0.06 : 0;
  car.wheelCompression[0] = car.suspensionOffset + ripple - rollWeight - pitchWeight;
  car.wheelCompression[1] = car.suspensionOffset + rippleR + rollWeight - pitchWeight;
  car.wheelCompression[2] = car.suspensionOffset - ripple - rollWeight + pitchWeight;
  car.wheelCompression[3] = car.suspensionOffset - rippleR + rollWeight + pitchWeight;

  // Rear-right red antenna spring wobble
  const targetAntZ = -car.vx * 0.05;
  const targetAntX = Math.min(0.48, car.speed * 0.014) + (car.grounded ? 0 : -car.vy * 0.022);
  car.antennaVelZ += ((targetAntZ - car.antennaAngleZ) * 44 - car.antennaVelZ * 5.0) * dt;
  car.antennaVelX += ((targetAntX - car.antennaAngleX) * 44 - car.antennaVelX * 5.0) * dt;
  car.antennaAngleZ = Math.max(-0.62, Math.min(0.62, car.antennaAngleZ + car.antennaVelZ * dt));
  car.antennaAngleX = Math.max(-0.55, Math.min(0.68, car.antennaAngleX + car.antennaVelX * dt));

  return events;
}
