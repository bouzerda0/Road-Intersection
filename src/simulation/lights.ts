import type { DrivingSide } from '../data/countries';
import {
  ALL_RED_TICKS,
  BASE_GREEN_TICKS,
  CONGESTION_THRESHOLD,
  LANE_CAPACITY,
  MAX_GREEN_TICKS,
  MIN_GREEN_TICKS,
  RED_AMBER_TICKS,
  YELLOW_TICKS,
} from './config';
import {
  type Direction,
  type LightsState,
  type QueueMap,
  type Route,
  type SignalMap,
  type SignalPhaseGroup,
  type SimulationScenario,
} from './types';

export interface UpdateLightsOptions {
  drivingSide?: DrivingSide;
  hasPreGreenRedAmber?: boolean;
  blockedTurnDir?: Direction | null;
}

export function isCrossTurn(route: Route, drivingSide: DrivingSide = 'right'): boolean {
  return drivingSide === 'right' ? route === 'Left' : route === 'Right';
}

export function getOppositeDirection(dir: Direction): Direction {
  switch (dir) {
    case 'North':
      return 'South';
    case 'South':
      return 'North';
    case 'East':
      return 'West';
    case 'West':
      return 'East';
  }
}

export function areMovementsCompatible(
  aDir: Direction,
  aRoute: Route,
  bDir: Direction,
  bRoute: Route,
  drivingSide: DrivingSide = 'right'
): boolean {
  if (aDir === bDir) return true;
  if (getOppositeDirection(aDir) !== bDir) return false;
  return !isCrossTurn(aRoute, drivingSide) && !isCrossTurn(bRoute, drivingSide);
}

export function directionsForPhaseGroup(group: SignalPhaseGroup): Direction[] {
  switch (group) {
    case 'NS_COMPATIBLE':
      return ['North', 'South'];
    case 'EW_COMPATIBLE':
      return ['East', 'West'];
    case 'PROTECTED_NORTH':
      return ['North'];
    case 'PROTECTED_SOUTH':
      return ['South'];
    case 'PROTECTED_EAST':
      return ['East'];
    case 'PROTECTED_WEST':
      return ['West'];
    case 'PEDESTRIAN_WALK':
    case 'ALL_RED':
      return [];
  }
}

export function protectedGroupForDirection(dir: Direction): SignalPhaseGroup {
  switch (dir) {
    case 'North':
      return 'PROTECTED_NORTH';
    case 'South':
      return 'PROTECTED_SOUTH';
    case 'East':
      return 'PROTECTED_EAST';
    case 'West':
      return 'PROTECTED_WEST';
  }
}

export function describePhaseGroup(
  group: SignalPhaseGroup,
  drivingSide: DrivingSide = 'right'
): { phaseLabel: string; permittedMovementsLabel: string } {
  const nearTurn = drivingSide === 'right' ? 'Right' : 'Left';
  const crossTurn = drivingSide === 'right' ? 'Left' : 'Right';

  switch (group) {
    case 'NS_COMPATIBLE':
      return {
        phaseLabel: 'Phase A · N/S Compatible',
        permittedMovementsLabel: `N & S: Straight, ${nearTurn} (${crossTurn} yields)`,
      };
    case 'EW_COMPATIBLE':
      return {
        phaseLabel: 'Phase B · E/W Compatible',
        permittedMovementsLabel: `E & W: Straight, ${nearTurn} (${crossTurn} yields)`,
      };
    case 'PROTECTED_NORTH':
      return {
        phaseLabel: `Protected North ${crossTurn}`,
        permittedMovementsLabel: `North: Protected ${crossTurn}, Straight, ${nearTurn}`,
      };
    case 'PROTECTED_SOUTH':
      return {
        phaseLabel: `Protected South ${crossTurn}`,
        permittedMovementsLabel: `South: Protected ${crossTurn}, Straight, ${nearTurn}`,
      };
    case 'PROTECTED_EAST':
      return {
        phaseLabel: `Protected East ${crossTurn}`,
        permittedMovementsLabel: `East: Protected ${crossTurn}, Straight, ${nearTurn}`,
      };
    case 'PROTECTED_WEST':
      return {
        phaseLabel: `Protected West ${crossTurn}`,
        permittedMovementsLabel: `West: Protected ${crossTurn}, Straight, ${nearTurn}`,
      };
    case 'PEDESTRIAN_WALK':
      return {
        phaseLabel: 'Pedestrian Walk',
        permittedMovementsLabel: 'All Crosswalks: Walk (Vehicles Hold Red)',
      };
    case 'ALL_RED':
      return {
        phaseLabel: 'All-Red Clearance',
        permittedMovementsLabel: 'All Approaches: Hold Red',
      };
  }
}

