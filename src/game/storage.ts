import type { GraphicsQuality, SavedProfile, VehicleId } from './types';

export const PROFILE_STORAGE_KEY = 'tiny_ride_offline_profile_v2';

export const DEFAULT_PROFILE: SavedProfile = {
  bestScore: 0,
  bestDistance: 0,
  totalCoins: 0,
  totalSignsSmashed: 0,
  selectedVehicle: 'roadster',
  graphicsQuality: 'ultra',
  audioMuted: false,
  gyroEnabled: false,
  completedGuideSteps: [],
};

function sanitizeVehicle(v: unknown): VehicleId {
  if (v === 'buggy' || v === 'monster' || v === 'roadster') return v;
  return 'roadster';
}

function sanitizeQuality(q: unknown): GraphicsQuality {
  if (q === 'ultra' || q === 'high' || q === 'performance') return q;
  return 'ultra';
}

export function parseProfile(raw: string | null): SavedProfile {
  if (!raw) return { ...DEFAULT_PROFILE, completedGuideSteps: [] };
  try {
    const parsed = JSON.parse(raw) as Partial<SavedProfile>;
    return {
      bestScore:
        typeof parsed.bestScore === 'number' && Number.isFinite(parsed.bestScore)
          ? Math.max(0, Math.round(parsed.bestScore))
          : 0,
      bestDistance:
        typeof parsed.bestDistance === 'number' && Number.isFinite(parsed.bestDistance)
          ? Math.max(0, Math.round(parsed.bestDistance))
          : 0,
      totalCoins:
        typeof parsed.totalCoins === 'number' && Number.isFinite(parsed.totalCoins)
          ? Math.max(0, Math.round(parsed.totalCoins))
          : 0,
      totalSignsSmashed:
        typeof parsed.totalSignsSmashed === 'number' && Number.isFinite(parsed.totalSignsSmashed)
          ? Math.max(0, Math.round(parsed.totalSignsSmashed))
          : 0,
      selectedVehicle: sanitizeVehicle(parsed.selectedVehicle),
      graphicsQuality: sanitizeQuality(parsed.graphicsQuality),
      audioMuted: Boolean(parsed.audioMuted),
      gyroEnabled: Boolean(parsed.gyroEnabled),
      completedGuideSteps: Array.isArray(parsed.completedGuideSteps)
        ? parsed.completedGuideSteps.filter((s): s is string => typeof s === 'string')
        : [],
    };
  } catch {
    return { ...DEFAULT_PROFILE, completedGuideSteps: [] };
  }
}

export function loadProfile(): SavedProfile {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_PROFILE, completedGuideSteps: [] };
  }
  try {
    return parseProfile(window.localStorage.getItem(PROFILE_STORAGE_KEY));
  } catch {
    return { ...DEFAULT_PROFILE, completedGuideSteps: [] };
  }
}

export function saveProfile(profile: SavedProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export function toggleGuideStepInProfile(profile: SavedProfile, stepId: string): SavedProfile {
  const exists = profile.completedGuideSteps.includes(stepId);
  const nextSteps = exists
    ? profile.completedGuideSteps.filter((id) => id !== stepId)
    : [...profile.completedGuideSteps, stepId];
  return {
    ...profile,
    completedGuideSteps: nextSteps,
  };
}

export function recordRunInProfile(
  profile: SavedProfile,
  score: number,
  distance: number,
  signsSmashed: number,
  coins = 0,
): SavedProfile {
  return {
    ...profile,
    bestScore: Math.max(profile.bestScore, Math.round(score)),
    bestDistance: Math.max(profile.bestDistance, Math.round(distance)),
    totalCoins: profile.totalCoins + Math.max(0, Math.round(coins)),
    totalSignsSmashed: profile.totalSignsSmashed + Math.max(0, Math.round(signsSmashed)),
  };
}
