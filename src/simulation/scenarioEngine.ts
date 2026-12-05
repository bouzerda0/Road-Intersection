import { getCountryRuleset } from './countryRules';
import type {
  ApproachDir,
  CountrySimulationRuleset,
  HighwayLaneKind,
  RoadScenarioId,
  ScenarioPedestrian,
  ScenarioSnapshot,
  ScenarioVehicle,
  ScenarioWorldState,
  TurnIntent,
  TwoAxisSignalState,
} from './scenarioTypes';

const APPROACHES: readonly ApproachDir[] = ['North', 'East', 'South', 'West'];
const TURNS: readonly TurnIntent[] = ['Right', 'Straight', 'Left'];

const INTER_STOP_DIST = 326;
const INTER_BOX_START = 345;
const INTER_BOX_END = 455;
const INTER_LANE_OFFSET = 25;

// Roundabout constants (centered at 400, 400)
const RB_CENTER = 400;
const RB_RING_R = 92;
const RB_OUTER_R = 118;
const RB_LANE_OFFSET = 24;
const RB_YIELD_DIST = 262;
const RB_ENTRY_ARC_START = 285;

// Pedestrian corridor constants
const CROSSWALK_X_MIN = 370;
const CROSSWALK_X_MAX = 430;
const CROSSWALK_STOP_MARGIN = 34;

export interface Point2D {
  x: number;
  y: number;
}

export function createTwoAxisSignals(ruleset: CountrySimulationRuleset): TwoAxisSignalState {
  return {
    activeAxis: 'NS',
    nsState: 'green',
    ewState: 'red',
    pedWalkNS: false,
    pedWalkEW: false,
    ticksInState: 0,
    nextAxis: 'EW',
    phaseLabel: 'North-South Green',
  };
}

export function createScenarioWorld(
  countryId: string,
  scenario: RoadScenarioId,
  seedTraffic = true
): ScenarioWorldState {
  const ruleset = getCountryRuleset(countryId);
  const world: ScenarioWorldState = {
    ruleset,
    scenario,
    vehicles: [],
    pedestrians: [],
    signals: createTwoAxisSignals(ruleset),
    tickCount: 0,
    nextVehicleId: 1,
    nextPedestrianId: 1,
    lastSpawnMs: null,
    completedCount: 0,
    pedestriansCrossed: 0,
    collisionCount: 0,
    activeNarration: buildInitialScenarioNarration(ruleset, scenario),
    lastNarrationTick: 0,
  };

  if (seedTraffic) {
    seedInitialScenarioEntities(world);
  }

  return world;
}

function buildInitialScenarioNarration(
  ruleset: CountrySimulationRuleset,
  scenario: RoadScenarioId
): string {
  switch (scenario) {
    case 'urban-intersection':
      return `${ruleset.countryName}: ${ruleset.urbanPriority.label} active.`;
    case 'roundabout':
      return `${ruleset.countryName}: ${ruleset.roundabout.priorityLabel} (${ruleset.roundabout.circulation}).`;
    case 'pedestrian-crossing':
      return `${ruleset.countryName}: ${ruleset.pedestrian.label} active.`;
    case 'traffic-light-intersection':
      return `${ruleset.countryName}: North-South green axis active; opposing East-West axis stopped.`;
    case 'highway-merge-exit':
      return `${ruleset.countryName} (${ruleset.highway.networkName}): Mainline priority over ${ruleset.highway.mergeSignLabel} entry ramp.`;
  }
}

function seedInitialScenarioEntities(world: ScenarioWorldState): void {
  const { scenario } = world;
  if (scenario === 'urban-intersection' || scenario === 'traffic-light-intersection') {
    const seeds: Array<{ approach: ApproachDir; turn: TurnIntent; progress: number }> = [
      { approach: 'North', turn: 'Straight', progress: 150 },
      { approach: 'South', turn: 'Left', progress: 170 },
      { approach: 'East', turn: 'Straight', progress: 140 },
      { approach: 'West', turn: 'Right', progress: 190 },
    ];
    for (const s of seeds) {
      spawnScenarioVehicle(world, 0, {
        approach: s.approach,
        turn: s.turn,
        initialProgress: s.progress,
        bypassCooldown: true,
      });
    }
    if (scenario === 'traffic-light-intersection') {
      spawnScenarioPedestrian(world, 'ns', 1);
      spawnScenarioPedestrian(world, 'ew', -1);
    }
  } else if (scenario === 'roundabout') {
    const seeds: Array<{ approach: ApproachDir; turn: TurnIntent; progress: number }> = [
      { approach: 'South', turn: 'Straight', progress: 220 },
      { approach: 'West', turn: 'Left', progress: 150 },
      { approach: 'North', turn: 'Right', progress: 110 },
      { approach: 'East', turn: 'Straight', progress: 60 },
    ];
    for (const s of seeds) {
      spawnScenarioVehicle(world, 0, {
        approach: s.approach,
        turn: s.turn,
        initialProgress: s.progress,
        bypassCooldown: true,
      });
    }
  } else if (scenario === 'pedestrian-crossing') {
    spawnScenarioVehicle(world, 0, {
      approach: 'West',
      turn: 'Straight',
      initialProgress: 120,
      bypassCooldown: true,
    });
    spawnScenarioVehicle(world, 0, {
      approach: 'East',
      turn: 'Straight',
      initialProgress: 180,
      bypassCooldown: true,
    });
    spawnScenarioPedestrian(world, 'midblock', 1);
    spawnScenarioPedestrian(world, 'midblock', -1);
  } else if (scenario === 'highway-merge-exit') {
    spawnScenarioVehicle(world, 0, {
      highwayLane: 'fast',
      initialProgress: 140,
      bypassCooldown: true,
    });
    spawnScenarioVehicle(world, 0, {
      highwayLane: 'cruise',
      initialProgress: 190,
      bypassCooldown: true,
    });
    spawnScenarioVehicle(world, 0, {
      highwayLane: 'ramp-in',
      initialProgress: 110,
      bypassCooldown: true,
    });
    spawnScenarioVehicle(world, 0, {
      highwayLane: 'ramp-out',
      initialProgress: 340,
      bypassCooldown: true,
    });
  }
}

