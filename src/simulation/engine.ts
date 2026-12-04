import {
  LANE_CAPACITY,
  LANE_LENGTH,
  MIN_SPACING,
  SPAWN_COOLDOWN_MS,
  SPEED,
  STOP_DIST,
  VEHICLE_LEN,
  VEHICLE_WIDTH,
  WIN,
} from './config';
import { createLightsState, isGreen, updateLights } from './lights';
import { heading, intersectionExitDist, position } from './path';
import {
  DIRECTIONS,
  ROUTES,
  type Direction,
  type QueueMap,
  type Route,
  type SimulationSnapshot,
  type Vehicle,
  type VehicleStatus,
  type WorldState,
} from './types';

export function createWorld(seedInitialTraffic = true): WorldState {
  const world: WorldState = {
    vehicles: [],
    lights: createLightsState(),
    nextVehicleId: 1,
    lastSpawnByGlobalMs: null,
    tickCount: 0,
    completedCount: 0,
    totalWaitTicksAccum: 0,
    totalWaitVehicles: 0,
    collisionCount: 0,
    history: [{ tick: 0, total: 0, waiting: 0, congestionPct: 0 }],
  };

  if (seedInitialTraffic) {
    const initialSeeds: Array<{ dir: Direction; route: Route; dist: number }> = [
      { dir: 'North', route: 'Straight', dist: 160 },
      { dir: 'South', route: 'Left', dist: 210 },
      { dir: 'East', route: 'Right', dist: 190 },
      { dir: 'West', route: 'Straight', dist: 120 },
    ];
    for (const seed of initialSeeds) {
      const pos = position(seed.dir, seed.route, seed.dist);
      const angle = heading(seed.dir, seed.route, seed.dist);
      world.vehicles.push({
        id: world.nextVehicleId++,
        direction: seed.dir,
        route: seed.route,
        distance: seed.dist,
        x: pos.x,
        y: pos.y,
        angle,
        velocity: SPEED,
        waitTicks: 0,
        status: 'approaching',
        aheadDistance: null,
      });
    }
    world.history = [{ tick: 0, total: world.vehicles.length, waiting: 0, congestionPct: 14 }];
  }

  return world;
}

export function canSpawnInDirection(world: WorldState, dir: Direction): boolean {
  let count = 0;
  let nearest = Number.POSITIVE_INFINITY;

  for (const v of world.vehicles) {
    if (v.direction === dir) {
      if (v.distance <= LANE_LENGTH) {
        count += 1;
      }
      if (v.distance < nearest) {
        nearest = v.distance;
      }
    }
  }

  return count < LANE_CAPACITY && nearest >= MIN_SPACING;
}

export function spawnVehicle(
  world: WorldState,
  dir: Direction,
  nowMs: number,
  routeOverride?: Route,
  bypassCooldown = false
): Vehicle | null {
  if (!bypassCooldown && world.lastSpawnByGlobalMs !== null) {
    if (nowMs - world.lastSpawnByGlobalMs < SPAWN_COOLDOWN_MS) {
      return null;
    }
  }

  if (!canSpawnInDirection(world, dir)) {
    return null;
  }

  const route = routeOverride ?? ROUTES[Math.floor(Math.random() * ROUTES.length)];
  const pos = position(dir, route, 0);
  const angle = heading(dir, route, 0);

  const vehicle: Vehicle = {
    id: world.nextVehicleId++,
    direction: dir,
    route,
    distance: 0,
    x: pos.x,
    y: pos.y,
    angle,
    velocity: SPEED,
    waitTicks: 0,
    status: 'approaching',
    aheadDistance: null,
  };

  world.vehicles.push(vehicle);
  world.lastSpawnByGlobalMs = nowMs;
  return vehicle;
}

export function spawnRandomVehicle(world: WorldState, nowMs: number): Vehicle | null {
  const dir = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
  return spawnVehicle(world, dir, nowMs);
}

export function computeQueues(vehicles: Vehicle[]): QueueMap {
  const queues: QueueMap = { North: 0, East: 0, South: 0, West: 0 };
  for (const v of vehicles) {
    if (v.distance <= LANE_LENGTH) {
      queues[v.direction] += 1;
    }
  }
  return queues;
}

export function isIntersectionBusy(vehicles: Vehicle[]): boolean {
  for (const v of vehicles) {
    if (v.distance > STOP_DIST && v.distance < intersectionExitDist(v.route)) {
      return true;
    }
  }
  return false;
}

function findAheadDistance(vehicles: Vehicle[], index: number): number | null {
  const current = vehicles[index];
  let best: number | null = null;

  for (let i = 0; i < vehicles.length; i += 1) {
    if (i === index) continue;
    const other = vehicles[i];
    if (other.direction === current.direction && other.distance > current.distance) {
      if (best === null || other.distance < best) {
        best = other.distance;
      }
    }
  }

  return best;
}

function classifyStatus(v: Vehicle, movedDelta: number): VehicleStatus {
  const exitDist = intersectionExitDist(v.route);
  if (v.distance > STOP_DIST && v.distance < exitDist) {
    return 'crossing';
  }
  if (v.distance >= exitDist) {
    return 'exiting';
  }
  return movedDelta < 0.05 ? 'waiting' : 'approaching';
}

