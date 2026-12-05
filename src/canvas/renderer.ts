import {
  INTER_MAX,
  INTER_MIN,
  LANE_WIDTH,
  ROAD_WIDTH,
  SAFETY_GAP,
  VEHICLE_LEN,
  VEHICLE_WIDTH,
  WIN,
} from '../simulation/config';
import { sampleRoutePath } from '../simulation/path';
import type { Direction, Pedestrian, Route, Vehicle, WorldState } from '../simulation/types';

export interface RenderOptions {
  theme: 'dark' | 'light';
  selectedVehicleId: number | null;
  showPaths: boolean;
  showSafetyBuffers: boolean;
  showLaneLabels: boolean;
}

const ROUTE_STYLE: Record<Route, { fill: string; stroke: string; cabin: string }> = {
  Left: { fill: '#3B82F6', stroke: '#93C5FD', cabin: '#1E3A8A' },
  Straight: { fill: '#F8FAFC', stroke: '#CBD5E1', cabin: '#334155' },
  Right: { fill: '#FACC15', stroke: '#FEF08A', cabin: '#713F12' },
};

export function renderIntersection(
  ctx: CanvasRenderingContext2D,
  world: WorldState,
  options: RenderOptions
): void {
  const dark = options.theme === 'dark';

  ctx.save();
  drawBackdrop(ctx, dark);
  drawRoads(ctx, dark);
  drawIntersectionMarkings(ctx, world, dark, options.showLaneLabels);

  if (options.showPaths) {
    drawActiveRoutePaths(ctx, world, options.selectedVehicleId);
  } else if (options.selectedVehicleId !== null) {
    const selected = world.vehicles.find((v) => v.id === options.selectedVehicleId);
    if (selected) {
      drawSingleRoutePath(ctx, selected, world.config.drivingSide, true);
    }
  }

  drawPedestrians(ctx, world.pedestrians, world.lights.pedestrianWalk, dark);
  drawTrafficLights(ctx, world, dark);

  for (const vehicle of world.vehicles) {
    drawVehicle(
      ctx,
      vehicle,
      vehicle.id === options.selectedVehicleId,
      options.showSafetyBuffers,
      dark
    );
  }

  ctx.restore();
}

function drawBackdrop(ctx: CanvasRenderingContext2D, dark: boolean): void {
  ctx.fillStyle = dark ? '#070B14' : '#E2E8F0';
  ctx.fillRect(0, 0, WIN, WIN);

  ctx.strokeStyle = dark ? 'rgba(148, 163, 184, 0.055)' : 'rgba(15, 23, 42, 0.06)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let p = 50; p < WIN; p += 50) {
    ctx.moveTo(p, 0);
    ctx.lineTo(p, WIN);
    ctx.moveTo(0, p);
    ctx.lineTo(WIN, p);
  }
  ctx.stroke();
}

function drawRoads(ctx: CanvasRenderingContext2D, dark: boolean): void {
  const shoulderColor = dark ? '#1E293B' : '#475569';
  const asphaltColor = dark ? '#111827' : '#334155';
  const boxColor = dark ? '#0F172A' : '#273549';

  ctx.fillStyle = shoulderColor;
  ctx.fillRect(INTER_MIN - 4, 0, ROAD_WIDTH + 8, WIN);
  ctx.fillRect(0, INTER_MIN - 4, WIN, ROAD_WIDTH + 8);

  ctx.fillStyle = asphaltColor;
  ctx.fillRect(INTER_MIN, 0, ROAD_WIDTH, WIN);
  ctx.fillRect(0, INTER_MIN, WIN, ROAD_WIDTH);

  ctx.fillStyle = boxColor;
  ctx.fillRect(INTER_MIN, INTER_MIN, ROAD_WIDTH, ROAD_WIDTH);

  ctx.strokeStyle = dark ? 'rgba(56, 189, 248, 0.22)' : 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(INTER_MIN + 0.5, INTER_MIN + 0.5, ROAD_WIDTH - 1, ROAD_WIDTH - 1);

  const curbRadius = 12;
  const corners = [
    { x: INTER_MIN, y: INTER_MIN, sx: -1, sy: -1 },
    { x: INTER_MAX, y: INTER_MIN, sx: 1, sy: -1 },
    { x: INTER_MIN, y: INTER_MAX, sx: -1, sy: 1 },
    { x: INTER_MAX, y: INTER_MAX, sx: 1, sy: 1 },
  ];
  ctx.strokeStyle = dark ? '#334155' : '#64748B';
  ctx.lineWidth = 2;
  for (const c of corners) {
    ctx.beginPath();
    ctx.moveTo(c.x + c.sx * curbRadius, c.y);
    ctx.quadraticCurveTo(c.x, c.y, c.x, c.y + c.sy * curbRadius);
    ctx.stroke();
  }
}