export interface SpawnScenarioVehicleOptions {
  approach?: ApproachDir;
  turn?: TurnIntent;
  highwayLane?: HighwayLaneKind;
  initialProgress?: number;
  bypassCooldown?: boolean;
}

export function spawnScenarioVehicle(
  world: ScenarioWorldState,
  nowMs: number,
  options?: SpawnScenarioVehicleOptions
): ScenarioVehicle | null {
  if (!options?.bypassCooldown && world.lastSpawnMs !== null && nowMs - world.lastSpawnMs < 450) {
    return null;
  }

  const { scenario, ruleset } = world;
  const approach =
    options?.approach ??
    (scenario === 'pedestrian-crossing'
      ? Math.random() < 0.5
        ? 'West'
        : 'East'
      : APPROACHES[Math.floor(Math.random() * APPROACHES.length)]);
  const turn =
    options?.turn ??
    (scenario === 'pedestrian-crossing'
      ? 'Straight'
      : TURNS[Math.floor(Math.random() * TURNS.length)]);
  const highwayLane: HighwayLaneKind =
    options?.highwayLane ?? pickHighwayLane();
  const progress = options?.initialProgress ?? 0;

  // Enforce safe entry spacing
  for (const other of world.vehicles) {
    if (scenario === 'highway-merge-exit') {
      if (other.highwayLane === highwayLane && Math.abs(other.progress - progress) < 65) {
        return null;
      }
    } else if (other.approach === approach && Math.abs(other.progress - progress) < 58) {
      return null;
    }
  }

  const maxSpeed =
    scenario === 'highway-merge-exit'
      ? highwayLane === 'fast'
        ? 3.2
        : 2.65
      : scenario === 'pedestrian-crossing'
        ? 2.4
        : 2.15;

  const indicator: 'left' | 'right' | 'none' =
    turn === 'Left'
      ? 'left'
      : turn === 'Right'
        ? 'right'
        : highwayLane === 'ramp-out'
          ? ruleset.drivingSide === 'right'
            ? 'right'
            : 'left'
          : highwayLane === 'ramp-in'
            ? ruleset.drivingSide === 'right'
              ? 'left'
              : 'right'
            : 'none';

  const v: ScenarioVehicle = {
    id: world.nextVehicleId++,
    scenario,
    approach,
    turn,
    progress,
    speed: maxSpeed,
    maxSpeed,
    x: 0,
    y: 0,
    angle: 0,
    waitTicks: 0,
    stopHoldTicks: 0,
    arrivalTick: null,
    yieldingTo: null,
    turnedOnRed: false,
    indicator,
    braking: false,
    highwayLane,
    highwayTargetX: 840,
    mergingDone: false,
  };

  syncVehicleTransform(world, v);
  world.vehicles.push(v);
  world.lastSpawnMs = nowMs;
  return v;
}

function pickHighwayLane(): HighwayLaneKind {
  const r = Math.random();
  if (r < 0.28) return 'fast';
  if (r < 0.58) return 'cruise';
  if (r < 0.8) return 'ramp-in';
  return 'ramp-out';
}

export function spawnScenarioPedestrian(
  world: ScenarioWorldState,
  axis: 'ns' | 'ew' | 'midblock',
  side: 1 | -1
): ScenarioPedestrian {
  const ped: ScenarioPedestrian = {
    id: world.nextPedestrianId++,
    axis,
    side,
    offsetAlong: 0,
    state: 'approaching',
    x: 400,
    y: 400,
  };
  syncPedestrianCoords(world, ped);
  world.pedestrians.push(ped);
  return ped;
}

function syncPedestrianCoords(world: ScenarioWorldState, ped: ScenarioPedestrian): void {
  const laneShift = ((ped.id % 3) - 1) * 7;
  if (ped.axis === 'midblock') {
    const x = 400 + laneShift;
    const startY = ped.side === 1 ? 318 : 482;
    const endY = ped.side === 1 ? 482 : 318;
    ped.x = x;
    ped.y = startY + (endY - startY) * ped.offsetAlong;
    return;
  }

  if (ped.axis === 'ns') {
    // Crossing across North or South intersection approaches
    const y = ped.side === 1 ? 336 : 464;
    const startX = 342;
    const endX = 458;
    ped.x = startX + (endX - startX) * ped.offsetAlong;
    ped.y = y + laneShift * 0.4;
    return;
  }

  // Crossing across East or West intersection approaches
  const x = ped.side === 1 ? 336 : 464;
  const startY = 342;
  const endY = 458;
  ped.x = x + laneShift * 0.4;
  ped.y = startY + (endY - startY) * ped.offsetAlong;
}

export function getScenarioPathPose(
  ruleset: CountrySimulationRuleset,
  scenario: RoadScenarioId,
  approach: ApproachDir,
  turn: TurnIntent,
  progress: number,
  highwayLane: HighwayLaneKind = 'cruise'
): { x: number; y: number; angle: number } {
  if (scenario === 'pedestrian-crossing') {
    const rht = ruleset.drivingSide === 'right';
    const goEast = rht ? approach === 'West' : approach === 'East';
    if (goEast) {
      return { x: progress, y: 432, angle: 0 };
    }
    return { x: 800 - progress, y: 368, angle: Math.PI };
  }

  if (scenario === 'highway-merge-exit') {
    return getHighwayPose(ruleset, highwayLane, progress);
  }

  if (scenario === 'roundabout') {
    return getRoundaboutPose(ruleset, approach, turn, progress);
  }

  // Urban & Traffic-Light Intersections
  return getFourWayPose(ruleset.drivingSide, approach, turn, progress);
}

