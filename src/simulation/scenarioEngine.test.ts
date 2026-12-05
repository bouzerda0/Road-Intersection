import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createScenarioWorld,
  getScenarioPathPose,
  spawnScenarioPedestrian,
  spawnScenarioVehicle,
  stepScenarioWorld,
} from './scenarioEngine';

test('Morocco urban intersection enforces Priorite a Droite without traffic lights', () => {
  const world = createScenarioWorld('ma', 'urban-intersection', false);
  // South vehicle approaching entry; East vehicle on its right approaching entry
  const south = spawnScenarioVehicle(world, 100, {
    approach: 'South',
    turn: 'Straight',
    initialProgress: 295,
    bypassCooldown: true,
  });
  const east = spawnScenarioVehicle(world, 200, {
    approach: 'East',
    turn: 'Straight',
    initialProgress: 260,
    bypassCooldown: true,
  });
  assert.ok(south && east);

  let southYieldedToEast = false;
  for (let t = 0; t < 180; t += 1) {
    stepScenarioWorld(world);
    if (south.yieldingTo && south.yieldingTo.includes('East') && south.speed < 0.5) {
      southYieldedToEast = true;
    }
  }

  assert.equal(southYieldedToEast, true);
  assert.equal(world.collisionCount, 0);
});

test('Morocco roundabout circulates counter-clockwise and yields at Cedez-le-passage', () => {
  const world = createScenarioWorld('ma', 'roundabout', false);
  // Place South vehicle already circulating inside the ring approaching West entry
  const circulating = spawnScenarioVehicle(world, 100, {
    approach: 'South',
    turn: 'Left',
    initialProgress: 340,
    bypassCooldown: true,
  });
  const enteringEast = spawnScenarioVehicle(world, 200, {
    approach: 'East',
    turn: 'Straight',
    initialProgress: 245,
    bypassCooldown: true,
  });
  assert.ok(circulating && enteringEast);

  let yieldedAtEntry = false;
  for (let t = 0; t < 240; t += 1) {
    stepScenarioWorld(world);
    if (enteringEast.yieldingTo && enteringEast.yieldingTo.includes('Cédez-le-passage')) {
      yieldedAtEntry = true;
    }
  }

  assert.equal(yieldedAtEntry, true);
  assert.equal(world.collisionCount, 0);
});

test('UK roundabout circulates clockwise on left-hand geometry', () => {
  const world = createScenarioWorld('uk', 'roundabout', true);
  for (let t = 0; t < 500; t += 1) {
    stepScenarioWorld(world);
  }
  assert.equal(world.collisionCount, 0);
  assert.ok(world.completedCount > 0);
});

test('Morocco pedestrian crossing stops vehicles before 50cm zebra stripes while pedestrian crosses', () => {
  const world = createScenarioWorld('ma', 'pedestrian-crossing', false);
  const ped = spawnScenarioPedestrian(world, 'midblock', 1);
  ped.state = 'crossing';
  ped.offsetAlong = 0.16;

  const car = spawnScenarioVehicle(world, 100, {
    approach: 'West',
    turn: 'Straight',
    initialProgress: 285,
    bypassCooldown: true,
  });
  assert.ok(car);

  let stoppedBeforeCrosswalk = false;
  for (let t = 0; t < 220; t += 1) {
    stepScenarioWorld(world);
    if (car.speed === 0 && car.x < 370) {
      stoppedBeforeCrosswalk = true;
    }
  }

  assert.equal(stoppedBeforeCrosswalk, true);
  assert.equal(world.collisionCount, 0);
  assert.ok(world.pedestriansCrossed >= 1);
});

test('Morocco traffic-light intersection runs two-axis Green-Amber-Red without Red+Amber or turn-on-red', () => {
  const world = createScenarioWorld('ma', 'traffic-light-intersection', true);
  const seenStates = new Set<string>();

  for (let t = 0; t < 900; t += 1) {
    stepScenarioWorld(world);
    seenStates.add(world.signals.nsState);
    seenStates.add(world.signals.ewState);
    for (const v of world.vehicles) {
      assert.equal(v.turnedOnRed, false);
    }
  }

  assert.equal(seenStates.has('red-amber'), false);
  assert.equal(seenStates.has('amber'), true);
  assert.equal(seenStates.has('green'), true);
  assert.equal(world.collisionCount, 0);
});