function drawIntersectionMarkings(
  ctx: CanvasRenderingContext2D,
  world: WorldState,
  dark: boolean,
  showLaneLabels: boolean
): void {
  const center = INTER_MIN + LANE_WIDTH;
  const leftHand = world.config.drivingSide === 'left';
  const yellowDivider = world.config.centerDividerColor === 'yellow';

  // Center dividers (yellow in US/CA, white in UK/JP/DE/FR/MA/AU)
  ctx.save();
  ctx.strokeStyle = yellowDivider
    ? dark
      ? 'rgba(250, 204, 21, 0.58)'
      : 'rgba(250, 204, 21, 0.88)'
    : dark
      ? 'rgba(226, 232, 240, 0.45)'
      : 'rgba(248, 250, 252, 0.82)';
  ctx.lineWidth = 2;
  ctx.setLineDash([14, 12]);

  ctx.beginPath();
  ctx.moveTo(center, 8);
  ctx.lineTo(center, INTER_MIN - 10);
  ctx.moveTo(center, INTER_MAX + 10);
  ctx.lineTo(center, WIN - 8);
  ctx.moveTo(8, center);
  ctx.lineTo(INTER_MIN - 10, center);
  ctx.moveTo(INTER_MAX + 10, center);
  ctx.lineTo(WIN - 8, center);
  ctx.stroke();
  ctx.restore();

  // Country-styled crosswalks along inner perimeter of the intersection box
  drawCrosswalks(ctx, world.config.crosswalkStyle, world.lights.pedestrianWalk);

  // Stop lines on incoming lanes (mirrored for left-hand traffic)
  ctx.fillStyle = dark ? '#E2E8F0' : '#F8FAFC';
  if (!leftHand) {
    ctx.fillRect(INTER_MIN + 4, INTER_MIN - 5, LANE_WIDTH - 8, 4);
    ctx.fillRect(center + 4, INTER_MAX + 1, LANE_WIDTH - 8, 4);
    ctx.fillRect(INTER_MIN - 5, center + 4, 4, LANE_WIDTH - 8);
    ctx.fillRect(INTER_MAX + 1, INTER_MIN + 4, 4, LANE_WIDTH - 8);

    drawLaneArrow(ctx, 375, 290, Math.PI / 2);
    drawLaneArrow(ctx, 425, 510, -Math.PI / 2);
    drawLaneArrow(ctx, 290, 425, 0);
    drawLaneArrow(ctx, 510, 375, Math.PI);
  } else {
    // Left-hand incoming lanes: North enters right-half (404..446), South enters left-half (354..396)
    ctx.fillRect(center + 4, INTER_MIN - 5, LANE_WIDTH - 8, 4);
    ctx.fillRect(INTER_MIN + 4, INTER_MAX + 1, LANE_WIDTH - 8, 4);
    ctx.fillRect(INTER_MIN - 5, INTER_MIN + 4, 4, LANE_WIDTH - 8);
    ctx.fillRect(INTER_MAX + 1, center + 4, 4, LANE_WIDTH - 8);

    drawLaneArrow(ctx, 425, 290, Math.PI / 2);
    drawLaneArrow(ctx, 375, 510, -Math.PI / 2);
    drawLaneArrow(ctx, 290, 375, 0);
    drawLaneArrow(ctx, 510, 425, Math.PI);
  }

  // Japanese diamond crosswalk warning symbol on approaches
  if (world.config.crosswalkStyle === 'japanese') {
    if (!leftHand) {
      drawApproachDiamond(ctx, 375, 245);
      drawApproachDiamond(ctx, 425, 555);
      drawApproachDiamond(ctx, 245, 425);
      drawApproachDiamond(ctx, 555, 375);
    } else {
      drawApproachDiamond(ctx, 425, 245);
      drawApproachDiamond(ctx, 375, 555);
      drawApproachDiamond(ctx, 245, 375);
      drawApproachDiamond(ctx, 555, 425);
    }
  }

  if (showLaneLabels) {
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = dark ? 'rgba(148, 163, 184, 0.72)' : 'rgba(51, 65, 85, 0.8)';
    if (!leftHand) {
      ctx.fillText('NORTH IN', 300, 28);
      ctx.fillText('SOUTH IN', 500, WIN - 24);
      ctx.fillText('WEST IN', 46, 480);
      ctx.fillText('EAST IN', WIN - 46, 320);
    } else {
      ctx.fillText('NORTH IN', 500, 28);
      ctx.fillText('SOUTH IN', 300, WIN - 24);
      ctx.fillText('WEST IN', 46, 320);
      ctx.fillText('EAST IN', WIN - 46, 480);
    }
  }
}