function getFourWayPose(
  drivingSide: 'right' | 'left',
  approach: ApproachDir,
  turn: TurnIntent,
  dist: number
): { x: number; y: number; angle: number } {
  const rightR = 30;
  const leftR = 80;
  const rightArc = (Math.PI / 2) * rightR;
  const leftArc = (Math.PI / 2) * leftR;
  const entryLen = 345;

  let cx = 400 + (drivingSide === 'right' ? INTER_LANE_OFFSET : -INTER_LANE_OFFSET);
  let cy = 800 - dist;
  let canonicalAngle = -Math.PI / 2;

  if (dist > entryLen) {
    const d = dist - entryLen;
    if (turn === 'Straight') {
      cy = 455 - d;
    } else if (drivingSide === 'right') {
      if (turn === 'Right') {
        if (d <= rightArc) {
          const a = d / rightR;
          cx = 455 - rightR * Math.cos(a);
          cy = 455 - rightR * Math.sin(a);
          canonicalAngle = -Math.PI / 2 + a;
        } else {
          cx = 455 + (d - rightArc);
          cy = 425;
          canonicalAngle = 0;
        }
      } else {
        if (d <= leftArc) {
          const a = d / leftR;
          cx = 345 + leftR * Math.cos(a);
          cy = 455 - leftR * Math.sin(a);
          canonicalAngle = -Math.PI / 2 - a;
        } else {
          cx = 345 - (d - leftArc);
          cy = 375;
          canonicalAngle = -Math.PI;
        }
      }
    } else {
      if (turn === 'Left') {
        if (d <= rightArc) {
          const a = d / rightR;
          cx = 345 + rightR * Math.cos(a);
          cy = 455 - rightR * Math.sin(a);
          canonicalAngle = -Math.PI / 2 - a;
        } else {
          cx = 345 - (d - rightArc);
          cy = 425;
          canonicalAngle = -Math.PI;
        }
      } else {
        if (d <= leftArc) {
          const a = d / leftR;
          cx = 455 - leftR * Math.cos(a);
          cy = 455 - leftR * Math.sin(a);
          canonicalAngle = -Math.PI / 2 + a;
        } else {
          cx = 455 + (d - leftArc);
          cy = 375;
          canonicalAngle = 0;
        }
      }
    }
  }

  return rotatePoseFromSouth(approach, cx, cy, canonicalAngle);
}

export function getRoundaboutArcStats(
  ruleset: CountrySimulationRuleset,
  turn: TurnIntent
): { entryTheta: number; exitTheta: number; ringArcLen: number } {
  const clockwise = ruleset.roundabout.circulation === 'clockwise';
  // Canonical South entry touches ring around theta0
  const offsetAngle = Math.asin(RB_LANE_OFFSET / RB_RING_R); // ~0.264 rad
  if (!clockwise) {
    // Counter-clockwise (South -> East=1st, North=2nd, West=3rd)
    const entryTheta = Math.PI / 2 - offsetAngle;
    const sweep =
      turn === 'Right'
        ? 0.56
        : turn === 'Straight'
          ? 0.56 + Math.PI / 2
          : 0.56 + Math.PI;
    return {
      entryTheta,
      exitTheta: entryTheta - sweep,
      ringArcLen: sweep * RB_RING_R,
    };
  }
  // Clockwise (South -> West=1st, North=2nd, East=3rd)
  const entryTheta = Math.PI / 2 + offsetAngle;
  const sweep =
    turn === 'Left'
      ? 0.56
      : turn === 'Straight'
        ? 0.56 + Math.PI / 2
        : 0.56 + Math.PI;
  return {
    entryTheta,
    exitTheta: entryTheta + sweep,
    ringArcLen: sweep * RB_RING_R,
  };
}

function getRoundaboutPose(
  ruleset: CountrySimulationRuleset,
  approach: ApproachDir,
  turn: TurnIntent,
  dist: number
): { x: number; y: number; angle: number } {
  const rht = ruleset.drivingSide === 'right';
  const laneX = RB_CENTER + (rht ? RB_LANE_OFFSET : -RB_LANE_OFFSET);
  const { entryTheta, ringArcLen } = getRoundaboutArcStats(ruleset, turn);
  const clockwise = ruleset.roundabout.circulation === 'clockwise';

  // Entry straight up to RB_ENTRY_ARC_START
  if (dist <= RB_ENTRY_ARC_START) {
    return rotatePoseFromSouth(approach, laneX, 800 - dist, -Math.PI / 2);
  }

  // Smooth short blend into ring
  const blendLen = 36;
  const ringStartPt = {
    x: RB_CENTER + RB_RING_R * Math.cos(entryTheta),
    y: RB_CENTER + RB_RING_R * Math.sin(entryTheta),
  };
  const ringEntryAngle = clockwise ? entryTheta + Math.PI / 2 : entryTheta - Math.PI / 2;

  if (dist <= RB_ENTRY_ARC_START + blendLen) {
    const t = (dist - RB_ENTRY_ARC_START) / blendLen;
    const sx = laneX;
    const sy = 800 - RB_ENTRY_ARC_START;
    const cx = sx + (ringStartPt.x - sx) * t;
    const cy = sy + (ringStartPt.y - sy) * t;
    const angle = -Math.PI / 2 + normalizeAngleDiff(ringEntryAngle, -Math.PI / 2) * t;
    return rotatePoseFromSouth(approach, cx, cy, angle);
  }

  const ringDist = dist - (RB_ENTRY_ARC_START + blendLen);
  if (ringDist <= ringArcLen) {
    const deltaTheta = ringDist / RB_RING_R;
    const theta = clockwise ? entryTheta + deltaTheta : entryTheta - deltaTheta;
    const cx = RB_CENTER + RB_RING_R * Math.cos(theta);
    const cy = RB_CENTER + RB_RING_R * Math.sin(theta);
    const angle = clockwise ? theta + Math.PI / 2 : theta - Math.PI / 2;
    return rotatePoseFromSouth(approach, cx, cy, angle);
  }

  // Exit straight onto target radial road
  const exitDist = ringDist - ringArcLen;
  const targetExitApproach = getTargetExitApproach(approach, turn);
  const exitLaneX = RB_CENTER + (rht ? RB_LANE_OFFSET : -RB_LANE_OFFSET);
  const exitStartY = RB_CENTER + RB_OUTER_R - 14;
  // Blend smoothly from ring end to exit lane start
  const endTheta = clockwise
    ? entryTheta + ringArcLen / RB_RING_R
    : entryTheta - ringArcLen / RB_RING_R;
  const ringEndPt = {
    x: RB_CENTER + RB_RING_R * Math.cos(endTheta),
    y: RB_CENTER + RB_RING_R * Math.sin(endTheta),
  };

  // Compute target exit start in global coords
  const exitStartGlobal = rotatePoseFromSouth(targetExitApproach, exitLaneX, exitStartY, Math.PI / 2);
  const ringEndGlobal = rotatePoseFromSouth(
    approach,
    ringEndPt.x,
    ringEndPt.y,
    clockwise ? endTheta + Math.PI / 2 : endTheta - Math.PI / 2
  );

  if (exitDist <= blendLen) {
    const t = exitDist / blendLen;
    return {
      x: ringEndGlobal.x + (exitStartGlobal.x - ringEndGlobal.x) * t,
      y: ringEndGlobal.y + (exitStartGlobal.y - ringEndGlobal.y) * t,
      angle:
        ringEndGlobal.angle +
        normalizeAngleDiff(exitStartGlobal.angle, ringEndGlobal.angle) * t,
    };
  }

  return rotatePoseFromSouth(
    targetExitApproach,
    exitLaneX,
    exitStartY + (exitDist - blendLen),
    Math.PI / 2
  );
}

