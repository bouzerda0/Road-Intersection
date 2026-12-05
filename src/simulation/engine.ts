import type { CountryTrafficProfile } from '../data/countries';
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
import {
  areMovementsCompatible,
  createLightsState,
  getOppositeDirection,
  isCrossTurn,
  isGreen,
  updateLights,
} from './lights';
import { heading, intersectionExitDist, position } from './path';
import {
  DIRECTIONS,
  ROUTES,
  type Direction,
  type Pedestrian,
  type QueueMap,
  type Route,
  type SimulationScenario,
  type SimulationSnapshot,
  type TrafficDensity,
  type Vehicle,
  type VehicleStatus,
  type WorldConfig,
  type WorldState,
} from './types';

export interface CreateWorldOptions {
  country?: CountryTrafficProfile;
  scenario?: SimulationScenario;
  enablePedestrians?: boolean;
}

export function buildWorldConfig(options?: CreateWorldOptions): WorldConfig {
  const country = options?.country;
  return {
    countryId: country?.id ?? 'us',
    countryName: country?.name ?? 'United States',
    drivingSide: country?.drivingSide ?? 'right',
    centerDividerColor: country?.simulationConfig.centerDividerColor ?? 'yellow',
    crosswalkStyle: country?.simulationConfig.crosswalkStyle ?? 'continental',
    greenLightColor: country?.simulationConfig.greenLightColor ?? 'emerald',
    signalMounting: country?.simulationConfig.signalMounting ?? 'vertical',
    hasPreGreenRedAmber: country?.id === 'uk' || country?.id === 'de',
    permissiveTurnOnRed: country?.simulationConfig.permissiveTurnOnRed ?? false,
    enablePedestrians: options?.enablePedestrians ?? false,
    scenario: options?.scenario ?? 'standard',
  };
}

export function densityIntervalMs(density: TrafficDensity): number {
  if (density === 'low') return 2100;
  if (density === 'high') return 650;
  return 1150;
}

