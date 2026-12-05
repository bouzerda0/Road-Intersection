import test from 'node:test';
import assert from 'node:assert/strict';
import { LANE_CAPACITY, MIN_SPACING, STOP_DIST } from './config';
import {
  canSpawnInDirection,
  createWorld,
  spawnVehicle,
  stepWorld,
} from './engine';
import { applyGreenPhaseGroup, areMovementsCompatible } from './lights';
import { position } from './path';
import { DIRECTIONS, ROUTES } from './types';

test('lane capacity is floor(350 / (30 + 20)) = 7', () => {
  assert.equal(LANE_CAPACITY, 7);
});

test('spawn enforces 500ms cooldown and lane capacity of 7 vehicles', () => {
  const world = createWorld(false);
  const first = spawnVehicle(world, 'South', 1000, 'Straight');
  assert.ok(first !== null);

  // Blocked by 500ms cooldown
  const spam = spawnVehicle(world, 'South', 1200, 'Straight');
  assert.equal(spam, null);

  // Advance enough ticks so first car moves past MIN_SPACING (50px / 2px = 25 ticks)
  for (let i = 0; i < 30; i += 1) {
    stepWorld(world);
  }

  // Fill lane up to capacity 7 while light for South is Red (East/West green)
  let time = 2000;
  let spawned = 1;
  while (spawned < 10) {
    for (let i = 0; i < 30; i += 1) {
      stepWorld(world);
    }
    // Keep South light red by freezing lights to EW_COMPATIBLE for this capacity test
    applyGreenPhaseGroup(world.lights, 'EW_COMPATIBLE');
    world.lights.ticks = 0;
    time += 600;
    const v = spawnVehicle(world, 'South', time, 'Straight');
    if (v !== null) {
      spawned += 1;
    } else {
      break;
    }
  }

  assert.equal(spawned, 7);
  assert.equal(canSpawnInDirection(world, 'South'), false);
});

test('vehicles stop at red light stop line and preserve 50px center spacing', () => {
  const world = createWorld(false);
  applyGreenPhaseGroup(world.lights, 'EW_COMPATIBLE');

  spawnVehicle(world, 'South', 1000, 'Straight');
  for (let i = 0; i < 30; i += 1) {
    applyGreenPhaseGroup(world.lights, 'EW_COMPATIBLE');
    world.lights.ticks = 0;
    stepWorld(world);
  }
  spawnVehicle(world, 'South', 2000, 'Straight');

  for (let i = 0; i < 200; i += 1) {
    applyGreenPhaseGroup(world.lights, 'EW_COMPATIBLE');
    world.lights.ticks = 0;
    stepWorld(world);
  }

  assert.equal(world.vehicles.length, 2);
  assert.equal(world.vehicles[0].distance, STOP_DIST);
  assert.equal(world.vehicles[1].distance, STOP_DIST - MIN_SPACING);
  assert.equal(world.vehicles[0].status, 'waiting');
  assert.equal(world.vehicles[1].status, 'waiting');
});

test('all 4 directions and 3 routes complete without collisions', () => {
  const world = createWorld(false);
  let time = 1000;

  for (const dir of DIRECTIONS) {
    for (const route of ROUTES) {
      time += 600;
      spawnVehicle(world, dir, time, route);
      for (let t = 0; t < 30; t += 1) {
        stepWorld(world);
      }
    }
  }

  for (let t = 0; t < 2500; t += 1) {
    stepWorld(world);
  }

  assert.equal(world.collisionCount, 0);
  assert.equal(world.completedCount, 12);
  assert.equal(world.vehicles.length, 0);
});

test('traffic light prioritizes congested direction group after yellow and all-red clearance', () => {
  const world = createWorld(false);
  applyGreenPhaseGroup(world.lights, 'NS_COMPATIBLE');
  world.lights.ticks = 0;

  // Stack 5 cars in West lane while North/South are empty
  for (let i = 0; i < 5; i += 1) {
    spawnVehicle(world, 'West', 1000 + i * 600, 'Left');
    for (let t = 0; t < 26; t += 1) {
      applyGreenPhaseGroup(world.lights, 'NS_COMPATIBLE');
      world.lights.ticks = 0;
      stepWorld(world);
    }
  }

  // Let lights run naturally until East/West receives green through yellow + all-red
  let westGotGreen = false;
  let sawYellow = false;
  let sawAllRed = false;
  for (let t = 0; t < 260; t += 1) {
    stepWorld(world);
    if (world.lights.phaseStage === 'yellow') sawYellow = true;
    if (world.lights.phaseStage === 'all-red') sawAllRed = true;
    if (world.lights.signals.West === 'green' && world.lights.signals.East === 'green') {
      westGotGreen = true;
      break;
    }
  }

  assert.equal(sawYellow, true);
  assert.equal(sawAllRed, true);
  assert.equal(westGotGreen, true);
  assert.equal(world.collisionCount, 0);
});

test('curved path endpoints align smoothly with outgoing lanes', () => {
  const rightExit = position('South', 'Right', 350 + (Math.PI / 2) * 25 + 50);
  assert.ok(Math.abs(rightExit.x - 500) < 0.01);
  assert.ok(Math.abs(rightExit.y - 425) < 0.01);

  const leftExit = position('South', 'Left', 350 + (Math.PI / 2) * 75 + 50);
  assert.ok(Math.abs(leftExit.x - 300) < 0.01);
  assert.ok(Math.abs(leftExit.y - 375) < 0.01);
});

import { getCountryById } from '../data/countries';