function drawCrosswalks(
  ctx: CanvasRenderingContext2D,
  style: WorldState['config']['crosswalkStyle'],
  walkActive: boolean
): void {
  ctx.save();
  ctx.fillStyle = walkActive
    ? 'rgba(56, 189, 248, 0.36)'
    : style === 'dashed'
      ? 'rgba(226, 232, 240, 0.28)'
      : 'rgba(241, 245, 249, 0.22)';

  const barCount = style === 'continental' ? 5 : 6;
  const span = ROAD_WIDTH - 12;
  const step = span / barCount;
  const barWidth = style === 'continental' ? step * 0.56 : step * 0.48;

  for (let i = 0; i < barCount; i += 1) {
    const offset = INTER_MIN + 7 + i * step;
    // North & South crosswalks
    ctx.fillRect(offset, INTER_MIN + 3, barWidth, 12);
    ctx.fillRect(offset, INTER_MAX - 15, barWidth, 12);
    // West & East crosswalks
    ctx.fillRect(INTER_MIN + 3, offset, 12, barWidth);
    ctx.fillRect(INTER_MAX - 15, offset, 12, barWidth);
  }
  ctx.restore();
}

function drawApproachDiamond(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y - 9);
  ctx.lineTo(x + 6, y);
  ctx.lineTo(x, y + 9);
  ctx.lineTo(x - 6, y);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawLaneArrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.25)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.lineTo(10, 0);
  ctx.moveTo(4, -5);
  ctx.lineTo(10, 0);
  ctx.lineTo(4, 5);
  ctx.stroke();
  ctx.restore();
}

