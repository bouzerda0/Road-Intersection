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
import type { Direction, Route, Vehicle, WorldState } from '../simulation/types';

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
  drawIntersectionMarkings(ctx, dark, options.showLaneLabels);

  if (options.showPaths) {
    drawActiveRoutePaths(ctx, world.vehicles, options.selectedVehicleId);
  } else if (options.selectedVehicleId !== null) {
    const selected = world.vehicles.find((v) => v.id === options.selectedVehicleId);
    if (selected) {
      drawSingleRoutePath(ctx, selected, true);
    }
  }

  drawTrafficLights(ctx, world.lights.green, dark);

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

  // Subtle engineering grid in non-road quadrants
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

  // Road shoulders
  ctx.fillStyle = shoulderColor;
  ctx.fillRect(INTER_MIN - 4, 0, ROAD_WIDTH + 8, WIN);
  ctx.fillRect(0, INTER_MIN - 4, WIN, ROAD_WIDTH + 8);

  // Main asphalt
  ctx.fillStyle = asphaltColor;
  ctx.fillRect(INTER_MIN, 0, ROAD_WIDTH, WIN);
  ctx.fillRect(0, INTER_MIN, WIN, ROAD_WIDTH);

  // Central intersection box slightly distinct
  ctx.fillStyle = boxColor;
  ctx.fillRect(INTER_MIN, INTER_MIN, ROAD_WIDTH, ROAD_WIDTH);

  // Hairline boundary around central intersection box
  ctx.strokeStyle = dark ? 'rgba(56, 189, 248, 0.22)' : 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(INTER_MIN + 0.5, INTER_MIN + 0.5, ROAD_WIDTH - 1, ROAD_WIDTH - 1);

  // Subtle corner curb arcs at the 4 intersection quadrants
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
  dark: boolean,
  showLaneLabels: boolean
): void {
  const center = INTER_MIN + LANE_WIDTH;

  // Dashed center dividers
  ctx.save();
  ctx.strokeStyle = dark ? 'rgba(250, 204, 21, 0.5)' : 'rgba(250, 204, 21, 0.8)';
  ctx.lineWidth = 2;
  ctx.setLineDash([14, 12]);

  ctx.beginPath();
  // North approach/exit
  ctx.moveTo(center, 8);
  ctx.lineTo(center, INTER_MIN - 10);
  // South approach/exit
  ctx.moveTo(center, INTER_MAX + 10);
  ctx.lineTo(center, WIN - 8);
  // West approach/exit
  ctx.moveTo(8, center);
  ctx.lineTo(INTER_MIN - 10, center);
  // East approach/exit
  ctx.moveTo(INTER_MAX + 10, center);
  ctx.lineTo(WIN - 8, center);
  ctx.stroke();
  ctx.restore();

  // Crisp stop lines on incoming lanes
  ctx.fillStyle = dark ? '#E2E8F0' : '#F8FAFC';
  // North incoming (x: 354..396, y: 345)
  ctx.fillRect(INTER_MIN + 4, INTER_MIN - 5, LANE_WIDTH - 8, 4);
  // South incoming (x: 404..446, y: 451)
  ctx.fillRect(center + 4, INTER_MAX + 1, LANE_WIDTH - 8, 4);
  // West incoming (x: 345, y: 404..446)
  ctx.fillRect(INTER_MIN - 5, center + 4, 4, LANE_WIDTH - 8);
  // East incoming (x: 451, y: 354..396)
  ctx.fillRect(INTER_MAX + 1, INTER_MIN + 4, 4, LANE_WIDTH - 8);

  // Subtle painted lane direction arrows
  drawLaneArrow(ctx, 375, 290, Math.PI / 2); // North -> Down
  drawLaneArrow(ctx, 425, 510, -Math.PI / 2); // South -> Up
  drawLaneArrow(ctx, 290, 425, 0); // West -> Right
  drawLaneArrow(ctx, 510, 375, Math.PI); // East -> Left

  if (showLaneLabels) {
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = dark ? 'rgba(148, 163, 184, 0.72)' : 'rgba(51, 65, 85, 0.8)';
    ctx.fillText('NORTH IN', 300, 28);
    ctx.fillText('SOUTH IN', 500, WIN - 24);
    ctx.fillText('WEST IN', 46, 480);
    ctx.fillText('EAST IN', WIN - 46, 320);
  }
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

function drawActiveRoutePaths(
  ctx: CanvasRenderingContext2D,
  vehicles: Vehicle[],
  selectedId: number | null
): void {
  for (const v of vehicles) {
    drawSingleRoutePath(ctx, v, v.id === selectedId);
  }
}

function drawSingleRoutePath(
  ctx: CanvasRenderingContext2D,
  vehicle: Vehicle,
  emphasized: boolean
): void {
  const pts = sampleRoutePath(vehicle.direction, vehicle.route);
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
  greenDir: Direction | null,
  dark: boolean
): void {
  const signals: Array<{ dir: Direction; x: number; y: number; labelX: number; labelY: number }> = [
    { dir: 'North', x: INTER_MIN - 28, y: INTER_MIN - 38, labelX: INTER_MIN - 28, labelY: INTER_MIN - 58 },
    { dir: 'South', x: INTER_MAX + 28, y: INTER_MAX + 38, labelX: INTER_MAX + 28, labelY: INTER_MAX + 58 },
    { dir: 'West', x: INTER_MIN - 38, y: INTER_MAX + 28, labelX: INTER_MIN - 58, labelY: INTER_MAX + 28 },
    { dir: 'East', x: INTER_MAX + 38, y: INTER_MIN - 28, labelX: INTER_MAX + 58, labelY: INTER_MIN - 28 },
  ];

  for (const sig of signals) {
    const activeGreen = greenDir === sig.dir;

    ctx.save();
    // Housing box
    ctx.fillStyle = dark ? '#0F172A' : '#1E293B';
    ctx.strokeStyle = activeGreen ? 'rgba(34, 197, 94, 0.7)' : 'rgba(239, 68, 68, 0.5)';
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, sig.x - 11, sig.y - 18, 22, 36, 6);
    ctx.fill();
    ctx.stroke();

    // Red lamp (top)
    ctx.beginPath();
    ctx.arc(sig.x, sig.y - 8, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = activeGreen ? 'rgba(239, 68, 68, 0.22)' : '#EF4444';
    ctx.fill();

    // Green lamp (bottom)
    ctx.beginPath();
    ctx.arc(sig.x, sig.y + 8, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = activeGreen ? '#22C55E' : 'rgba(34, 197, 94, 0.2)';
    ctx.fill();

    if (activeGreen) {
      ctx.beginPath();
      ctx.arc(sig.x, sig.y + 8, 12, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(34, 197, 94, 0.16)';
      ctx.fill();
    }

    // Accessible text tag
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = activeGreen ? '#22C55E' : dark ? '#CBD5E1' : '#334155';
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

  // Subtle shadow
  ctx.fillStyle = dark ? 'rgba(0, 0, 0, 0.4)' : 'rgba(15, 23, 42, 0.25)';
  drawRoundedRect(ctx, -VEHICLE_LEN / 2 + 1, -VEHICLE_WIDTH / 2 + 2, VEHICLE_LEN, VEHICLE_WIDTH, 5);
  ctx.fill();

  // Chassis
  ctx.fillStyle = palette.fill;
  ctx.strokeStyle = palette.stroke;
  ctx.lineWidth = 1.25;
  drawRoundedRect(ctx, -VEHICLE_LEN / 2, -VEHICLE_WIDTH / 2, VEHICLE_LEN, VEHICLE_WIDTH, 5);
  ctx.fill();
  ctx.stroke();

  // Windshield / roof cabin
  ctx.fillStyle = palette.cabin;
  drawRoundedRect(ctx, -4, -VEHICLE_WIDTH / 2 + 4, 11, VEHICLE_WIDTH - 8, 2.5);
  ctx.fill();

  // Headlights (front +X)
  ctx.fillStyle = '#FEF9C3';
  ctx.fillRect(VEHICLE_LEN / 2 - 2.5, -VEHICLE_WIDTH / 2 + 3, 2.5, 4);
  ctx.fillRect(VEHICLE_LEN / 2 - 2.5, VEHICLE_WIDTH / 2 - 7, 2.5, 4);

  // Brake lights (rear -X, brighter when waiting)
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
