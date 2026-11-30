import type { CarState } from './types';

export interface ChaseCameraPose {
  posX: number;
  posY: number;
  posZ: number;
  lookX: number;
  lookY: number;
  lookZ: number;
  rollZ: number;
  fov: number;
}

export interface VelocityBlurParams {
  /** Radial speed-blur strength (0 at cruise/idle, up to ~0.42 during boost/stunts) */
  strength: number;
  /** Subtle lateral smear vector X (-1..1) from high-speed drifting/steering */
  lateralX: number;
  /** Chromatic split amount (0 at cruise, subtle on boost) */
  chromatic: number;
}

/**
 * Pure velocity-based motion blur curve for the 3D post-processing shader.
 * Stays 0 on title/idle/crash and ramps fluidly during high-velocity racing,
 * airborne stunt launches, and Nitro Boost without smearing low-speed frames.
 */
export function computeVelocityMotionBlur(
  speedMs: number,
  lateralVx: number,
  isBoosting: boolean,
  isAirborne: boolean,
  isCrashing: boolean,
): VelocityBlurParams {
  if (isCrashing || speedMs <= 16) {
    return { strength: 0, lateralX: 0, chromatic: 0 };
  }

  // Starts gently above ~76 km/h (21 m/s) and scales smoothly up to ~160 km/h (44 m/s)
  const speedRatio = Math.max(0, Math.min(1, (speedMs - 20) / 22));
  const boostBonus = isBoosting ? 0.22 : 0;
  const airBonus = isAirborne ? 0.08 : 0;
  const strength = Math.min(0.46, speedRatio * 0.22 + boostBonus + airBonus);

  const lateralX = Math.max(-1, Math.min(1, lateralVx / 14)) * (0.25 + strength);
  const chromatic = isBoosting
    ? 0.0046
    : speedRatio > 0.55
      ? (speedRatio - 0.55) * 0.0045
      : 0;

  return { strength, lateralX, chromatic };
}

/**
 * Computes the centered behind-the-car chase camera pose.
 * Never swings sideways to the left/right during ramp jumps—instead performs
 * a dramatic behind-the-car zoom-out & slight elevation rise so the flipping RC car,
 * upcoming track, and cosmic Celestial Watcher stay framed squarely ahead!
 */
export function computeChaseCameraPose(
  car: Pick<
    CarState,
    'x' | 'y' | 'z' | 'speed' | 'grounded' | 'stuntCamBlend' | 'crashTimer' | 'steerVisual' | 'trauma'
  >,
  isBoosting: boolean,
  shakeX = 0,
  shakeY = 0,
): ChaseCameraPose {
  const airLift = !car.grounded && car.crashTimer <= 0 ? Math.max(0, Math.min(1, car.y / 3.8)) : 0;
  // Combine stunt apex blend & real air elevation into a clean behind-the-car zoom-out factor
  const jumpZoom = Math.max(car.stuntCamBlend, airLift * 0.85);

  // Pull smoothly BACK behind the car and slightly UP on jumps (zero sideways turn!)
  const chaseZ = 7.4 + jumpZoom * 4.35 + (isBoosting ? 0.55 : 0) + (car.crashTimer > 0 ? 1.85 : 0);
  const chaseY = Math.max(2.75, car.y + 3.55 + jumpZoom * 1.55);

  // Keep camera cleanly centered behind the car's horizontal lane
  const posX = car.x * 0.78 + shakeX;
  const posY = chaseY + shakeY;
  const posZ = car.z + chaseZ;

  // Look straight down the track through the car so the horizon & Celestial Watcher stay majestic
  const lookX = car.x * 0.58;
  const lookY = Math.max(0.85, car.y + 1.15 + jumpZoom * 0.35);
  const lookZ = car.z - (13.5 + jumpZoom * 3.5);

  // Subtle responsive steering bank only (zero forced jump side-tilt)
  const rollZ = car.steerVisual === 0 ? 0 : -car.steerVisual * 0.042;

  const speedFovBonus = Math.min(7, Math.max(0, (car.speed - 18) * 0.42));
  const fov = Math.min(
    78,
    62 + speedFovBonus + jumpZoom * 6.5 + (isBoosting ? 7.5 : 0),
  );

  return { posX, posY, posZ, lookX, lookY, lookZ, rollZ, fov };
}

/**
 * Converts mobile DeviceOrientationEvent tilt angles (gamma/beta + screen orientation)
 * into a smooth, deadzoned [-1, 1] steering value.
 * - Portrait (0°): uses gamma (tilting phone left = negative, right = positive)
 * - Landscape-primary (90°): uses beta (tilting top-left/right steers cleanly)
 * - Landscape-secondary (-90° / 270°): uses -beta
 */
export function computeGyroSteer(
  gammaDeg: number | null,
  betaDeg: number | null,
  screenAngleDeg: number,
  baselineTiltDeg = 0,
  deadzoneDeg = 3.5,
  maxTiltDeg = 24,
): number {
  const normalizedAngle = ((screenAngleDeg % 360) + 360) % 360;
  let rawTilt = 0;

  if (normalizedAngle === 90) {
    rawTilt = betaDeg ?? 0;
  } else if (normalizedAngle === 270) {
    rawTilt = -(betaDeg ?? 0);
  } else if (normalizedAngle === 180) {
    rawTilt = -(gammaDeg ?? 0);
  } else {
    rawTilt = gammaDeg ?? 0;
  }

  if (!Number.isFinite(rawTilt)) return 0;

  const relative = rawTilt - baselineTiltDeg;
  const absTilt = Math.abs(relative);
  if (absTilt <= deadzoneDeg) return 0;

  const effectiveRange = Math.max(1, maxTiltDeg - deadzoneDeg);
  const mag = Math.min(1, (absTilt - deadzoneDeg) / effectiveRange);
  // Subtle quadratic curve near center for silky fine-lane precision + full authority at steeper tilt
  const curved = mag * (0.45 + 0.55 * mag);
  return Math.sign(relative) * curved;
}
