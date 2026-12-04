import test from 'node:test';
import assert from 'node:assert/strict';
import { LANE_CAPACITY, MIN_SPACING, STOP_DIST } from './config';
import {
  canSpawnInDirection,
  createWorld,
  spawnVehicle,
  stepWorld,
} from './engine';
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

  // Fill lane up to capacity 7 while light for South is Red (North starts green)
  let time = 2000;
  let spawned = 1;
  while (spawned < 10) {
    for (let i = 0; i < 30; i += 1) {
      stepWorld(world);
    }
    // Keep South light red by freezing lights to North for this capacity test
    world.lights.green = 'North';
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
  world.lights.green = 'North';

  spawnVehicle(world, 'South', 1000, 'Straight');
  for (let i = 0; i < 30; i += 1) {
    world.lights.green = 'North';
    world.lights.ticks = 0;
    stepWorld(world);
  }
  spawnVehicle(world, 'South', 2000, 'Straight');

  for (let i = 0; i < 200; i += 1) {
    world.lights.green = 'North';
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

test('traffic light prioritizes congested direction after all-red clearance', () => {
  const world = createWorld(false);
  world.lights.green = 'North';
  world.lights.ticks = 0;

  // Stack 5 cars in West lane while North is empty
  for (let i = 0; i < 5; i += 1) {
    spawnVehicle(world, 'West', 1000 + i * 600, 'Left');
    for (let t = 0; t < 26; t += 1) {
      world.lights.green = 'North';
      world.lights.ticks = 0;
      stepWorld(world);
    }
  }

  // Let lights run naturally until West receives green
  let westGotGreen = false;
  for (let t = 0; t < 200; t += 1) {
    stepWorld(world);
    const currentGreen: string | null = world.lights.green;
    if (currentGreen === 'West') {
      westGotGreen = true;
      break;
    }
  }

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