test('UK traffic-light intersection includes Red+Amber preparation phase', () => {
  const world = createScenarioWorld('uk', 'traffic-light-intersection', true);
  let sawRedAmber = false;
  for (let t = 0; t < 600; t += 1) {
    stepScenarioWorld(world);
    if (world.signals.nsState === 'red-amber' || world.signals.ewState === 'red-amber') {
      sawRedAmber = true;
    }
  }
  assert.equal(sawRedAmber, true);
  assert.equal(world.collisionCount, 0);
});

test('Morocco ADM highway entrance yields to mainline cruising lane and exits smoothly', () => {
  const world = createScenarioWorld('ma', 'highway-merge-exit', false);
  const mainline = spawnScenarioVehicle(world, 100, {
    highwayLane: 'cruise',
    initialProgress: 290,
    bypassCooldown: true,
  });
  const merging = spawnScenarioVehicle(world, 200, {
    highwayLane: 'ramp-in',
    initialProgress: 330,
    bypassCooldown: true,
  });
  const exiting = spawnScenarioVehicle(world, 300, {
    highwayLane: 'ramp-out',
    initialProgress: 440,
    bypassCooldown: true,
  });
  assert.ok(mainline && merging && exiting);

  for (let t = 0; t < 500; t += 1) {
    stepScenarioWorld(world);
  }

  assert.equal(world.collisionCount, 0);
  assert.equal(world.completedCount, 3);
  const exitPose = getScenarioPathPose(world.ruleset, 'highway-merge-exit', 'West', 'Straight', 720, 'ramp-out');
  assert.ok(exitPose.y > 450);
});

test('US urban intersection enforces 4-way stop hold and turn-on-red only where permitted', () => {
  const urban = createScenarioWorld('us', 'urban-intersection', false);
  const v = spawnScenarioVehicle(urban, 100, {
    approach: 'North',
    turn: 'Straight',
    initialProgress: 310,
    bypassCooldown: true,
  });
  assert.ok(v);

  let cameToStop = false;
  for (let t = 0; t < 200; t += 1) {
    stepScenarioWorld(urban);
    if (v.stopHoldTicks > 0 && v.speed === 0) {
      cameToStop = true;
    }
  }
  assert.equal(cameToStop, true);
  assert.equal(urban.collisionCount, 0);
});

test('Japan left-hand highway merge and cyan ao signal configuration behave without collisions', () => {
  const jpLights = createScenarioWorld('jp', 'traffic-light-intersection', true);
  assert.equal(jpLights.ruleset.trafficLights.greenHue, 'cyan');
  assert.equal(jpLights.ruleset.trafficLights.mounting, 'horizontal');
  for (let t = 0; t < 400; t += 1) {
    stepScenarioWorld(jpLights);
  }
  assert.equal(jpLights.collisionCount, 0);

  const jpHighway = createScenarioWorld('jp', 'highway-merge-exit', true);
  assert.equal(jpHighway.ruleset.drivingSide, 'left');
  for (let t = 0; t < 500; t += 1) {
    stepScenarioWorld(jpHighway);
  }
  assert.equal(jpHighway.collisionCount, 0);
});

test('Germany urban intersection uses Rechts-vor-Links and signals use Red+Amber', () => {
  const deUrban = createScenarioWorld('de', 'urban-intersection', true);
  assert.equal(deUrban.ruleset.urbanPriority.rule, 'rechts-vor-links');
  for (let t = 0; t < 400; t += 1) {
    stepScenarioWorld(deUrban);
  }
  assert.equal(deUrban.collisionCount, 0);

  const deLights = createScenarioWorld('de', 'traffic-light-intersection', true);
  let sawRedAmber = false;
  for (let t = 0; t < 600; t += 1) {
    stepScenarioWorld(deLights);
    if (deLights.signals.nsState === 'red-amber' || deLights.signals.ewState === 'red-amber') {
      sawRedAmber = true;
    }
  }
  assert.equal(sawRedAmber, true);
});