function hasExitedScreen(v: Vehicle): boolean {
  const limit = WIN + VEHICLE_LEN;
  return v.x < -VEHICLE_LEN || v.x > limit || v.y < -VEHICLE_LEN || v.y > limit;
}

function detectCollisions(vehicles: Vehicle[]): number {
  let count = 0;
  for (let i = 0; i < vehicles.length; i += 1) {
    for (let j = i + 1; j < vehicles.length; j += 1) {
      const dx = vehicles[i].x - vehicles[j].x;
      const dy = vehicles[i].y - vehicles[j].y;
      if (Math.hypot(dx, dy) < VEHICLE_WIDTH) {
        count += 1;
      }
    }
  }
  return count;
}

export function stepWorld(world: WorldState): void {
  world.tickCount += 1;

  const queues = computeQueues(world.vehicles);
  const busy = isIntersectionBusy(world.vehicles);
  updateLights(world.lights, queues, busy);

  const aheadList = world.vehicles.map((_, idx) => findAheadDistance(world.vehicles, idx));

  const remaining: Vehicle[] = [];
  for (let i = 0; i < world.vehicles.length; i += 1) {
    const v = world.vehicles[i];
    const green = isGreen(world.lights, v.direction);
    const ahead = aheadList[i];
    let nextDist = v.distance + SPEED;

    if (!green && v.distance <= STOP_DIST && nextDist > STOP_DIST) {
      nextDist = STOP_DIST;
    }

    if (ahead !== null) {
      const maxDist = ahead - MIN_SPACING;
      if (nextDist > maxDist) {
        nextDist = Math.max(maxDist, v.distance);
      }
    }

    const movedDelta = nextDist - v.distance;
    v.distance = nextDist;
    const pos = position(v.direction, v.route, v.distance);
    v.x = pos.x;
    v.y = pos.y;
    v.angle = heading(v.direction, v.route, v.distance);
    v.velocity = movedDelta;
    v.aheadDistance = ahead !== null ? Math.max(0, ahead - v.distance) : null;
    v.status = classifyStatus(v, movedDelta);

    if (v.status === 'waiting') {
      v.waitTicks += 1;
    }

    if (hasExitedScreen(v)) {
      world.completedCount += 1;
      world.totalWaitTicksAccum += v.waitTicks;
      world.totalWaitVehicles += 1;
    } else {
      remaining.push(v);
    }
  }

  world.vehicles = remaining;
  world.collisionCount += detectCollisions(world.vehicles);

  if (world.tickCount % 30 === 0) {
    const q = computeQueues(world.vehicles);
    const totalQueued = q.North + q.East + q.South + q.West;
    const congestionPct = Math.round((totalQueued / (LANE_CAPACITY * 4)) * 100);
    const waiting = world.vehicles.filter((v) => v.status === 'waiting').length;
    world.history.push({
      tick: world.tickCount,
      total: world.vehicles.length,
      waiting,
      congestionPct,
    });
    if (world.history.length > 40) {
      world.history.shift();
    }
  }
}

export function findVehicleAt(world: WorldState, x: number, y: number): Vehicle | null {
  for (let i = world.vehicles.length - 1; i >= 0; i -= 1) {
    const v = world.vehicles[i];
    if (Math.hypot(v.x - x, v.y - y) <= 22) {
      return v;
    }
  }
  return null;
}

export function getSnapshot(world: WorldState, selectedVehicleId: number | null): SimulationSnapshot {
  const queues = computeQueues(world.vehicles);
  const intersectionBusy = isIntersectionBusy(world.vehicles);
  const waitingVehicles = world.vehicles.filter((v) => v.status === 'waiting').length;
  const movingVehicles = world.vehicles.length - waitingVehicles;
  const totalQueued = queues.North + queues.East + queues.South + queues.West;
  const congestionPct = Math.round((totalQueued / (LANE_CAPACITY * 4)) * 100);

  let waitSumTicks = world.totalWaitTicksAccum;
  let waitCount = world.totalWaitVehicles;
  for (const v of world.vehicles) {
    if (v.waitTicks > 0) {
      waitSumTicks += v.waitTicks;
      waitCount += 1;
    }
  }
  const avgWaitSeconds = waitCount > 0 ? waitSumTicks / waitCount / 60 : 0;

  const remainingTicks = Math.max(0, world.lights.phaseDurationTicks - world.lights.ticks);
  const remainingSeconds =
    world.lights.green === null && intersectionBusy ? 0 : remainingTicks / 60;

  const selectedVehicle =
    selectedVehicleId !== null
      ? world.vehicles.find((v) => v.id === selectedVehicleId) ?? null
      : null;

  return {
    tickCount: world.tickCount,
    totalVehicles: world.vehicles.length,
    movingVehicles,
    waitingVehicles,
    avgWaitSeconds,
    congestionPct,
    laneCapacity: LANE_CAPACITY,
    completedCount: world.completedCount,
    collisionCount: world.collisionCount,
    queues,
    intersectionBusy,
    lights: {
      green: world.lights.green,
      phaseLabel:
        world.lights.green === null
          ? intersectionBusy
            ? 'All-Red Clearance'
            : 'All-Red Transition'
          : `${world.lights.green} Green`,
      remainingSeconds,
      reason: world.lights.reason,
    },
    history: [...world.history],
    selectedVehicle: selectedVehicle ? { ...selectedVehicle } : null,
    vehicles: world.vehicles.map((v) => ({ ...v })),
  };
}