function drawPedestrians(
  ctx: CanvasRenderingContext2D,
  pedestrians: Pedestrian[],
  walkActive: boolean,
  dark: boolean
): void {
  if (pedestrians.length === 0) return;

  // Draw small pedestrian signal indicator in unobstructed top-left margin
  ctx.save();
  ctx.fillStyle = walkActive ? '#22C55E' : dark ? 'rgba(249, 115, 22, 0.85)' : 'rgba(234, 88, 12, 0.9)';
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(walkActive ? 'PEDESTRIANS: WALK' : 'PEDESTRIANS: WAIT', 18, 24);
  ctx.restore();

  for (const ped of pedestrians) {
    const pos = pedestrianCoords(ped);
    ctx.save();
    ctx.fillStyle = ped.state === 'crossing' ? '#38BDF8' : '#94A3B8';
    ctx.strokeStyle = dark ? '#0F172A' : '#FFFFFF';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function pedestrianCoords(ped: Pedestrian): { x: number; y: number } {
  const start = INTER_MIN - 8;
  const end = INTER_MAX + 8;
  const t = ped.directionSign === 1 ? ped.progress : 1 - ped.progress;
  const along = start + (end - start) * t;
  const laneOffset = ((ped.id % 3) - 1) * 3;

  switch (ped.crosswalk) {
    case 'North':
      return { x: along, y: INTER_MIN + 9 + laneOffset };
    case 'South':
      return { x: along, y: INTER_MAX - 9 + laneOffset };
    case 'West':
      return { x: INTER_MIN + 9 + laneOffset, y: along };
    case 'East':
      return { x: INTER_MAX - 9 + laneOffset, y: along };
  }
}

function drawActiveRoutePaths(
  ctx: CanvasRenderingContext2D,
  world: WorldState,
  selectedId: number | null
): void {
  for (const v of world.vehicles) {
    drawSingleRoutePath(ctx, v, world.config.drivingSide, v.id === selectedId);
  }
}

function drawSingleRoutePath(
  ctx: CanvasRenderingContext2D,
  vehicle: Vehicle,
  drivingSide: 'left' | 'right',
  emphasized: boolean
): void {
  const pts = sampleRoutePath(vehicle.direction, vehicle.route, drivingSide);
  if (pts.length < 2) return;

  ctx.save();
  ctx.strokeStyle = emphasized
    ? 'rgba(56, 189, 248, 0.65)'
    : vehicle.route === 'Left'
      ? 'rgba(59, 130, 246, 0.22)'
      : vehicle.route === 'Right'
        ? 'rgba(250, 204, 21, 0.22)'
        : 'rgba(248, 250, 252, 0.16)';
  ctx.lineWidth = emphasized ? 2 : 1.25;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i += 1) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.stroke();
  ctx.restore();
}

function drawTrafficLights(
  ctx: CanvasRenderingContext2D,
  world: WorldState,
  dark: boolean
): void {
  const leftHand = world.config.drivingSide === 'left';
  const horizontal = world.config.signalMounting === 'horizontal';
  const greenHex = world.config.greenLightColor === 'cyan' ? '#06B6D4' : '#22C55E';
  const greenGlow =
    world.config.greenLightColor === 'cyan'
      ? 'rgba(6, 182, 212, 0.2)'
      : 'rgba(34, 197, 94, 0.16)';

  // Position housings near the incoming lane side for each driving rule
  const signals: Array<{ dir: Direction; x: number; y: number; labelX: number; labelY: number }> =
    !leftHand
      ? [
          { dir: 'North', x: INTER_MIN - 28, y: INTER_MIN - 40, labelX: INTER_MIN - 28, labelY: INTER_MIN - 70 },
          { dir: 'South', x: INTER_MAX + 28, y: INTER_MAX + 40, labelX: INTER_MAX + 28, labelY: INTER_MAX + 70 },
          { dir: 'West', x: INTER_MIN - 40, y: INTER_MAX + 28, labelX: INTER_MIN - 72, labelY: INTER_MAX + 28 },
          { dir: 'East', x: INTER_MAX + 40, y: INTER_MIN - 28, labelX: INTER_MAX + 72, labelY: INTER_MIN - 28 },
        ]
      : [
          { dir: 'North', x: INTER_MAX + 28, y: INTER_MIN - 40, labelX: INTER_MAX + 28, labelY: INTER_MIN - 70 },
          { dir: 'South', x: INTER_MIN - 28, y: INTER_MAX + 40, labelX: INTER_MIN - 28, labelY: INTER_MAX + 70 },
          { dir: 'West', x: INTER_MIN - 40, y: INTER_MIN - 28, labelX: INTER_MIN - 72, labelY: INTER_MIN - 28 },
          { dir: 'East', x: INTER_MAX + 40, y: INTER_MAX + 28, labelX: INTER_MAX + 72, labelY: INTER_MAX + 28 },
        ];

  for (const sig of signals) {
    const state = world.lights.signals[sig.dir];
    const redOn = state === 'red' || state === 'red-amber';
    const amberOn = state === 'yellow' || state === 'red-amber';
    const greenOn = state === 'green';

    ctx.save();
    ctx.fillStyle = dark ? '#0F172A' : '#1E293B';
    ctx.strokeStyle = greenOn
      ? greenHex
      : amberOn
        ? '#F59E0B'
        : 'rgba(239, 68, 68, 0.5)';
    ctx.lineWidth = 1.5;

    if (horizontal) {
      drawRoundedRect(ctx, sig.x - 23, sig.y - 10, 46, 20, 6);
      ctx.fill();
      ctx.stroke();

      // Left: Green/Ao, Middle: Amber, Right: Red
      const positions = [
        { x: sig.x - 14, y: sig.y, on: greenOn, onColor: greenHex, offColor: 'rgba(34, 197, 94, 0.16)' },
        { x: sig.x, y: sig.y, on: amberOn, onColor: '#F59E0B', offColor: 'rgba(245, 158, 11, 0.16)' },
        { x: sig.x + 14, y: sig.y, on: redOn, onColor: '#EF4444', offColor: 'rgba(239, 68, 68, 0.18)' },
      ];
      for (const lamp of positions) {
        ctx.beginPath();
        ctx.arc(lamp.x, lamp.y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = lamp.on ? lamp.onColor : lamp.offColor;
        ctx.fill();
      }
      if (greenOn) {
        ctx.beginPath();
        ctx.arc(sig.x - 14, sig.y, 11, 0, Math.PI * 2);
        ctx.fillStyle = greenGlow;
        ctx.fill();
      }
    } else {
      drawRoundedRect(ctx, sig.x - 10, sig.y - 23, 20, 46, 6);
      ctx.fill();
      ctx.stroke();

      // Top: Red, Middle: Amber, Bottom: Green/Ao
      const positions = [
        { x: sig.x, y: sig.y - 14, on: redOn, onColor: '#EF4444', offColor: 'rgba(239, 68, 68, 0.18)' },
        { x: sig.x, y: sig.y, on: amberOn, onColor: '#F59E0B', offColor: 'rgba(245, 158, 11, 0.16)' },
        { x: sig.x, y: sig.y + 14, on: greenOn, onColor: greenHex, offColor: 'rgba(34, 197, 94, 0.16)' },
      ];
      for (const lamp of positions) {
        ctx.beginPath();
        ctx.arc(lamp.x, lamp.y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = lamp.on ? lamp.onColor : lamp.offColor;
        ctx.fill();
      }
      if (greenOn) {
        ctx.beginPath();
        ctx.arc(sig.x, sig.y + 14, 11, 0, Math.PI * 2);
        ctx.fillStyle = greenGlow;
        ctx.fill();
      }
    }

    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = greenOn ? greenHex : amberOn ? '#F59E0B' : dark ? '#CBD5E1' : '#334155';
    ctx.fillText(sig.dir[0], sig.labelX, sig.labelY);
    ctx.restore();
  }
}

function drawVehicle(
  ctx: CanvasRenderingContext2D,
  vehicle: Vehicle,
  selected: boolean,
  showSafetyBuffer: boolean,
  dark: boolean
): void {
  const palette = ROUTE_STYLE[vehicle.route];

  ctx.save();
  ctx.translate(vehicle.x, vehicle.y);
  ctx.rotate(vehicle.angle);

  if (showSafetyBuffer) {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.strokeRect(
      -VEHICLE_LEN / 2 - SAFETY_GAP / 2,
      -VEHICLE_WIDTH / 2 - 3,
      VEHICLE_LEN + SAFETY_GAP,
      VEHICLE_WIDTH + 6
    );
    ctx.setLineDash([]);
  }

  if (selected) {
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    drawRoundedRect(
      ctx,
      -VEHICLE_LEN / 2 - 5,
      -VEHICLE_WIDTH / 2 - 5,
      VEHICLE_LEN + 10,
      VEHICLE_WIDTH + 10,
      7
    );
    ctx.stroke();
  }

  ctx.fillStyle = dark ? 'rgba(0, 0, 0, 0.4)' : 'rgba(15, 23, 42, 0.25)';
  drawRoundedRect(ctx, -VEHICLE_LEN / 2 + 1, -VEHICLE_WIDTH / 2 + 2, VEHICLE_LEN, VEHICLE_WIDTH, 5);
  ctx.fill();

  ctx.fillStyle = palette.fill;
  ctx.strokeStyle = palette.stroke;
  ctx.lineWidth = 1.25;
  drawRoundedRect(ctx, -VEHICLE_LEN / 2, -VEHICLE_WIDTH / 2, VEHICLE_LEN, VEHICLE_WIDTH, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = palette.cabin;
  drawRoundedRect(ctx, -4, -VEHICLE_WIDTH / 2 + 4, 11, VEHICLE_WIDTH - 8, 2.5);
  ctx.fill();

  ctx.fillStyle = '#FEF9C3';
  ctx.fillRect(VEHICLE_LEN / 2 - 2.5, -VEHICLE_WIDTH / 2 + 3, 2.5, 4);
  ctx.fillRect(VEHICLE_LEN / 2 - 2.5, VEHICLE_WIDTH / 2 - 7, 2.5, 4);

  ctx.fillStyle = vehicle.status === 'waiting' ? '#EF4444' : 'rgba(239, 68, 68, 0.45)';
  ctx.fillRect(-VEHICLE_LEN / 2, -VEHICLE_WIDTH / 2 + 3, 2, 4);
  ctx.fillRect(-VEHICLE_LEN / 2, VEHICLE_WIDTH / 2 - 7, 2, 4);

  ctx.restore();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