function getTargetExitApproach(from: ApproachDir, turn: TurnIntent): ApproachDir {
  const order: ApproachDir[] = ['South', 'East', 'North', 'West'];
  const idx = order.indexOf(from);
  if (turn === 'Right') return order[(idx + 1) % 4];
  if (turn === 'Straight') return order[(idx + 2) % 4];
  return order[(idx + 3) % 4];
}

function getHighwayPose(
  ruleset: CountrySimulationRuleset,
  lane: HighwayLaneKind,
  progress: number
): { x: number; y: number; angle: number } {
  const rht = ruleset.drivingSide === 'right';
  const mirrorY = (yVal: number) => (rht ? yVal : 800 - yVal);
  const mirrorAngle = (a: number) => (rht ? a : -a);

  if (lane === 'fast') {
    return { x: progress, y: mirrorY(270), angle: 0 };
  }
  if (lane === 'cruise') {
    return { x: progress, y: mirrorY(330), angle: 0 };
  }

  if (lane === 'ramp-in') {
    // Diagonal on-ramp (0..220) -> parallel acceleration lane (220..410) -> smooth merge to cruise y=330 (410..480) -> cruise
    if (progress < 220) {
      const t = progress / 220;
      const x = 30 + 190 * t;
      const y = 590 - 195 * t; // reaches (220, 395)
      const angle = Math.atan2(-195, 190);
      return { x, y: mirrorY(y), angle: mirrorAngle(angle) };
    }
    if (progress < 410) {
      const x = 220 + (progress - 220);
      return { x, y: mirrorY(395), angle: 0 };
    }
    if (progress < 480) {
      const t = (progress - 410) / 70;
      const x = 410 + 70 * t;
      const y = 395 - 65 * t;
      const angle = Math.atan2(-65, 70);
      return { x, y: mirrorY(y), angle: mirrorAngle(angle) };
    }
    return { x: 480 + (progress - 480), y: mirrorY(330), angle: 0 };
  }

  // ramp-out: mainline cruise (0..450) -> smooth diverge into deceleration lane (450..520) -> deceleration (520..610) -> off-ramp diagonal (610..840)
  if (progress < 450) {
    return { x: progress, y: mirrorY(330), angle: 0 };
  }
  if (progress < 520) {
    const t = (progress - 450) / 70;
    const x = 450 + 70 * t;
    const y = 330 + 65 * t;
    const angle = Math.atan2(65, 70);
    return { x, y: mirrorY(y), angle: mirrorAngle(angle) };
  }
  if (progress < 610) {
    const x = 520 + (progress - 520);
    return { x, y: mirrorY(395), angle: 0 };
  }
  const t = (progress - 610) / 230;
  const x = 610 + 190 * t;
  const y = 395 + 195 * t;
  const angle = Math.atan2(195, 190);
  return { x, y: mirrorY(y), angle: mirrorAngle(angle) };
}

function rotatePoseFromSouth(
  dir: ApproachDir,
  cx: number,
  cy: number,
  canonicalAngle: number
): { x: number; y: number; angle: number } {
  const dx = cx - 400;
  const dy = cy - 400;
  switch (dir) {
    case 'South':
      return { x: 400 + dx, y: 400 + dy, angle: canonicalAngle };
    case 'West':
      return { x: 400 - dy, y: 400 + dx, angle: canonicalAngle + Math.PI / 2 };
    case 'North':
      return { x: 400 - dx, y: 400 - dy, angle: canonicalAngle + Math.PI };
    case 'East':
      return { x: 400 + dy, y: 400 - dx, angle: canonicalAngle - Math.PI / 2 };
  }
}