function buildSignalsForDirections(
  activeDirs: Direction[],
  color: 'green' | 'yellow' | 'red-amber'
): SignalMap {
  return {
    North: activeDirs.includes('North') ? color : 'red',
    East: activeDirs.includes('East') ? color : 'red',
    South: activeDirs.includes('South') ? color : 'red',
    West: activeDirs.includes('West') ? color : 'red',
  };
}

export function applyGreenPhaseGroup(
  lights: LightsState,
  group: SignalPhaseGroup,
  drivingSide: DrivingSide = 'right'
): void {
  const dirs = directionsForPhaseGroup(group);
  const desc = describePhaseGroup(group, drivingSide);
  lights.phaseGroup = group;
  lights.phaseLabel = desc.phaseLabel;
  lights.permittedMovementsLabel = desc.permittedMovementsLabel;
  lights.greenDirections = dirs;
  lights.green = dirs[0] ?? null;
  lights.signals = buildSignalsForDirections(dirs, 'green');
  lights.phaseStage = dirs.length > 0 ? 'green' : 'all-red';
  lights.pedestrianWalk = group === 'PEDESTRIAN_WALK';
  if (group === 'NS_COMPATIBLE' || group === 'PROTECTED_NORTH' || group === 'PROTECTED_SOUTH') {
    lights.nextAxis = 'EW';
  } else if (group === 'EW_COMPATIBLE' || group === 'PROTECTED_EAST' || group === 'PROTECTED_WEST') {
    lights.nextAxis = 'NS';
  }
}

export function createLightsState(drivingSide: DrivingSide = 'right'): LightsState {
  const desc = describePhaseGroup('NS_COMPATIBLE', drivingSide);
  return {
    phaseGroup: 'NS_COMPATIBLE',
    phaseLabel: desc.phaseLabel,
    permittedMovementsLabel: desc.permittedMovementsLabel,
    signals: { North: 'green', East: 'red', South: 'green', West: 'red' },
    greenDirections: ['North', 'South'],
    phaseStage: 'green',
    nextAxis: 'EW',
    pendingProtectedDir: null,
    pendingNextGroup: null,
    green: 'North',
    ticks: 0,
    nextIndex: 1,
    phaseDurationTicks: BASE_GREEN_TICKS,
    reason: 'Phase A active: North & South compatible movements share green.',
    pedestrianWalk: false,
    pedestrianHoldTicks: 0,
  };
}

export function isGreen(lights: LightsState, dir: Direction): boolean {
  return lights.signals[dir] === 'green';
}

