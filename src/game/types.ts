export type BiomeId = 'hollow-log' | 'onion-garden' | 'bamboo-rapids';

export type VehicleId = 'roadster' | 'buggy' | 'monster';

export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover' | 'studio';

export interface VehicleConfig {
  id: VehicleId;
  name: string;
  shortName: string;
  role: string;
  speedBonus: number; // m/s delta
  gripMultiplier: number;
  jumpMultiplier: number;
  flipSpeedMultiplier: number;
  magnetRadius: number;
  primaryHex: string;
  accentHex: string;
  stats: {
    speed: number; // 1..10
    grip: number;
    stunt: number;
  };
}

export interface BiomeConfig {
  id: BiomeId;
  name: string;
  shortName: string;
  subtitle: string;
  skyColor: number;
  fogColor: number;
  fogDensity: number;
  sunColor: number;
  sunIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  accentHex: string;
}

export interface RampDef {
  id: string;
  x: number;
  width: number;
  zStart: number;
  zEnd: number;
  height: number;
  launchVy: number;
  speedBoost: number;
  isBigJump?: boolean;
}

export type ObstacleKind =
  | 'tree-trunk'
  | 'boulder'
  | 'fallen-log'
  | 'pothole'
  | 'road-barrier'
  | 'arrow-sign';

export interface ObstacleDef {
  id: string;
  kind: ObstacleKind;
  x: number;
  z: number;
  width: number;
  height: number;
  destructible: boolean;
  smashed: boolean;
}

export type CollectibleKind = 'coin' | 'nitro-ring';

export interface CollectibleDef {
  id: string;
  kind: CollectibleKind;
  x: number;
  y: number;
  z: number;
  radius: number;
  collected: boolean;
}

export type SegmentFeature =
  | 'log-tunnel'
  | 'chasm-jump'
  | 'forest-clearing'
  | 'onion-straight'
  | 'brick-canal'
  | 'mud-halfpipe'
  | 'bamboo-mud'
  | 'rapids-jump'
  | 'plank-bridge';

export interface TrackSegment {
  index: number;
  biome: BiomeId;
  feature: SegmentFeature;
  zStart: number;
  zEnd: number;
  length: number;
  halfWidth: number;
  baseY: number;
  endY: number;
  gapStart?: number;
  gapEnd?: number;
  bridgeX?: number;
  bridgeHalfWidth?: number;
  halfPipeCurvature: number;
  isWetMud: boolean;
  waterY?: number;
  ramps: RampDef[];
  obstacles: ObstacleDef[];
  collectibles: CollectibleDef[];
}

export interface SurfaceSample {
  groundY: number;
  slopeZ: number;
  bankAngle: number;
  isGap: boolean;
  isWater: boolean;
  isWetMud: boolean;
  onRamp: RampDef | null;
  biome: BiomeId;
  halfWidth: number;
  segmentIndex: number;
}

export interface CarInput {
  steer: number;
  boost: boolean;
  justBoosted: boolean;
  justTrick?: boolean;
}

export type StuntTrickKind = 'BARREL ROLL' | 'FRONT FLIP' | 'TAIL WHIP';

export interface CarState {
  vehicleId: VehicleId;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  speed: number;
  baseMaxSpeed: number;
  yaw: number;
  pitch: number;
  roll: number;
  grounded: boolean;
  airTime: number;
  currentJumpAir: number;
  maxAirTime: number;
  wheelSpin: number;
  steerVisual: number;
  /** Independent 4-wheel suspension offsets [FL, FR, RL, RR] */
  wheelCompression: [number, number, number, number];
  suspensionOffset: number;
  suspensionVel: number;
  antennaAngleX: number;
  antennaAngleZ: number;
  antennaVelX: number;
  antennaVelZ: number;
  boostCharge: number;
  boostActiveTimer: number;
  coyoteTimer: number;
  invulnTimer: number;
  hitstopTimer: number;
  trauma: number;
  /** Dynamic time scale (dips to 0.58 during cinematic stunt jump apex) */
  timeScale: number;
  stuntCamBlend: number;
  /** Mid-air trick animation state */
  activeTrick: StuntTrickKind | null;
  trickProgress: number; // 0..1
  trickAngleX: number;
  trickAngleY: number;
  trickAngleZ: number;
  tricksLanded: number;
  /** Crash tumble & air-drop respawn state (3-life system) */
  lives: number;
  maxLives: number;
  crashTimer: number;
  crashVelY: number;
  crashSpinX: number;
  crashSpinZ: number;
  crashReason: 'chasm' | 'hazard' | null;
  respawnTimer: number;
  respawnSafeZ: number;
  /** Drifting intensity 0..1 for sparks & tire ribbons */
  driftIntensity: number;
  distanceMeters: number;
  score: number;
  coins: number;
  combo: number;
  comboTimer: number;
  signsSmashed: number;
  jumpsCleared: number;
  currentBiome: BiomeId;
  gameOver: boolean;
  gameOverReason: 'chasm' | 'hazard' | null;
  lastRampId: string | null;
}

export interface CollisionEvent {
  type:
    | 'ramp-launch'
    | 'land'
    | 'smash-sign'
    | 'life-lost-crash'
    | 'life-lost-fall'
    | 'respawn'
    | 'boost'
    | 'coin'
    | 'nitro-ring'
    | 'stunt-trick'
    | 'biome-change';
  x: number;
  y: number;
  z: number;
  intensity: number;
  obstacleId?: string;
  collectibleId?: string;
  biome?: BiomeId;
  label?: string;
  isWater?: boolean;
}

export interface HudSnapshot {
  speedKmh: number;
  distanceMeters: number;
  score: number;
  coins: number;
  combo: number;
  boostCharge: number;
  lives: number;
  maxLives: number;
  signsSmashed: number;
  tricksLanded: number;
  maxAirTime: number;
  biome: BiomeId;
  biomeName: string;
  isAirborne: boolean;
  isBoosting: boolean;
  isSlowMo: boolean;
  isCrashing: boolean;
  speedLinesOpacity: number;
  bannerText: string | null;
  calloutText: string | null;
}

export interface RunSummary {
  distanceMeters: number;
  score: number;
  bestScore: number;
  isNewBest: boolean;
  coins: number;
  tricksLanded: number;
  maxAirTime: number;
  signsSmashed: number;
  jumpsCleared: number;
  biomeReached: BiomeId;
  vehicleId: VehicleId;
  reason: 'chasm' | 'hazard';
}

export type GraphicsQuality = 'ultra' | 'high' | 'performance';

export interface SavedProfile {
  bestScore: number;
  bestDistance: number;
  totalCoins: number;
  totalSignsSmashed: number;
  selectedVehicle: VehicleId;
  graphicsQuality: GraphicsQuality;
  audioMuted: boolean;
  gyroEnabled: boolean;
  completedGuideSteps: string[];
}