test('left-hand driving paths mirror incoming and outgoing lanes accurately', () => {
  const southEntry = position('South', 'Straight', 0, 'left');
  assert.equal(southEntry.x, 375);
  assert.equal(southEntry.y, 800);

  const leftExit = position('South', 'Left', 350 + (Math.PI / 2) * 25 + 50, 'left');
  assert.ok(Math.abs(leftExit.x - 300) < 0.01);
  assert.ok(Math.abs(leftExit.y - 425) < 0.01);

  const rightExit = position('South', 'Right', 350 + (Math.PI / 2) * 75 + 50, 'left');
  assert.ok(Math.abs(rightExit.x - 500) < 0.01);
  assert.ok(Math.abs(rightExit.y - 375) < 0.01);
});

test('left-hand country simulation (UK) completes all 12 routes with zero collisions', () => {
  const uk = getCountryById('uk');
  const world = createWorld(false, { country: uk, enablePedestrians: true });
  let time = 1000;

  for (const dir of DIRECTIONS) {
    for (const route of ROUTES) {
      time += 600;
      spawnVehicle(world, dir, time, route);
      for (let t = 0; t < 30; t += 1) {
        stepWorld(world);
      }
    }
  }

  for (let t = 0; t < 3000; t += 1) {
    stepWorld(world);
  }

  assert.equal(world.collisionCount, 0);
  assert.equal(world.completedCount, 12);
  assert.equal(world.vehicles.length, 0);
  assert.ok(world.pedestriansCrossedCount > 0);
});

test('United States permissive right-turn-on-red executes after full stop without collisions', () => {
  const us = getCountryById('us');
  const world = createWorld(false, { country: us, scenario: 'turn-on-red-demo' });
  applyGreenPhaseGroup(world.lights, 'EW_COMPATIBLE');

  const v = spawnVehicle(world, 'South', 1000, 'Right');
  assert.ok(v !== null);

  let turnedOnRed = false;
  for (let t = 0; t < 260; t += 1) {
    applyGreenPhaseGroup(world.lights, 'EW_COMPATIBLE');
    world.lights.ticks = 0;
    stepWorld(world);
    if (v.turnedOnRed) {
      turnedOnRed = true;
    }
  }

  assert.equal(turnedOnRed, true);
  assert.equal(world.collisionCount, 0);
});

test('Morocco opposing North(3) and South(6) queues turn GREEN together while East(0)/West(0) stay RED', () => {
  const ma = getCountryById('ma');
  const world = createWorld(false, { country: ma, enablePedestrians: false });
  // Start from EW phase with zero EW traffic to prove adaptive transition chooses NS_COMPATIBLE together
  applyGreenPhaseGroup(world.lights, 'EW_COMPATIBLE', 'right');
  world.lights.ticks = 0;

  let time = 1000;
  for (let i = 0; i < 3; i += 1) {
    spawnVehicle(world, 'North', time, 'Straight', true);
    for (let t = 0; t < 26; t += 1) {
      applyGreenPhaseGroup(world.lights, 'EW_COMPATIBLE', 'right');
      world.lights.ticks = 0;
      stepWorld(world);
    }
    time += 600;
  }
  for (let i = 0; i < 6; i += 1) {
    spawnVehicle(world, 'South', time, 'Straight', true);
    for (let t = 0; t < 26; t += 1) {
      applyGreenPhaseGroup(world.lights, 'EW_COMPATIBLE', 'right');
      world.lights.ticks = 0;
      stepWorld(world);
    }
    time += 600;
  }

  let sawNorthOnly = false;
  let sawNorthAndSouthGreenTogether = false;

  for (let t = 0; t < 350; t += 1) {
    stepWorld(world);
    const s = world.lights.signals;
    if (s.North === 'green' && s.South !== 'green') {
      sawNorthOnly = true;
    }
    if (s.North === 'green' && s.South === 'green' && s.East === 'red' && s.West === 'red') {
      sawNorthAndSouthGreenTogether = true;
    }
  }

  assert.equal(sawNorthOnly, false);
  assert.equal(sawNorthAndSouthGreenTogether, true);
  assert.equal(world.collisionCount, 0);
});

test('Morocco detects conflicting Left turn against oncoming Straight traffic and grants Protected Left phase', () => {
  const ma = getCountryById('ma');
  const world = createWorld(false, { country: ma, enablePedestrians: false });
  assert.equal(areMovementsCompatible('North', 'Straight', 'South', 'Straight', 'right'), true);
  assert.equal(areMovementsCompatible('North', 'Left', 'South', 'Straight', 'right'), false);

  // Stream South Straight vehicles across STOP_DIST while North Left arrives and yields
  const southDistances = [320, 270, 220, 170, 120, 70];
  let time = 1000;
  for (const d of southDistances) {
    const s = spawnVehicle(world, 'South', time, 'Straight', true);
    assert.ok(s);
    s.distance = d;
    time += 600;
  }

  const northLeft = spawnVehicle(world, 'North', time + 600, 'Left', true);
  assert.ok(northLeft);
  northLeft.distance = STOP_DIST - 20;

  let sawNorthYielding = false;
  let sawProtectedNorth = false;
  for (let t = 0; t < 950; t += 1) {
    stepWorld(world);
    if (northLeft.status === 'waiting' && world.lights.signals.North === 'green') {
      sawNorthYielding = true;
    }
    if (world.lights.phaseGroup === 'PROTECTED_NORTH' && world.lights.phaseStage === 'green') {
      sawProtectedNorth = true;
      assert.equal(world.lights.signals.North, 'green');
      assert.equal(world.lights.signals.South, 'red');
    }
  }

  assert.equal(sawNorthYielding, true);
  assert.equal(sawProtectedNorth, true);
  assert.equal(world.collisionCount, 0);
  assert.ok(world.completedCount >= 6);
});