export function updateLights(
  lights: LightsState,
  queues: QueueMap,
  intersectionBusy: boolean,
  hasWaitingPedestrians = false,
  hasCrossingPedestrians = false,
  scenario: SimulationScenario = 'standard',
  options?: UpdateLightsOptions
): void {
  const drivingSide = options?.drivingSide ?? 'right';
  const hasPreGreenRedAmber = options?.hasPreGreenRedAmber ?? false;
  const blockedTurnDir = options?.blockedTurnDir ?? null;

  lights.ticks += 1;

  // Stage 1: Active GREEN phase (compatible group or protected turn)
  if (lights.phaseStage === 'green') {
    const activeDirs =
      lights.greenDirections.length > 0
        ? lights.greenDirections
        : directionsForPhaseGroup(lights.phaseGroup);
    const activeSet = new Set<Direction>(activeDirs);

    const activeTotal = activeDirs.reduce((sum, d) => sum + queues[d], 0);
    const activeMax = activeDirs.reduce((m, d) => Math.max(m, queues[d]), 0);

    const nsTotal = queues.North + queues.South;
    const ewTotal = queues.East + queues.West;
    const isNSGroup =
      lights.phaseGroup === 'NS_COMPATIBLE' ||
      lights.phaseGroup === 'PROTECTED_NORTH' ||
      lights.phaseGroup === 'PROTECTED_SOUTH';

    const opposingTotal = isNSGroup ? ewTotal : nsTotal;
    const opposingMax = isNSGroup
      ? Math.max(queues.East, queues.West)
      : Math.max(queues.North, queues.South);
    const opposingLabel = isNSGroup ? 'East/West' : 'North/South';
    const activeLabel =
      lights.phaseGroup === 'NS_COMPATIBLE'
        ? 'North & South'
        : lights.phaseGroup === 'EW_COMPATIBLE'
          ? 'East & West'
          : activeDirs[0] ?? 'Active';

    const isSharedGroup =
      lights.phaseGroup === 'NS_COMPATIBLE' || lights.phaseGroup === 'EW_COMPATIBLE';

    if (activeMax >= CONGESTION_THRESHOLD && opposingTotal <= activeTotal && lights.ticks < MAX_GREEN_TICKS) {
      lights.phaseDurationTicks = MAX_GREEN_TICKS;
      lights.reason = `${activeLabel} green extended for high group demand (${activeTotal} queued, peak ${activeMax}/${LANE_CAPACITY}).`;
    } else if (activeTotal > 0) {
      lights.phaseDurationTicks = BASE_GREEN_TICKS;
      lights.reason = `${activeLabel} serving ${activeTotal} queued vehicle${activeTotal === 1 ? '' : 's'}.`;
    } else {
      lights.phaseDurationTicks = BASE_GREEN_TICKS;
      lights.reason = `${activeLabel} compatible green active (lanes clear).`;
    }

    const reachedMax = lights.ticks >= MAX_GREEN_TICKS;
    const baseElapsed = lights.ticks >= BASE_GREEN_TICKS;
    const earlyYield =
      lights.ticks >= MIN_GREEN_TICKS &&
      activeTotal === 0 &&
      (opposingTotal > 0 || (scenario === 'pedestrian-priority' && hasWaitingPedestrians));
    const otherMoreCongested =
      opposingTotal > activeTotal && opposingMax >= CONGESTION_THRESHOLD && lights.ticks >= MIN_GREEN_TICKS;
    const normalYield =
      activeMax < CONGESTION_THRESHOLD &&
      (opposingTotal > 0 || (scenario === 'pedestrian-priority' && hasWaitingPedestrians));

    // Schedule a protected turn phase if a cross-turn vehicle in the shared group is blocked by opposing traffic
    const needsProtectedTurn =
      isSharedGroup &&
      blockedTurnDir !== null &&
      activeSet.has(blockedTurnDir) &&
      lights.ticks >= MIN_GREEN_TICKS + 30;

    if (
      reachedMax ||
      earlyYield ||
      needsProtectedTurn ||
      (baseElapsed && (activeTotal === 0 || otherMoreCongested || normalYield))
    ) {
      let transitionReason = `Yellow clearance after ${activeLabel} phase.`;
      if (needsProtectedTurn && blockedTurnDir) {
        lights.pendingProtectedDir = blockedTurnDir;
        transitionReason = `Clearing ${activeLabel} to grant Protected ${blockedTurnDir} turn phase.`;
      } else if (reachedMax) {
        transitionReason = `Yellow clearance after ${activeLabel} reached max green cap.`;
      } else if (otherMoreCongested) {
        transitionReason = `Yielding ${activeLabel} so ${opposingLabel} group (${opposingTotal} queued) can clear.`;
      } else if (earlyYield) {
        transitionReason = `${activeLabel} cleared; transitioning to ${opposingLabel} compatible group.`;
      }

      lights.phaseStage = 'yellow';
      lights.signals = buildSignalsForDirections(activeDirs, 'yellow');
      lights.greenDirections = [];
      lights.green = null;
      lights.ticks = 0;
      lights.phaseDurationTicks = YELLOW_TICKS;
      lights.phaseLabel = 'Yellow Clearance';
      lights.permittedMovementsLabel = 'Approaching vehicles stop; box traffic clears';
      lights.reason = transitionReason;
    }
    return;
  }

  // Stage 2: YELLOW clearance interval
  if (lights.phaseStage === 'yellow') {
    if (lights.ticks >= YELLOW_TICKS) {
      lights.phaseStage = 'all-red';
      lights.phaseGroup = 'ALL_RED';
      lights.signals = { North: 'red', East: 'red', South: 'red', West: 'red' };
      lights.greenDirections = [];
      lights.green = null;
      lights.ticks = 0;
      lights.phaseDurationTicks = ALL_RED_TICKS;
      lights.phaseLabel = 'All-Red Clearance';
      lights.permittedMovementsLabel = 'All Approaches: Hold Red';
      lights.reason = 'All-red safety interval clearing intersection box.';
    }
    return;
  }

  // Stage 3: PRE-GREEN RED+AMBER (UK & Germany)
  if (lights.phaseStage === 'red-amber') {
    if (lights.ticks >= RED_AMBER_TICKS && lights.pendingNextGroup) {
      const nextGroup = lights.pendingNextGroup;
      lights.pendingNextGroup = null;
      applyGreenPhaseGroup(lights, nextGroup, drivingSide);
      lights.ticks = 0;
      const dirs = lights.greenDirections;
      const groupQ = dirs.reduce((s, d) => s + queues[d], 0);
      const peakQ = dirs.reduce((m, d) => Math.max(m, queues[d]), 0);
      lights.phaseDurationTicks = peakQ >= CONGESTION_THRESHOLD ? MAX_GREEN_TICKS : BASE_GREEN_TICKS;
      lights.reason = `${lights.phaseLabel} active (${groupQ} queued).`;
    }
    return;
  }

  // Stage 4: PEDESTRIAN WALK phase
  if (lights.phaseStage === 'pedestrian') {
    lights.pedestrianHoldTicks += 1;
    lights.pedestrianWalk = true;
    const minHold = scenario === 'pedestrian-priority' ? 120 : 80;
    if (hasCrossingPedestrians || lights.pedestrianHoldTicks < minHold) {
      lights.reason = 'All approaches hold red while pedestrians cross marked crosswalks.';
      return;
    }
    lights.pedestrianWalk = false;
    lights.phaseStage = 'all-red';
    lights.phaseGroup = 'ALL_RED';
    lights.ticks = ALL_RED_TICKS;
    return;
  }

  // Stage 5: ALL-RED clearance & adaptive group selection
  if (intersectionBusy) {
    lights.pedestrianWalk = false;
    lights.phaseLabel = 'All-Red Clearance';
    lights.reason = 'All-red safety hold while vehicles finish clearing the intersection.';
    return;
  }

  if (hasWaitingPedestrians && lights.pendingProtectedDir === null && lights.ticks >= 10) {
    lights.phaseStage = 'pedestrian';
    lights.phaseGroup = 'PEDESTRIAN_WALK';
    lights.pedestrianWalk = true;
    lights.pedestrianHoldTicks = 0;
    lights.phaseDurationTicks = scenario === 'pedestrian-priority' ? 140 : 95;
    lights.phaseLabel = 'Pedestrian Walk';
    lights.permittedMovementsLabel = 'All Crosswalks: Walk (Vehicles Hold Red)';
    lights.reason = 'All-red Pedestrian Walk phase active across crosswalks.';
    return;
  }

  if (lights.ticks >= ALL_RED_TICKS) {
    let chosenGroup: SignalPhaseGroup;

    if (lights.pendingProtectedDir !== null) {
      chosenGroup = protectedGroupForDirection(lights.pendingProtectedDir);
      lights.pendingProtectedDir = null;
    } else {
      const nsTotal = queues.North + queues.South;
      const ewTotal = queues.East + queues.West;

      if (nsTotal > ewTotal) {
        chosenGroup = 'NS_COMPATIBLE';
      } else if (ewTotal > nsTotal) {
        chosenGroup = 'EW_COMPATIBLE';
      } else {
        chosenGroup = lights.nextAxis === 'NS' ? 'NS_COMPATIBLE' : 'EW_COMPATIBLE';
      }
    }

    const dirs = directionsForPhaseGroup(chosenGroup);
    const groupQ = dirs.reduce((s, d) => s + queues[d], 0);
    const peakQ = dirs.reduce((m, d) => Math.max(m, queues[d]), 0);

    if (hasPreGreenRedAmber) {
      lights.pendingNextGroup = chosenGroup;
      lights.phaseStage = 'red-amber';
      lights.phaseGroup = chosenGroup;
      lights.signals = buildSignalsForDirections(dirs, 'red-amber');
      lights.greenDirections = [];
      lights.green = null;
      lights.ticks = 0;
      lights.phaseDurationTicks = RED_AMBER_TICKS;
      lights.phaseLabel = 'Red + Amber Prepare';
      lights.permittedMovementsLabel = describePhaseGroup(chosenGroup, drivingSide).permittedMovementsLabel;
      lights.reason = `Preparing ${lights.permittedMovementsLabel} (Red + Amber).`;
      return;
    }

    applyGreenPhaseGroup(lights, chosenGroup, drivingSide);
    lights.ticks = 0;
    lights.phaseDurationTicks = peakQ >= CONGESTION_THRESHOLD ? MAX_GREEN_TICKS : BASE_GREEN_TICKS;

    if (chosenGroup.startsWith('PROTECTED_')) {
      lights.reason = `${lights.phaseLabel} activated to clear protected cross-turning traffic.`;
    } else if (peakQ >= CONGESTION_THRESHOLD) {
      lights.reason = `${lights.phaseLabel} prioritized for high group demand (${groupQ} queued).`;
    } else if (groupQ > 0) {
      lights.reason = `${lights.phaseLabel} granted green together for ${groupQ} waiting vehicle${groupQ === 1 ? '' : 's'}.`;
    } else {
      lights.reason = `${lights.phaseLabel} active in standard coordinated rotation.`;
    }
  } else {
    lights.phaseLabel = 'All-Red Transition';
    lights.reason = 'All-red transition buffer before next compatible phase.';
  }
}
