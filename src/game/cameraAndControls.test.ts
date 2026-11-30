import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeChaseCameraPose,
  computeGyroSteer,
  computeVelocityMotionBlur,
} from './cameraAndControls';

test('velocity motion blur is zero at low speed or crash and increases with speed and boost', () => {
  const idle = computeVelocityMotionBlur(0, 0, false, false, false);
  assert.equal(idle.strength, 0);
  assert.equal(idle.chromatic, 0);

  const crashed = computeVelocityMotionBlur(38, 4, true, true, true);
  assert.equal(crashed.strength, 0);

  const fast = computeVelocityMotionBlur(32, 6, false, false, false);
  const boosting = computeVelocityMotionBlur(40, 6, true, true, false);
  assert.ok(fast.strength > 0.05, 'high speed should engage subtle radial velocity blur');
  assert.ok(
    boosting.strength > fast.strength,
    'boosting while airborne should intensify velocity motion blur',
  );
  assert.ok(boosting.lateralX > 0, 'positive lateral velocity produces positive lateral blur offset');
  assert.ok(boosting.chromatic > 0, 'active boost enables subtle chromatic split');
});

test('jump camera zooms out directly behind the car and never swings left', () => {
  const grounded = computeChaseCameraPose(
    {
      x: 0,
      y: 0,
      z: -50,
      speed: 24,
      grounded: true,
      stuntCamBlend: 0,
      crashTimer: 0,
      steerVisual: 0,
      trauma: 0,
    },
    false,
  );

  const airborneJump = computeChaseCameraPose(
    {
      x: 0,
      y: 3.4,
      z: -50,
      speed: 28,
      grounded: false,
      stuntCamBlend: 1,
      crashTimer: 0,
      steerVisual: 0,
      trauma: 0,
    },
    false,
  );

  // Zero lateral drift/turn to the left or right!
  assert.equal(airborneJump.posX, 0);
  assert.equal(airborneJump.lookX, 0);
  assert.equal(airborneJump.rollZ, 0);

  // Pulls smoothly BACK behind the car (larger Z) and slightly higher (larger Y) with wider FOV
  assert.ok(
    airborneJump.posZ > grounded.posZ + 3.0,
    `expected behind-car zoom out (${airborneJump.posZ}) > grounded (${grounded.posZ})`,
  );
  assert.ok(airborneJump.posY > grounded.posY + 3.0);
  assert.ok(airborneJump.fov > grounded.fov);
});

test('gyro steering applies deadzone, respects portrait/landscape orientation, and clamps [-1, 1]', () => {
  // Within deadzone -> 0
  assert.equal(computeGyroSteer(2.0, 0, 0, 0), 0);
  assert.equal(computeGyroSteer(-3.0, 0, 0, 0), 0);

  // Portrait tilt right / left
  const rightSteer = computeGyroSteer(18, 0, 0, 0);
  const leftSteer = computeGyroSteer(-18, 0, 0, 0);
  assert.ok(rightSteer > 0.3 && rightSteer <= 1);
  assert.ok(leftSteer < -0.3 && leftSteer >= -1);

  // Baseline calibration shifts neutral angle
  assert.equal(computeGyroSteer(8, 0, 0, 8), 0);

  // Landscape orientation uses beta axis cleanly
  const landscapeRight = computeGyroSteer(0, 20, 90, 0);
  const landscapeFlipped = computeGyroSteer(0, 20, 270, 0);
  assert.ok(landscapeRight > 0.4);
  assert.ok(landscapeFlipped < -0.4);

  // Clamped at extreme tilt
  assert.equal(computeGyroSteer(75, 0, 0, 0), 1);
  assert.equal(computeGyroSteer(-75, 0, 0, 0), -1);
});