function normalizeAngleDiff(target: number, source: number): number {
  let diff = target - source;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function syncVehicleTransform(world: ScenarioWorldState, v: ScenarioVehicle): void {
  const pose = getScenarioPathPose(
    world.ruleset,
    world.scenario,
    v.approach,
    v.turn,
    v.progress,
    v.highwayLane
  );
  v.x = pose.x;
  v.y = pose.y;
  v.angle = pose.angle;
}

export function stepScenarioWorld(world: ScenarioWorldState): void {
  world.tickCount += 1;

  if (world.scenario === 'traffic-light-intersection') {
    stepTwoAxisSignals(world);
    stepIntersectionPedestrians(world);
  } else if (world.scenario === 'pedestrian-crossing') {
    stepMidblockPedestrians(world);
  }

  const nextVehicles: ScenarioVehicle[] = [];

  for (const v of world.vehicles) {
    const decision = evaluateVehicleControl(world, v);
    v.yieldingTo = decision.reason;

    if (decision.mustStop) {
      v.braking = true;
      v.speed = Math.max(0, v.speed - 0.25);
      if (v.speed < 0.05) {
        v.speed = 0;
        v.waitTicks += 1;
        v.stopHoldTicks += 1;
        if (v.arrivalTick === null) {
          v.arrivalTick = world.tickCount;
        }
      }
    } else {
      v.braking = decision.targetSpeed < v.speed - 0.1;
      if (v.speed < decision.targetSpeed) {
        v.speed = Math.min(decision.targetSpeed, v.speed + 0.12);
      } else if (v.speed > decision.targetSpeed) {
        v.speed = Math.max(decision.targetSpeed, v.speed - 0.18);
      }
    }

    if (decision.turnedOnRed) {
      v.turnedOnRed = true;
    }

    v.progress += v.speed;
    syncVehicleTransform(world, v);

    // Check screen exit
    const exited =
      v.progress > 960 ||
      v.x < -45 ||
      v.x > 845 ||
      v.y < -45 ||
      v.y > 845;

    if (exited) {
      world.completedCount += 1;
    } else {
      nextVehicles.push(v);
    }
  }

  world.vehicles = nextVehicles;
  world.collisionCount += countScenarioCollisions(world.vehicles);
  updateScenarioNarration(world);
}

function stepTwoAxisSignals(world: ScenarioWorldState): void {
  const sig = world.signals;
  const cfg = world.ruleset.trafficLights;
  sig.ticksInState += 1;

  const boxBusy = world.vehicles.some((v) => isInsideIntersectionBox(v));
  const pedsActive = world.pedestrians.some((p) => p.state === 'crossing');
  const pedsWaiting = world.pedestrians.some((p) => p.state === 'waiting');

  if (sig.activeAxis === 'NS' || sig.activeAxis === 'EW') {
    const isNS = sig.activeAxis === 'NS';
    const currentState = isNS ? sig.nsState : sig.ewState;

    if (currentState === 'red-amber') {
      if (sig.ticksInState >= cfg.redAmberTicks) {
        if (isNS) sig.nsState = 'green';
        else sig.ewState = 'green';
        sig.ticksInState = 0;
        sig.phaseLabel = `${sig.activeAxis === 'NS' ? 'North-South' : 'East-West'} Green`;
      }
      return;
    }

    if (currentState === 'green') {
      if (sig.ticksInState >= cfg.greenTicks) {
        if (isNS) sig.nsState = 'amber';
        else sig.ewState = 'amber';
        sig.ticksInState = 0;
        sig.phaseLabel = `${sig.activeAxis === 'NS' ? 'North-South' : 'East-West'} Amber`;
      }
      return;
    }

    if (currentState === 'amber') {
      if (sig.ticksInState >= cfg.amberTicks) {
        sig.nsState = 'red';
        sig.ewState = 'red';
        sig.nextAxis = isNS ? 'EW' : 'NS';
        sig.activeAxis = 'ALL_RED';
        sig.ticksInState = 0;
        sig.phaseLabel = 'All-Red Clearance';
      }
    }
    return;
  }

  // ALL_RED
  if (boxBusy) {
    sig.phaseLabel = 'All-Red Box Clearance';
    return;
  }

  if (!sig.pedWalkNS && !sig.pedWalkEW && pedsWaiting && sig.ticksInState >= 15) {
    sig.pedWalkNS = true;
    sig.pedWalkEW = true;
    sig.ticksInState = 0;
    sig.phaseLabel = 'Pedestrian Protected Walk';
    return;
  }

  if (sig.pedWalkNS || sig.pedWalkEW) {
    if (pedsActive || sig.ticksInState < 85) {
      sig.phaseLabel = 'Pedestrian Protected Walk';
      return;
    }
    sig.pedWalkNS = false;
    sig.pedWalkEW = false;
    sig.ticksInState = 0;
  }

  if (sig.ticksInState >= cfg.allRedTicks) {
    const next = sig.nextAxis;
    sig.activeAxis = next;
    sig.ticksInState = 0;
    if (cfg.hasPreGreenRedAmber) {
      if (next === 'NS') sig.nsState = 'red-amber';
      else sig.ewState = 'red-amber';
      sig.phaseLabel = `${next === 'NS' ? 'North-South' : 'East-West'} Red + Amber`;
    } else {
      if (next === 'NS') sig.nsState = 'green';
      else sig.ewState = 'green';
      sig.phaseLabel = `${next === 'NS' ? 'North-South' : 'East-West'} Green`;
    }
  }
}

function stepIntersectionPedestrians(world: ScenarioWorldState): void {
  if (world.tickCount % 120 === 0 && world.pedestrians.length < 4) {
    const axis = Math.random() < 0.5 ? 'ns' : 'ew';
    const side = Math.random() < 0.5 ? 1 : -1;
    spawnScenarioPedestrian(world, axis, side);
  }

  const walk = world.signals.pedWalkNS || world.signals.pedWalkEW;
  const remaining: ScenarioPedestrian[] = [];
  for (const ped of world.pedestrians) {
    if (ped.state === 'approaching') {
      ped.state = 'waiting';
    } else if (ped.state === 'waiting' && walk) {
      ped.state = 'crossing';
    } else if (ped.state === 'crossing') {
      ped.offsetAlong += 0.016;
      if (ped.offsetAlong >= 1) {
        world.pedestriansCrossed += 1;
        continue;
      }
    }
    syncPedestrianCoords(world, ped);
    remaining.push(ped);
  }
  world.pedestrians = remaining;
}

function stepMidblockPedestrians(world: ScenarioWorldState): void {
  if (world.tickCount % 140 === 0 && world.pedestrians.length < 3) {
    spawnScenarioPedestrian(world, 'midblock', Math.random() < 0.5 ? 1 : -1);
  }

  // Vehicles are clear of crosswalk if none are physically inside [CROSSWALK_X_MIN - 24, CROSSWALK_X_MAX + 24]
  const crosswalkClear = !world.vehicles.some(
    (v) => v.x >= CROSSWALK_X_MIN - 22 && v.x <= CROSSWALK_X_MAX + 22
  );

  const remaining: ScenarioPedestrian[] = [];
  for (const ped of world.pedestrians) {
    if (ped.state === 'approaching') {
      ped.offsetAlong = Math.min(0.14, ped.offsetAlong + 0.012);
      if (ped.offsetAlong >= 0.14) {
        ped.state = 'waiting';
      }
    } else if (ped.state === 'waiting') {
      if (crosswalkClear) {
        ped.state = 'crossing';
      }
    } else if (ped.state === 'crossing') {
      ped.offsetAlong += 0.014;
      if (ped.offsetAlong >= 0.88) {
        world.pedestriansCrossed += 1;
        continue;
      }
    }
    syncPedestrianCoords(world, ped);
    remaining.push(ped);
  }
  world.pedestrians = remaining;
}

function isInsideIntersectionBox(v: ScenarioVehicle): boolean {
  return v.x >= INTER_BOX_START - 6 && v.x <= INTER_BOX_END + 6 && v.y >= INTER_BOX_START - 6 && v.y <= INTER_BOX_END + 6;
}

function evaluateVehicleControl(
  world: ScenarioWorldState,
  v: ScenarioVehicle
): { mustStop: boolean; targetSpeed: number; reason: string | null; turnedOnRed?: boolean } {
  const { scenario, ruleset } = world;

  // 1. Safe physical car-following gap in same stream
  for (const other of world.vehicles) {
    if (other.id === v.id) continue;
    const sameStream =
      scenario === 'highway-merge-exit'
        ? other.highwayLane === v.highwayLane ||
          (Math.abs(other.y - v.y) < 26 && other.x > v.x)
        : other.approach === v.approach;

    if (sameStream && other.progress > v.progress) {
      const gap = other.progress - v.progress;
      if (gap < 48) {
        return { mustStop: true, targetSpeed: 0, reason: 'Following vehicle ahead' };
      }
      if (gap < 78) {
        return { mustStop: false, targetSpeed: Math.min(v.maxSpeed, other.speed * 0.9), reason: null };
      }
    }
  }

  // 2. Geometric collision-avoidance guard inside junctions
  if (scenario === 'urban-intersection' || scenario === 'traffic-light-intersection' || scenario === 'roundabout') {
    for (const other of world.vehicles) {
      if (other.id === v.id) continue;
      if (other.approach !== v.approach) {
        const dist = Math.hypot(other.x - v.x, other.y - v.y);
        // Only yield if we haven't entered or if other is ahead in our forward cone
        const forwardDot =
          Math.cos(v.angle) * (other.x - v.x) + Math.sin(v.angle) * (other.y - v.y);
        if (dist < 46 && forwardDot > 6) {
          return { mustStop: true, targetSpeed: 0, reason: 'Clearing conflicting vehicle' };
        }
      }
    }
  }

  if (scenario === 'pedestrian-crossing') {
    const activePed = world.pedestrians.some(
      (p) => p.state === 'waiting' || p.state === 'crossing'
    );
    const rht = ruleset.drivingSide === 'right';
    const goEast = rht ? v.approach === 'West' : v.approach === 'East';
    const stopX = goEast
      ? CROSSWALK_X_MIN - CROSSWALK_STOP_MARGIN
      : CROSSWALK_X_MAX + CROSSWALK_STOP_MARGIN;
    const distToStop = goEast ? stopX - v.x : v.x - stopX;

    if (activePed && distToStop >= -4 && distToStop <= 90) {
      if (distToStop <= 24) {
        return {
          mustStop: true,
          targetSpeed: 0,
          reason: `Yielding to pedestrian at ${ruleset.pedestrian.label}`,
        };
      }
      return {
        mustStop: false,
        targetSpeed: 1.0,
        reason: 'Slowing for pedestrian crossing',
      };
    }
    return { mustStop: false, targetSpeed: v.maxSpeed, reason: null };
  }

  if (scenario === 'highway-merge-exit') {
    if (v.highwayLane === 'ramp-in' && v.progress >= 340 && v.progress <= 415) {
      const conflict = world.vehicles.some(
        (other) =>
          other.id !== v.id &&
          (other.highwayLane === 'cruise' || other.highwayLane === 'ramp-out') &&
          other.x >= v.x - 68 &&
          other.x <= v.x + 68
      );
      if (conflict) {
        return {
          mustStop: true,
          targetSpeed: 0,
          reason: `Yielding at ${ruleset.highway.mergeSignLabel} for mainline traffic`,
        };
      }
    }
    if (v.highwayLane === 'ramp-out' && v.progress > 510) {
      return {
        mustStop: false,
        targetSpeed: 1.85,
        reason: `Decelerating on ${ruleset.highway.exitSignLabel}`,
      };
    }
    return { mustStop: false, targetSpeed: v.maxSpeed, reason: null };
  }

  if (scenario === 'roundabout') {
    if (v.progress >= RB_YIELD_DIST - 30 && v.progress <= RB_YIELD_DIST + 8) {
      const { entryTheta } = getRoundaboutArcStats(ruleset, v.turn);
      const clockwise = ruleset.roundabout.circulation === 'clockwise';
      const entryGlobalTheta = rotateThetaFromSouth(v.approach, entryTheta);

      const conflict = world.vehicles.some((other) => {
        if (other.id === v.id) return false;
        const dx = other.x - RB_CENTER;
        const dy = other.y - RB_CENTER;
        const r = Math.hypot(dx, dy);
        if (r > RB_OUTER_R + 6 || r < 55) return false;
        const otherTheta = Math.atan2(dy, dx);
        // Check upstream arc (1.35 rad before our entry point)
        const upstreamArc = clockwise
          ? normalizePositiveAngle(entryGlobalTheta - otherTheta)
          : normalizePositiveAngle(otherTheta - entryGlobalTheta);
        return upstreamArc < 1.35 || upstreamArc > Math.PI * 2 - 0.25;
      });

      if (conflict) {
        return {
          mustStop: true,
          targetSpeed: 0,
          reason: `Yielding at ${ruleset.roundabout.entrySignLabel} to circulating vehicle`,
        };
      }
    }
    return { mustStop: false, targetSpeed: v.maxSpeed, reason: null };
  }

  if (scenario === 'urban-intersection') {
    const rule = ruleset.urbanPriority.rule;
    const atEntry = v.progress >= INTER_STOP_DIST - 25 && v.progress <= INTER_STOP_DIST + 6;

    if (rule === 'four-way-stop' && atEntry) {
      if (v.arrivalTick === null) {
        v.arrivalTick = world.tickCount;
      }
      if (v.stopHoldTicks < 26) {
        return { mustStop: true, targetSpeed: 0, reason: 'Mandatory 4-way STOP' };
      }
      const boxOccupied = world.vehicles.some((o) => o.id !== v.id && isInsideIntersectionBox(o));
      const earlierWaiting = world.vehicles.some(
        (o) =>
          o.id !== v.id &&
          o.progress >= INTER_STOP_DIST - 20 &&
          o.progress <= INTER_STOP_DIST + 6 &&
          o.arrivalTick !== null &&
          (o.arrivalTick < v.arrivalTick! ||
            (o.arrivalTick === v.arrivalTick && o.approach === getRightApproach(v.approach)))
      );
      if (boxOccupied || earlierWaiting) {
        return { mustStop: true, targetSpeed: 0, reason: 'Waiting for earlier 4-way arrival' };
      }
    } else if ((rule === 'priorite-a-droite' || rule === 'rechts-vor-links') && atEntry) {
      if (v.arrivalTick === null) {
        v.arrivalTick = world.tickCount;
      }
      const rightDir = getRightApproach(v.approach);
      const vehicleOnRight = world.vehicles.some(
        (o) =>
          o.id !== v.id &&
          o.approach === rightDir &&
          o.progress >= 210 &&
          o.progress <= 450
      );
      const boxBusy = world.vehicles.some((o) => o.id !== v.id && isInsideIntersectionBox(o));
      // Deadlock tie-breaker if vehicle waited > 160 ticks and is earliest
      const allFourWaiting =
        world.vehicles.filter(
          (o) => o.progress >= INTER_STOP_DIST - 20 && o.progress <= INTER_STOP_DIST + 6
        ).length >= 3;
      const earliest = !world.vehicles.some(
        (o) =>
          o.id !== v.id &&
          o.progress >= INTER_STOP_DIST - 20 &&
          o.progress <= INTER_STOP_DIST + 6 &&
          (o.arrivalTick ?? 999999) < (v.arrivalTick ?? 999999)
      );

      if (boxBusy || (vehicleOnRight && !(allFourWaiting && earliest))) {
        return {
          mustStop: true,
          targetSpeed: 0,
          reason: `Yielding to ${rightDir} (${ruleset.urbanPriority.label})`,
        };
      }
    } else if (rule === 'major-minor-give-way' && atEntry) {
      const isMinor = v.approach === 'North' || v.approach === 'South';
      if (isMinor) {
        if (ruleset.countryId === 'jp' && v.stopHoldTicks < 24) {
          return { mustStop: true, targetSpeed: 0, reason: 'Mandatory stop at 止まれ (Tomare)' };
        }
        const majorConflict = world.vehicles.some(
          (o) =>
            o.id !== v.id &&
            (o.approach === 'East' || o.approach === 'West') &&
            o.progress >= 180 &&
            o.progress <= 475
        );
        if (majorConflict) {
          return {
            mustStop: true,
            targetSpeed: 0,
            reason: `Giving way to major East-West road (${ruleset.urbanPriority.stopSignText})`,
          };
        }
      }
    }

    return { mustStop: false, targetSpeed: v.maxSpeed, reason: null };
  }

  // traffic-light-intersection
  const isNS = v.approach === 'North' || v.approach === 'South';
  const axisState = isNS ? world.signals.nsState : world.signals.ewState;
  const atStopBar = v.progress >= INTER_STOP_DIST - 20 && v.progress <= INTER_STOP_DIST + 5;

  if (atStopBar && axisState !== 'green') {
    // Check permissive Right-Turn-On-Red (US & Canada only!)
    const canTurnOnRed =
      ruleset.trafficLights.permissiveTurnOnRed &&
      ruleset.drivingSide === 'right' &&
      v.turn === 'Right' &&
      v.stopHoldTicks >= 40 &&
      !world.signals.pedWalkNS &&
      !world.signals.pedWalkEW &&
      !world.vehicles.some((o) => o.id !== v.id && isInsideIntersectionBox(o)) &&
      !world.vehicles.some(
        (o) =>
          o.id !== v.id &&
          o.approach !== v.approach &&
          o.progress >= 250 &&
          o.progress <= 430
      );

    if (canTurnOnRed || v.turnedOnRed) {
      return {
        mustStop: false,
        targetSpeed: 1.75,
        reason: 'Permissive Right-Turn-On-Red after full stop',
        turnedOnRed: true,
      };
    }

    return {
      mustStop: true,
      targetSpeed: 0,
      reason:
        axisState === 'amber'
          ? 'Stopping on Amber signal'
          : axisState === 'red-amber'
            ? 'Preparing on Red + Amber'
            : 'Stopped at Red signal',
    };
  }

  // Yielding cross-turn (Left in RHT, Right in LHT) to opposing oncoming traffic
  const isCrossTurn =
    (ruleset.drivingSide === 'right' && v.turn === 'Left') ||
    (ruleset.drivingSide === 'left' && v.turn === 'Right');
  if (isCrossTurn && v.progress >= 352 && v.progress <= 372 && axisState === 'green') {
    const opposing = getOppositeApproach(v.approach);
    const oncoming = world.vehicles.some(
      (o) =>
        o.id !== v.id &&
        o.approach === opposing &&
        o.turn !== v.turn &&
        o.progress >= 260 &&
        o.progress <= 440
    );
    if (oncoming) {
      return {
        mustStop: true,
        targetSpeed: 0,
        reason: `Yielding to oncoming ${opposing} traffic before turning`,
      };
    }
  }

  return { mustStop: false, targetSpeed: v.maxSpeed, reason: null };
}

function getRightApproach(dir: ApproachDir): ApproachDir {
  switch (dir) {
    case 'South':
      return 'East';
    case 'East':
      return 'North';
    case 'North':
      return 'West';
    case 'West':
      return 'South';
  }
}

function getOppositeApproach(dir: ApproachDir): ApproachDir {
  switch (dir) {
    case 'South':
      return 'North';
    case 'North':
      return 'South';
    case 'East':
      return 'West';
    case 'West':
      return 'East';
  }
}

function rotateThetaFromSouth(dir: ApproachDir, theta: number): number {
  switch (dir) {
    case 'South':
      return theta;
    case 'West':
      return theta + Math.PI / 2;
    case 'North':
      return theta + Math.PI;
    case 'East':
      return theta - Math.PI / 2;
  }
}

function normalizePositiveAngle(a: number): number {
  let res = a % (Math.PI * 2);
  if (res < 0) res += Math.PI * 2;
  return res;
}

function countScenarioCollisions(vehicles: ScenarioVehicle[]): number {
  let count = 0;
  for (let i = 0; i < vehicles.length; i += 1) {
    for (let j = i + 1; j < vehicles.length; j += 1) {
      if (Math.hypot(vehicles[i].x - vehicles[j].x, vehicles[i].y - vehicles[j].y) < 18) {
        count += 1;
      }
    }
  }
  return count;
}

function updateScenarioNarration(world: ScenarioWorldState): void {
  const activeYield = world.vehicles.find((v) => v.yieldingTo && v.speed < 0.2);
  if (activeYield?.yieldingTo) {
    world.activeNarration = `${world.ruleset.countryName}: Vehicle #${activeYield.id} — ${activeYield.yieldingTo}.`;
    world.lastNarrationTick = world.tickCount;
    return;
  }

  const turnedOnRed = world.vehicles.find((v) => v.turnedOnRed);
  if (turnedOnRed) {
    world.activeNarration = `${world.ruleset.countryName}: Vehicle #${turnedOnRed.id} executed a legal Right-Turn-On-Red after full stop.`;
    world.lastNarrationTick = world.tickCount;
    return;
  }

  if (world.tickCount - world.lastNarrationTick > 80) {
    if (world.scenario === 'traffic-light-intersection') {
      world.activeNarration = `${world.ruleset.countryName}: ${world.signals.phaseLabel} — ${world.ruleset.trafficLights.description}`;
    } else {
      world.activeNarration = buildInitialScenarioNarration(world.ruleset, world.scenario);
    }
    world.lastNarrationTick = world.tickCount;
  }
}

export function getScenarioSnapshot(world: ScenarioWorldState): ScenarioSnapshot {
  const waitingVehicles = world.vehicles.filter((v) => v.speed < 0.2).length;
  let activeRuleTitle = '';
  let activeRuleDetail = '';
  let phaseLabel = '';

  switch (world.scenario) {
    case 'urban-intersection':
      activeRuleTitle = world.ruleset.urbanPriority.label;
      activeRuleDetail = world.ruleset.urbanPriority.description;
      phaseLabel = 'Priority Flow';
      break;
    case 'roundabout':
      activeRuleTitle = world.ruleset.roundabout.priorityLabel;
      activeRuleDetail = world.ruleset.roundabout.description;
      phaseLabel =
        world.ruleset.roundabout.circulation === 'clockwise'
          ? 'Clockwise Ring'
          : 'Counter-Clockwise Ring';
      break;
    case 'pedestrian-crossing':
      activeRuleTitle = world.ruleset.pedestrian.label;
      activeRuleDetail = world.ruleset.pedestrian.description;
      phaseLabel = world.pedestrians.some((p) => p.state === 'crossing')
        ? 'Pedestrians Crossing'
        : 'Traffic Flowing';
      break;
    case 'traffic-light-intersection':
      activeRuleTitle = 'Coordinated Two-Axis Signal Phases';
      activeRuleDetail = world.ruleset.trafficLights.description;
      phaseLabel = world.signals.phaseLabel;
      break;
    case 'highway-merge-exit':
      activeRuleTitle = `${world.ruleset.highway.networkName} (${world.ruleset.highway.speedLimitLabel})`;
      activeRuleDetail = world.ruleset.highway.description;
      phaseLabel = 'Expressway Merge & Exit';
      break;
  }

  return {
    scenario: world.scenario,
    countryName: world.ruleset.countryName,
    drivingSide: world.ruleset.drivingSide,
    tickCount: world.tickCount,
    activeVehicles: world.vehicles.length,
    waitingVehicles,
    completedCount: world.completedCount,
    pedestriansCrossed: world.pedestriansCrossed,
    collisionCount: world.collisionCount,
    phaseLabel,
    narration: world.activeNarration,
    activeRuleTitle,
    activeRuleDetail,
  };
}
