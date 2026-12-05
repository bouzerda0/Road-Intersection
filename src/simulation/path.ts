import type { DrivingSide } from '../data/countries';
import { LANE_LENGTH, VEHICLE_LEN } from './config';
import type { Direction, Route } from './types';

const RIGHT_RADIUS = 25;
const LEFT_RADIUS = 75;
const RIGHT_ARC = (Math.PI / 2) * RIGHT_RADIUS;
const LEFT_ARC = (Math.PI / 2) * LEFT_RADIUS;

export function position(
  from: Direction,
  route: Route,
  dist: number,
  drivingSide: DrivingSide = 'right'
): { x: number; y: number } {
  const { x: cx, y: cy } =
    drivingSide === 'left' ? southPositionLeft(route, dist) : southPositionRight(route, dist);
  return rotateFromSouth(from, cx, cy);
}

export function heading(
  from: Direction,
  route: Route,
  dist: number,
  drivingSide: DrivingSide = 'right'
): number {
  let canonicalAngle = -Math.PI / 2;

  if (dist > LANE_LENGTH) {
    const d = dist - LANE_LENGTH;
    if (drivingSide === 'right') {
      if (route === 'Right') {
        const progress = Math.min(d, RIGHT_ARC) / RIGHT_RADIUS;
        canonicalAngle = -Math.PI / 2 + progress;
      } else if (route === 'Left') {
        const progress = Math.min(d, LEFT_ARC) / LEFT_RADIUS;
        canonicalAngle = -Math.PI / 2 - progress;
      }
    } else {
      if (route === 'Left') {
        const progress = Math.min(d, RIGHT_ARC) / RIGHT_RADIUS;
        canonicalAngle = -Math.PI / 2 - progress;
      } else if (route === 'Right') {
        const progress = Math.min(d, LEFT_ARC) / LEFT_RADIUS;
        canonicalAngle = -Math.PI / 2 + progress;
      }
    }
  }

  switch (from) {
    case 'South':
      return canonicalAngle;
    case 'West':
      return canonicalAngle + Math.PI / 2;
    case 'North':
      return canonicalAngle + Math.PI;
    case 'East':
      return canonicalAngle - Math.PI / 2;
  }
}

export function intersectionExitDist(route: Route, drivingSide: DrivingSide = 'right'): number {
  let inside = 100;
  if (drivingSide === 'right') {
    inside = route === 'Straight' ? 100 : route === 'Right' ? RIGHT_ARC : LEFT_ARC;
  } else {
    inside = route === 'Straight' ? 100 : route === 'Left' ? RIGHT_ARC : LEFT_ARC;
  }
  return LANE_LENGTH + inside + VEHICLE_LEN / 2;
}

export function sampleRoutePath(
  from: Direction,
  route: Route,
  drivingSide: DrivingSide = 'right'
): Array<{ x: number; y: number }> {
  const isWide =
    (drivingSide === 'right' && route === 'Left') ||
    (drivingSide === 'left' && route === 'Right');
  const maxDist = isWide ? 820 : route === 'Straight' ? 800 : 740;
  const points: Array<{ x: number; y: number }> = [];
  for (let d = 0; d <= maxDist; d += 12) {
    points.push(position(from, route, d, drivingSide));
  }
  return points;
}

function southPositionRight(route: Route, dist: number): { x: number; y: number } {
  if (dist <= LANE_LENGTH) {
    return { x: 425, y: 800 - dist };
  }

  const d = dist - LANE_LENGTH;
  if (route === 'Straight') {
    return { x: 425, y: 450 - d };
  }

  if (route === 'Right') {
    if (d <= RIGHT_ARC) {
      const angle = d / RIGHT_RADIUS;
      return {
        x: 450 - RIGHT_RADIUS * Math.cos(angle),
        y: 450 - RIGHT_RADIUS * Math.sin(angle),
      };
    }
    return { x: 450 + (d - RIGHT_ARC), y: 425 };
  }

  if (d <= LEFT_ARC) {
    const angle = d / LEFT_RADIUS;
    return {
      x: 350 + LEFT_RADIUS * Math.cos(angle),
      y: 450 - LEFT_RADIUS * Math.sin(angle),
    };
  }
  return { x: 350 - (d - LEFT_ARC), y: 375 };
}

function southPositionLeft(route: Route, dist: number): { x: number; y: number } {
  if (dist <= LANE_LENGTH) {
    return { x: 375, y: 800 - dist };
  }

  const d = dist - LANE_LENGTH;
  if (route === 'Straight') {
    return { x: 375, y: 450 - d };
  }

  if (route === 'Left') {
    if (d <= RIGHT_ARC) {
      const angle = d / RIGHT_RADIUS;
      return {
        x: 350 + RIGHT_RADIUS * Math.cos(angle),
        y: 450 - RIGHT_RADIUS * Math.sin(angle),
      };
    }
    return { x: 350 - (d - RIGHT_ARC), y: 425 };
  }

  if (d <= LEFT_ARC) {
    const angle = d / LEFT_RADIUS;
    return {
      x: 450 - LEFT_RADIUS * Math.cos(angle),
      y: 450 - LEFT_RADIUS * Math.sin(angle),
    };
  }
  return { x: 450 + (d - LEFT_ARC), y: 375 };
}

function rotateFromSouth(dir: Direction, cx: number, cy: number): { x: number; y: number } {
  const dx = cx - 400;
  const dy = cy - 400;
  switch (dir) {
    case 'South':
      return { x: 400 + dx, y: 400 + dy };
    case 'West':
      return { x: 400 - dy, y: 400 + dx };
    case 'North':
      return { x: 400 - dx, y: 400 - dy };
    case 'East':
      return { x: 400 + dy, y: 400 - dx };
  }
}