export function createWorld(seedInitialTraffic = true, options?: CreateWorldOptions): WorldState {
  const config = buildWorldConfig(options);
  const lights = createLightsState(config.drivingSide);
  const world: WorldState = {
    config,
    vehicles: [],
    pedestrians: [],
    lights,
    nextVehicleId: 1,
    nextPedestrianId: 1,
    lastSpawnByGlobalMs: null,
    tickCount: 0,
    completedCount: 0,
    pedestriansCrossedCount: 0,
    totalWaitTicksAccum: 0,
    totalWaitVehicles: 0,
    collisionCount: 0,
    narration: buildDefaultNarration(config, lights.phaseLabel),
    lastNarrationTick: 0,
    history: [{ tick: 0, total: 0, waiting: 0, congestionPct: 0 }],
  };

  if (seedInitialTraffic) {
    const initialSeeds = buildInitialSeeds(config.scenario);
    for (const seed of initialSeeds) {
      const pos = position(seed.dir, seed.route, seed.dist, config.drivingSide);
      const angle = heading(seed.dir, seed.route, seed.dist, config.drivingSide);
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

  if (config.enablePedestrians) {
    seedPedestrians(world, config.scenario === 'pedestrian-priority' ? 4 : 2);
  }

  return world;
}

function buildInitialSeeds(
  scenario: SimulationScenario
): Array<{ dir: Direction; route: Route; dist: number }> {
  if (scenario === 'high-congestion') {
    return [
      { dir: 'West', route: 'Straight', dist: 270 },
      { dir: 'West', route: 'Left', dist: 210 },
      { dir: 'West', route: 'Right', dist: 150 },
      { dir: 'West', route: 'Straight', dist: 90 },
      { dir: 'North', route: 'Straight', dist: 220 },
      { dir: 'South', route: 'Left', dist: 180 },
      { dir: 'East', route: 'Right', dist: 140 },
    ];
  }

  if (scenario === 'turn-on-red-demo') {
    return [
      { dir: 'South', route: 'Right', dist: 295 },
      { dir: 'East', route: 'Right', dist: 260 },
      { dir: 'North', route: 'Straight', dist: 160 },
    ];
  }

  return [
    { dir: 'North', route: 'Straight', dist: 160 },
    { dir: 'South', route: 'Left', dist: 210 },
    { dir: 'East', route: 'Right', dist: 190 },
    { dir: 'West', route: 'Straight', dist: 120 },
  ];
}

function seedPedestrians(world: WorldState, count: number): void {
  const spots: Direction[] = ['North', 'South', 'East', 'West'];
  for (let i = 0; i < count; i += 1) {
    const crosswalk = spots[i % spots.length];
    world.pedestrians.push({
      id: world.nextPedestrianId++,
      crosswalk,
      progress: 0,
      directionSign: i % 2 === 0 ? 1 : -1,
      state: 'waiting',
    });
  }
}

function buildDefaultNarration(config: WorldConfig, phaseLabel: string): string {
  const sideText =
    config.drivingSide === 'left' ? 'Left-hand traffic' : 'Right-hand traffic';
  const signalNote =
    config.greenLightColor === 'cyan' ? 'blue-green (ao) go phase' : 'coordinated phase';
  return `${config.countryName} (${sideText}): ${phaseLabel} (${signalNote}) active.`;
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
  const pos = position(dir, route, 0, world.config.drivingSide);
  const angle = heading(dir, route, 0, world.config.drivingSide);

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
  const route =
    world.config.scenario === 'turn-on-red-demo' && Math.random() < 0.6
      ? world.config.drivingSide === 'right'
        ? 'Right'
        : 'Left'
      : undefined;
  return spawnVehicle(world, dir, nowMs, route);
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

export function isIntersectionBusy(
  vehicles: Vehicle[],
  drivingSide: 'left' | 'right' = 'right'
): boolean {
  for (const v of vehicles) {
    if (v.distance > STOP_DIST && v.distance < intersectionExitDist(v.route, drivingSide)) {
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

function classifyStatus(
  v: Vehicle,
  movedDelta: number,
  drivingSide: 'left' | 'right'
): VehicleStatus {
  const exitDist = intersectionExitDist(v.route, drivingSide);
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

function hasBoxGeometryConflict(world: WorldState, v: Vehicle): boolean {
  const drivingSide = world.config.drivingSide;
  const vExit = intersectionExitDist(v.route, drivingSide);
  const vPoints: Array<{ x: number; y: number }> = [];
  for (let d = Math.max(v.distance, STOP_DIST); d <= vExit; d += 16) {
    vPoints.push(position(v.direction, v.route, d, drivingSide));
  }

  for (const other of world.vehicles) {
    if (other.id === v.id || other.direction === v.direction) continue;
    const oExit = intersectionExitDist(other.route, drivingSide);
    if (other.distance <= STOP_DIST || other.distance >= oExit) continue;

    if (areMovementsCompatible(v.direction, v.route, other.direction, other.route, drivingSide)) {
      continue;
    }

    for (let od = other.distance; od <= oExit; od += 16) {
      const op = position(other.direction, other.route, od, drivingSide);
      for (const vp of vPoints) {
        if (Math.hypot(vp.x - op.x, vp.y - op.y) < VEHICLE_LEN + 6) {
          return true;
        }
      }
    }
  }
  return false;
}

function hasIntersectionEntryConflict(world: WorldState, v: Vehicle): boolean {
  if (hasBoxGeometryConflict(world, v)) return true;

  const drivingSide = world.config.drivingSide;
  const isShared =
    world.lights.phaseGroup === 'NS_COMPATIBLE' ||
    world.lights.phaseGroup === 'EW_COMPATIBLE';

  if (isShared && isCrossTurn(v.route, drivingSide)) {
    const opposing = getOppositeDirection(v.direction);
    if (world.lights.signals[opposing] === 'green') {
      for (const other of world.vehicles) {
        if (other.id === v.id || other.direction !== opposing) continue;
        const oExit = intersectionExitDist(other.route, drivingSide);
        if (other.distance > STOP_DIST && other.distance < oExit) {
          return true;
        }
        if (other.distance >= STOP_DIST - 125 && other.distance <= STOP_DIST) {
          if (!isCrossTurn(other.route, drivingSide) || other.id < v.id) {
            return true;
          }
        }
      }
    }
  }

  return false;
}

function findBlockedCrossTurnDirection(world: WorldState): Direction | null {
  if (
    world.lights.phaseStage !== 'green' ||
    (world.lights.phaseGroup !== 'NS_COMPATIBLE' && world.lights.phaseGroup !== 'EW_COMPATIBLE')
  ) {
    return null;
  }

  const drivingSide = world.config.drivingSide;
  for (const v of world.vehicles) {
    if (
      world.lights.signals[v.direction] === 'green' &&
      isCrossTurn(v.route, drivingSide) &&
      v.distance >= STOP_DIST - 2 &&
      v.distance <= STOP_DIST + 0.5 &&
      v.waitTicks >= 40
    ) {
      return v.direction;
    }
  }
  return null;
}

function canExecuteTurnOnRed(world: WorldState, v: Vehicle, busy: boolean): boolean {
  if (!world.config.permissiveTurnOnRed) return false;
  if (world.config.drivingSide !== 'right') return false;
  if (v.route !== 'Right') return false;
  if (v.distance < STOP_DIST - 1 || v.distance > STOP_DIST) return false;
  if (v.waitTicks < 45) return false;
  if (busy || world.lights.pedestrianWalk) return false;
  if (world.pedestrians.some((p) => p.state === 'crossing')) return false;

  // Ensure no green/yellow-phase vehicle is entering or close to the intersection box
  for (const other of world.vehicles) {
    if (other.id === v.id) continue;
    const sig = world.lights.signals[other.direction];
    if ((sig === 'green' || sig === 'yellow') && other.distance > LANE_LENGTH - 150) {
      return false;
    }
  }

  return true;
}

function stepPedestrians(world: WorldState): void {
  if (!world.config.enablePedestrians) return;

  const targetMax = world.config.scenario === 'pedestrian-priority' ? 6 : 3;
  const spawnInterval = world.config.scenario === 'pedestrian-priority' ? 55 : 135;

  if (world.tickCount % spawnInterval === 0 && world.pedestrians.length < targetMax) {
    const crosswalk = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
    world.pedestrians.push({
      id: world.nextPedestrianId++,
      crosswalk,
      progress: 0,
      directionSign: Math.random() < 0.5 ? 1 : -1,
      state: 'waiting',
    });
  }

  const walkAllowed = world.lights.pedestrianWalk && !isIntersectionBusy(world.vehicles, world.config.drivingSide);
  const nextPeds: Pedestrian[] = [];

  for (const ped of world.pedestrians) {
    if (ped.state === 'crossing') {
      ped.progress += 0.015;
      if (ped.progress >= 1) {
        world.pedestriansCrossedCount += 1;
      } else {
        nextPeds.push(ped);
      }
    } else if (walkAllowed) {
      ped.state = 'crossing';
      ped.progress = 0.02;
      nextPeds.push(ped);
    } else {
      nextPeds.push(ped);
    }
  }

  world.pedestrians = nextPeds;
}

export function stepWorld(world: WorldState): void {
  world.tickCount += 1;

  const drivingSide = world.config.drivingSide;
  const queues = computeQueues(world.vehicles);
  const busy = isIntersectionBusy(world.vehicles, drivingSide);
  const hasWaitingPedestrians = world.pedestrians.some((p) => p.state === 'waiting');
  const hasCrossingPedestrians = world.pedestrians.some((p) => p.state === 'crossing');

  const blockedTurnDir = findBlockedCrossTurnDirection(world);

  updateLights(
    world.lights,
    queues,
    busy,
    hasWaitingPedestrians,
    hasCrossingPedestrians,
    world.config.scenario,
    {
      drivingSide,
      hasPreGreenRedAmber: world.config.hasPreGreenRedAmber,
      blockedTurnDir,
    }
  );
  stepPedestrians(world);

  const aheadList = world.vehicles.map((_, idx) => findAheadDistance(world.vehicles, idx));
  let turnOnRedTriggered: Vehicle | null = null;

  const remaining: Vehicle[] = [];
  for (let i = 0; i < world.vehicles.length; i += 1) {
    const v = world.vehicles[i];
    const green = isGreen(world.lights, v.direction);
    const ahead = aheadList[i];
    let nextDist = v.distance + SPEED;

    if (v.distance <= STOP_DIST && nextDist > STOP_DIST) {
      if (!green) {
        if (v.turnedOnRed || canExecuteTurnOnRed(world, v, busy)) {
          v.turnedOnRed = true;
          turnOnRedTriggered = v;
        } else {
          nextDist = STOP_DIST;
        }
      } else if (hasIntersectionEntryConflict(world, v)) {
        nextDist = STOP_DIST;
      }
    }

    if (ahead !== null) {
      const maxDist = ahead - MIN_SPACING;
      if (nextDist > maxDist) {
        nextDist = Math.max(maxDist, v.distance);
      }
    }

    const movedDelta = nextDist - v.distance;
    v.distance = nextDist;
    const pos = position(v.direction, v.route, v.distance, drivingSide);
    v.x = pos.x;
    v.y = pos.y;
    v.angle = heading(v.direction, v.route, v.distance, drivingSide);
    v.velocity = movedDelta;
    v.aheadDistance = ahead !== null ? Math.max(0, ahead - v.distance) : null;
    v.status = classifyStatus(v, movedDelta, drivingSide);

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

  // Update contextual educational narration
  if (turnOnRedTriggered) {
    world.narration = `${world.config.countryName}: Vehicle #${turnOnRedTriggered.id} completed a full stop and turned right on red while cross lanes were clear.`;
    world.lastNarrationTick = world.tickCount;
  } else if (world.lights.pedestrianWalk) {
    world.narration = `${world.config.countryName}: Pedestrian Walk phase active — all approaches hold at red while pedestrians cross.`;
  } else if (world.tickCount - world.lastNarrationTick > 90) {
    world.narration = `${world.config.countryName} (${
      drivingSide === 'left' ? 'Left-Hand' : 'Right-Hand'
    }): ${world.lights.reason}`;
  }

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
  const intersectionBusy = isIntersectionBusy(world.vehicles, world.config.drivingSide);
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
    pedestriansCrossedCount: world.pedestriansCrossedCount,
    collisionCount: world.collisionCount,
    queues,
    intersectionBusy,
    pedestrianWalk: world.lights.pedestrianWalk,
    drivingSide: world.config.drivingSide,
    narration: world.narration,
    lights: {
      green: world.lights.greenDirections[0] ?? null,
      greenDirections: [...world.lights.greenDirections],
      signals: { ...world.lights.signals },
      phaseGroup: world.lights.phaseGroup,
      phaseLabel: world.lights.pedestrianWalk
        ? 'Pedestrian Walk'
        : world.lights.phaseStage === 'all-red' && intersectionBusy
          ? 'All-Red Clearance'
          : world.lights.phaseLabel,
      permittedMovementsLabel: world.lights.permittedMovementsLabel,
      remainingSeconds,
      reason: world.lights.reason,
    },
    history: [...world.history],
    selectedVehicle: selectedVehicle ? { ...selectedVehicle } : null,
    vehicles: world.vehicles.map((v) => ({ ...v })),
  };
}
