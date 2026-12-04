import {
  ALL_RED_TICKS,
  BASE_GREEN_TICKS,
  CONGESTION_THRESHOLD,
  LANE_CAPACITY,
  MAX_GREEN_TICKS,
  MIN_GREEN_TICKS,
} from './config';
import { DIRECTIONS, type Direction, type LightsState, type QueueMap } from './types';

export function createLightsState(): LightsState {
  return {
    green: 'North',
    ticks: 0,
    nextIndex: 1,
    phaseDurationTicks: BASE_GREEN_TICKS,
    reason: 'NORTH green active in standard rotation.',
  };
}

export function isGreen(lights: LightsState, dir: Direction): boolean {
  return lights.green === dir;
}

export function updateLights(
  lights: LightsState,
  queues: QueueMap,
  intersectionBusy: boolean
): void {
  lights.ticks += 1;

  if (lights.green !== null) {
    const active = lights.green;
    const currentQ = queues[active];
    let maxOtherQ = 0;
    let busiestOther: Direction | null = null;

    for (const dir of DIRECTIONS) {
      if (dir !== active && queues[dir] > maxOtherQ) {
        maxOtherQ = queues[dir];
        busiestOther = dir;
      }
    }

    if (currentQ >= CONGESTION_THRESHOLD && maxOtherQ <= currentQ && lights.ticks < MAX_GREEN_TICKS) {
      lights.phaseDurationTicks = MAX_GREEN_TICKS;
      lights.reason = `${active.toUpperCase()} green extended due to high queue density (${currentQ}/${LANE_CAPACITY}).`;
    } else if (currentQ > 0) {
      lights.phaseDurationTicks = BASE_GREEN_TICKS;
      lights.reason = `${active.toUpperCase()} serving ${currentQ} queued vehicle${currentQ === 1 ? '' : 's'}.`;
    } else {
      lights.phaseDurationTicks = BASE_GREEN_TICKS;
      lights.reason = `${active.toUpperCase()} green active (lane clear).`;
    }

    const reachedMax = lights.ticks >= MAX_GREEN_TICKS;
    const baseElapsed = lights.ticks >= BASE_GREEN_TICKS;
    const earlyYield = lights.ticks >= MIN_GREEN_TICKS && currentQ === 0 && maxOtherQ > 0;
    const otherMoreCongested = maxOtherQ > currentQ && maxOtherQ >= CONGESTION_THRESHOLD;
    const normalYield = currentQ < CONGESTION_THRESHOLD && maxOtherQ > 0;

    if (
      reachedMax ||
      earlyYield ||
      (baseElapsed && (currentQ === 0 || otherMoreCongested || normalYield))
    ) {
      let transitionReason = `Clearing intersection after ${active.toUpperCase()} phase.`;
      if (reachedMax) {
        transitionReason = `All-red clearance after ${active.toUpperCase()} reached max green cap.`;
      } else if (otherMoreCongested && busiestOther) {
        transitionReason = `Yielding ${active.toUpperCase()} so ${busiestOther.toUpperCase()} congestion (${maxOtherQ}/${LANE_CAPACITY}) can clear.`;
      } else if (earlyYield && busiestOther) {
        transitionReason = `${active.toUpperCase()} cleared; preparing green for ${busiestOther.toUpperCase()}.`;
      }

      lights.green = null;
      lights.ticks = 0;
      lights.phaseDurationTicks = ALL_RED_TICKS;
      lights.reason = transitionReason;
    }
    return;
  }

  if (intersectionBusy) {
    lights.reason = 'All-red safety hold while vehicles finish clearing the intersection.';
    return;
  }

  if (lights.ticks >= ALL_RED_TICKS) {
    let chosen = DIRECTIONS[lights.nextIndex];
    let bestQ = queues[chosen];

    for (let offset = 1; offset < DIRECTIONS.length; offset += 1) {
      const idx = (lights.nextIndex + offset) % DIRECTIONS.length;
      const candidate = DIRECTIONS[idx];
      if (queues[candidate] > bestQ) {
        bestQ = queues[candidate];
        chosen = candidate;
      }
    }

    lights.green = chosen;
    lights.nextIndex = (DIRECTIONS.indexOf(chosen) + 1) % DIRECTIONS.length;
    lights.ticks = 0;
    lights.phaseDurationTicks = bestQ >= CONGESTION_THRESHOLD ? MAX_GREEN_TICKS : BASE_GREEN_TICKS;

    if (bestQ >= CONGESTION_THRESHOLD) {
      lights.reason = `${chosen.toUpperCase()} prioritized because queue density is high (${bestQ}/${LANE_CAPACITY}).`;
    } else if (bestQ > 0) {
      lights.reason = `${chosen.toUpperCase()} granted green for ${bestQ} waiting vehicle${bestQ === 1 ? '' : 's'}.`;
    } else {
      lights.reason = `${chosen.toUpperCase()} green active in standard rotation.`;
    }
  } else {
    lights.reason = 'All-red transition buffer before next green phase.';
  }
}
