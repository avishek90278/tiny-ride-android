import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VEHICLE_CONFIGS,
  createInitialCarState,
  generateInitialTrack,
  generateTrackSegment,
  sampleTrackSurface,
  stepCarPhysics,
} from './trackLogic';
import {
  DEFAULT_PROFILE,
  parseProfile,
  recordRunInProfile,
  toggleGuideStepInProfile,
} from './storage';
import type { BiomeId } from './types';

test('all three biomes generate valid continuous tracks with hazards and collectibles', () => {
  const biomes: BiomeId[] = ['hollow-log', 'onion-garden', 'bamboo-rapids'];
  for (const biome of biomes) {
    const segments = generateInitialTrack(biome, 8);
    assert.equal(segments.length, 8);
    assert.equal(segments[0].biome, biome);
    let solidHazards = 0;
    let totalCollectibles = 0;
    for (let i = 0; i < segments.length; i++) {
      if (i > 0) {
        assert.equal(segments[i].zStart, segments[i - 1].zEnd);
      }
      solidHazards += segments[i].obstacles.filter((o) => !o.destructible).length;
      totalCollectibles += segments[i].collectibles.length;
    }
    assert.ok(solidHazards >= 3, `${biome} should include real solid hazards`);
    assert.ok(totalCollectibles >= 15, `${biome} should include coins and nitro rings`);
  }
});

test('car survives first 5 seconds with zero input across every starting biome', () => {
  const biomes: BiomeId[] = ['hollow-log', 'onion-garden', 'bamboo-rapids'];
  for (const biome of biomes) {
    const segments = generateInitialTrack(biome, 8);
    const car = createInitialCarState(biome, 'roadster');
    const dt = 1 / 60;
    for (let step = 0; step < 300; step++) {
      stepCarPhysics(car, { steer: 0, boost: false, justBoosted: false }, segments, dt);
    }
    assert.equal(car.gameOver, false, `Car died prematurely in ${biome}`);
    assert.equal(car.lives, 3);
    assert.ok(car.distanceMeters > 80);
  }
});

test('strict 3-life system: crashes decrement lives, respawn when lives > 0, and end game at 0 lives', () => {
  const segments = generateInitialTrack('hollow-log', 4);
  const car = createInitialCarState('hollow-log', 'roadster');
  assert.equal(car.lives, 3);

  // Place 3 solid boulders cleanly spaced along center lane
  segments[0].obstacles = [
    { id: 'b1', kind: 'boulder', x: 0, z: -8, width: 2.2, height: 2.0, destructible: false, smashed: false },
    { id: 'b2', kind: 'boulder', x: 0, z: -15, width: 2.2, height: 2.0, destructible: false, smashed: false },
    { id: 'b3', kind: 'boulder', x: 0, z: -22, width: 2.2, height: 2.0, destructible: false, smashed: false },
  ];

  let respawns = 0;
  // Hit boulder 1 -> 2 lives left -> tumble -> air-drop respawn
  car.z = -6.5;
  for (let i = 0; i < 90; i++) {
    const evs = stepCarPhysics(car, { steer: 0, boost: false, justBoosted: false }, segments, 1 / 60);
    if (evs.some((e) => e.type === 'respawn')) respawns++;
  }
  assert.equal(car.lives, 2);
  assert.equal(respawns, 1);
  assert.equal(car.gameOver, false);

  // Clear invuln and hit boulder 2 -> 1 life left -> respawn
  car.invulnTimer = 0;
  car.z = -13.5;
  car.y = 0;
  car.grounded = true;
  for (let i = 0; i < 90; i++) {
    const evs = stepCarPhysics(car, { steer: 0, boost: false, justBoosted: false }, segments, 1 / 60);
    if (evs.some((e) => e.type === 'respawn')) respawns++;
  }
  assert.equal(car.lives, 1);
  assert.equal(respawns, 2);
  assert.equal(car.gameOver, false);

  // Clear invuln and hit boulder 3 -> 0 lives -> Game Over!
  car.invulnTimer = 0;
  car.z = -20.5;
  car.y = 0;
  car.grounded = true;
  for (let i = 0; i < 90; i++) {
    stepCarPhysics(car, { steer: 0, boost: false, justBoosted: false }, segments, 1 / 60);
  }
  assert.equal(car.lives, 0);
  assert.equal(car.gameOver, true);
  assert.equal(car.gameOverReason, 'hazard');
});

test('mid-air stunt trick triggers in air and awards boost, combo, and score', () => {
  const segments = generateInitialTrack('onion-garden', 3);
  const car = createInitialCarState('onion-garden', 'buggy');
  car.grounded = false;
  car.y = 2.6;
  car.vy = 4.5;
  car.boostCharge = 30;
  const scoreBefore = car.score;

  const events = stepCarPhysics(
    car,
    { steer: 0.8, boost: false, justBoosted: true, justTrick: true },
    segments,
    1 / 60,
  );
  assert.ok(events.some((e) => e.type === 'stunt-trick'));
  assert.equal(car.activeTrick, 'BARREL ROLL');
  assert.equal(car.tricksLanded, 1);
  assert.ok(car.score > scoreBefore + 200);
  assert.ok(car.boostCharge > 50);
});

test('selectable RC vehicles have distinct speed, grip, and jump characteristics', () => {
  assert.ok(VEHICLE_CONFIGS.buggy.jumpMultiplier > VEHICLE_CONFIGS.roadster.jumpMultiplier);
  assert.ok(VEHICLE_CONFIGS.monster.gripMultiplier > VEHICLE_CONFIGS.buggy.gripMultiplier);
  assert.ok(VEHICLE_CONFIGS.monster.magnetRadius > VEHICLE_CONFIGS.roadster.magnetRadius);
});

test('mud half-pipe raises outer track edges smoothly and banks the surface', () => {
  const seg = generateTrackSegment(2, 0, 'onion-garden', 0);
  assert.equal(seg.feature, 'mud-halfpipe');
  const center = sampleTrackSurface([seg], 0, -18);
  const outer = sampleTrackSurface([seg], 4.0, -18);
  assert.ok(outer.groundY > center.groundY + 1.0);
  assert.ok(outer.bankAngle > 0.3);
});

test('offline profile persists coins, selected vehicle, and guide steps', () => {
  let profile = parseProfile(null);
  assert.deepEqual(profile, DEFAULT_PROFILE);

  profile = toggleGuideStepInProfile(profile, 'step-1');
  profile = recordRunInProfile(profile, 3200, 410, 12, 24);
  profile = { ...profile, selectedVehicle: 'buggy' };

  const roundTripped = parseProfile(JSON.stringify(profile));
  assert.deepEqual(roundTripped, profile);
  assert.equal(roundTripped.totalCoins, 24);
  assert.equal(roundTripped.selectedVehicle, 'buggy');
});
