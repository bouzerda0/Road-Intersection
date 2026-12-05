import type {
  AxisPhaseState,
  CountrySimulationRuleset,
  ScenarioPedestrian,
  ScenarioVehicle,
  ScenarioWorldState,
} from '../simulation/scenarioTypes';

const WIN = 800;

export function renderScenarioWorld(
  ctx: CanvasRenderingContext2D,
  world: ScenarioWorldState,
  theme: 'dark' | 'light'
): void {
  const dark = theme === 'dark';
  ctx.save();
  drawCanvasBackdrop(ctx, dark);

  switch (world.scenario) {
    case 'urban-intersection':
      drawFourWayRoads(ctx, world.ruleset, dark, false);
      drawUrbanPriorityFurniture(ctx, world.ruleset, dark);
      break;
    case 'traffic-light-intersection':
      drawFourWayRoads(ctx, world.ruleset, dark, true);
      drawTwoAxisTrafficLights(ctx, world, dark);
      break;
    case 'roundabout':
      drawRoundaboutRoad(ctx, world.ruleset, dark);
      break;
    case 'pedestrian-crossing':
      drawPedestrianCorridor(ctx, world, dark);
      break;
    case 'highway-merge-exit':
      drawHighwayScene(ctx, world.ruleset, dark);
      break;
  }

  // Draw pedestrians
  for (const ped of world.pedestrians) {
    drawScenarioPedestrian(ctx, ped, dark);
  }

  // Draw vehicles
  for (const v of world.vehicles) {
    drawScenarioVehicle(ctx, v, world.tickCount, dark);
  }

  // Subtle corner scenario tag
  drawScenarioWatermark(ctx, world, dark);
  ctx.restore();
}

function drawCanvasBackdrop(ctx: CanvasRenderingContext2D, dark: boolean): void {
  ctx.fillStyle = dark ? '#070B14' : '#E2E8F0';
  ctx.fillRect(0, 0, WIN, WIN);

  ctx.strokeStyle = dark ? 'rgba(148, 163, 184, 0.05)' : 'rgba(15, 23, 42, 0.05)';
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

function drawFourWayRoads(
  ctx: CanvasRenderingContext2D,
  ruleset: CountrySimulationRuleset,
  dark: boolean,
  withCrosswalks: boolean
): void {
  const roadMin = 345;
  const roadMax = 455;
  const roadW = 110;
  const rht = ruleset.drivingSide === 'right';

  // Sidewalks / shoulders
  ctx.fillStyle = dark ? '#1E293B' : '#CBD5E1';
  ctx.fillRect(roadMin - 16, 0, roadW + 32, WIN);
  ctx.fillRect(0, roadMin - 16, WIN, roadW + 32);

  // Asphalt
  ctx.fillStyle = dark ? '#111827' : '#334155';
  ctx.fillRect(roadMin, 0, roadW, WIN);
  ctx.fillRect(0, roadMin, WIN, roadW);

  // Intersection box
  ctx.fillStyle = dark ? '#0F172A' : '#293548';
  ctx.fillRect(roadMin, roadMin, roadW, roadW);

  // Country centerline (T1 / yellow / white)
  ctx.save();
  ctx.strokeStyle =
    ruleset.markings.centerlineColor === 'yellow'
      ? dark
        ? 'rgba(250, 204, 21, 0.65)'
        : 'rgba(250, 204, 21, 0.92)'
      : dark
        ? 'rgba(241, 245, 249, 0.55)'
        : 'rgba(248, 250, 252, 0.85)';
  ctx.lineWidth = 2;
  ctx.setLineDash(ruleset.markings.centerlineDash);
  ctx.beginPath();
  ctx.moveTo(400, 8);
  ctx.lineTo(400, roadMin - 12);
  ctx.moveTo(400, roadMax + 12);
  ctx.lineTo(400, WIN - 8);
  ctx.moveTo(8, 400);
  ctx.lineTo(roadMin - 12, 400);
  ctx.moveTo(roadMax + 12, 400);
  ctx.lineTo(WIN - 8, 400);
  ctx.stroke();
  ctx.restore();

  // Crosswalks if signalized intersection
  if (withCrosswalks) {
    drawIntersectionZebra(ctx, roadMin, roadMax, roadW, ruleset);
  }

  // Lane direction arrows
  if (rht) {
    drawRoadArrow(ctx, 375, 275, Math.PI / 2);
    drawRoadArrow(ctx, 425, 525, -Math.PI / 2);
    drawRoadArrow(ctx, 275, 425, 0);
    drawRoadArrow(ctx, 525, 375, Math.PI);
  } else {
    drawRoadArrow(ctx, 425, 275, Math.PI / 2);
    drawRoadArrow(ctx, 375, 525, -Math.PI / 2);
    drawRoadArrow(ctx, 275, 375, 0);
    drawRoadArrow(ctx, 525, 425, Math.PI);
  }
}

function drawIntersectionZebra(
  ctx: CanvasRenderingContext2D,
  roadMin: number,
  roadMax: number,
  roadW: number,
  ruleset: CountrySimulationRuleset
): void {
  ctx.save();
  ctx.fillStyle = 'rgba(248, 250, 252, 0.34)';
  const count = ruleset.markings.crosswalkStyle === 'continental' ? 5 : 7;
  const step = (roadW - 12) / count;
  const bw = step * 0.52;
  for (let i = 0; i < count; i += 1) {
    const pos = roadMin + 7 + i * step;
    ctx.fillRect(pos, roadMin - 18, bw, 14);
    ctx.fillRect(pos, roadMax + 4, bw, 14);
    ctx.fillRect(roadMin - 18, pos, 14, bw);
    ctx.fillRect(roadMax + 4, pos, 14, bw);
  }
  ctx.restore();
}

function drawUrbanPriorityFurniture(
  ctx: CanvasRenderingContext2D,
  ruleset: CountrySimulationRuleset,
  dark: boolean
): void {
  const rule = ruleset.urbanPriority.rule;
  const rht = ruleset.drivingSide === 'right';

  if (rule === 'priorite-a-droite' || rule === 'rechts-vor-links') {
    // Unmarked priority-to-right intersection: draw subtle warning diamonds & rule badge
    drawWarningTriangleSign(ctx, 480, 485, 'X', dark);
    drawWarningTriangleSign(ctx, 320, 315, 'X', dark);
    drawInfoPillOnGrass(
      ctx,
      18,
      54,
      rule === 'priorite-a-droite' ? 'PRIORITÉ À DROITE (NO SIGNALS)' : 'RECHTS VOR LINKS',
      dark
    );
    return;
  }

  if (rule === 'four-way-stop') {
    // Solid stop bars on all 4 approaches + red octagons
    drawStopBars(ctx, rht, 'all');
    drawOctagonStopSign(ctx, 480, 485, 'STOP');
    drawOctagonStopSign(ctx, 320, 315, 'STOP');
    drawOctagonStopSign(ctx, 315, 485, 'STOP');
    drawOctagonStopSign(ctx, 485, 315, 'STOP');
    return;
  }

  // major-minor-give-way (UK / Japan / Australia): East-West major, North-South minor yield/stop
  drawYieldOrStopOnNorthSouth(ctx, ruleset, rht);
  if (ruleset.countryId === 'jp') {
    drawJapaneseStopSign(ctx, 485, 310);
    drawJapaneseStopSign(ctx, 315, 490);
  } else {
    drawYieldTriangleSign(ctx, 485, 310);
    drawYieldTriangleSign(ctx, 315, 490);
  }
}

function drawStopBars(
  ctx: CanvasRenderingContext2D,
  rht: boolean,
  which: 'all' | 'ns'
): void {
  ctx.fillStyle = '#F8FAFC';
  if (rht) {
    ctx.fillRect(348, 340, 50, 4);
    ctx.fillRect(402, 456, 50, 4);
    if (which === 'all') {
      ctx.fillRect(340, 402, 4, 50);
      ctx.fillRect(456, 348, 4, 50);
    }
  } else {
    ctx.fillRect(402, 340, 50, 4);
    ctx.fillRect(348, 456, 50, 4);
    if (which === 'all') {
      ctx.fillRect(340, 348, 4, 50);
      ctx.fillRect(456, 402, 4, 50);
    }
  }
}

function drawYieldOrStopOnNorthSouth(
  ctx: CanvasRenderingContext2D,
  ruleset: CountrySimulationRuleset,
  rht: boolean
): void {
  if (ruleset.countryId === 'jp') {
    drawStopBars(ctx, rht, 'ns');
    return;
  }
  ctx.save();
  ctx.fillStyle = '#F8FAFC';
  const xN = rht ? 350 : 404;
  const xS = rht ? 404 : 350;
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(xN + i * 10, 339, 6, 4);
    ctx.fillRect(xS + i * 10, 457, 6, 4);
  }
  ctx.restore();
}

function drawTwoAxisTrafficLights(
  ctx: CanvasRenderingContext2D,
  world: ScenarioWorldState,
  dark: boolean
): void {
  const { ruleset, signals } = world;
  const rht = ruleset.drivingSide === 'right';
  const horizontal = ruleset.trafficLights.mounting === 'horizontal';
  const greenHex = ruleset.trafficLights.greenHue === 'cyan' ? '#06B6D4' : '#22C55E';

  // Solid stop lines behind crosswalks
  ctx.fillStyle = '#F8FAFC';
  if (rht) {
    ctx.fillRect(348, 323, 50, 4);
    ctx.fillRect(402, 473, 50, 4);
    ctx.fillRect(323, 402, 4, 50);
    ctx.fillRect(473, 348, 4, 50);
  } else {
    ctx.fillRect(402, 323, 50, 4);
    ctx.fillRect(348, 473, 50, 4);
    ctx.fillRect(323, 348, 4, 50);
    ctx.fillRect(473, 402, 4, 50);
  }

  const heads: Array<{ label: string; state: AxisPhaseState; x: number; y: number }> = rht
    ? [
        { label: 'N', state: signals.nsState, x: 312, y: 298 },
        { label: 'S', state: signals.nsState, x: 488, y: 502 },
        { label: 'W', state: signals.ewState, x: 298, y: 488 },
        { label: 'E', state: signals.ewState, x: 502, y: 312 },
      ]
    : [
        { label: 'N', state: signals.nsState, x: 488, y: 298 },
        { label: 'S', state: signals.nsState, x: 312, y: 502 },
        { label: 'W', state: signals.ewState, x: 298, y: 312 },
        { label: 'E', state: signals.ewState, x: 502, y: 488 },
      ];

  for (const h of heads) {
    drawThreeAspectSignal(ctx, h.x, h.y, h.state, horizontal, greenHex, dark);
  }

  // Pedestrian Walk status indicator in clear grass corner
  const walkOn = signals.pedWalkNS || signals.pedWalkEW;
  drawInfoPillOnGrass(
    ctx,
    18,
    54,
    walkOn ? 'PEDESTRIANS: WALK' : 'PEDESTRIANS: WAIT',
    dark,
    walkOn ? '#22C55E' : '#F59E0B'
  );
}

function drawThreeAspectSignal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  state: AxisPhaseState,
  horizontal: boolean,
  greenHex: string,
  dark: boolean
): void {
  const redLit = state === 'red' || state === 'red-amber';
  const amberLit = state === 'amber' || state === 'red-amber';
  const greenLit = state === 'green';

  ctx.save();
  ctx.fillStyle = dark ? '#0F172A' : '#1E293B';
  ctx.strokeStyle = greenLit ? greenHex : amberLit ? '#F59E0B' : 'rgba(239, 68, 68, 0.7)';
  ctx.lineWidth = 1.5;

  if (horizontal) {
    drawRoundedRect(ctx, x - 22, y - 10, 44, 20, 6);
    ctx.fill();
    ctx.stroke();

    // Left: Green, Middle: Amber, Right: Red (Japanese/US horizontal)
    drawBulb(ctx, x - 13, y, 4.5, greenLit ? greenHex : 'rgba(34, 197, 94, 0.18)');
    drawBulb(ctx, x, y, 4.5, amberLit ? '#F59E0B' : 'rgba(245, 158, 11, 0.18)');
    drawBulb(ctx, x + 13, y, 4.5, redLit ? '#EF4444' : 'rgba(239, 68, 68, 0.18)');
  } else {
    drawRoundedRect(ctx, x - 10, y - 22, 20, 44, 6);
    ctx.fill();
    ctx.stroke();

    // Top: Red, Middle: Amber, Bottom: Green (Morocco/UK/DE/FR/AU vertical)
    drawBulb(ctx, x, y - 13, 4.5, redLit ? '#EF4444' : 'rgba(239, 68, 68, 0.18)');
    drawBulb(ctx, x, y, 4.5, amberLit ? '#F59E0B' : 'rgba(245, 158, 11, 0.18)');
    drawBulb(ctx, x, y + 13, 4.5, greenLit ? greenHex : 'rgba(34, 197, 94, 0.18)');
  }
  ctx.restore();
}

function drawBulb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string
): void {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function drawRoundaboutRoad(
  ctx: CanvasRenderingContext2D,
  ruleset: CountrySimulationRuleset,
  dark: boolean
): void {
  const cx = 400;
  const cy = 400;
  const outerR = 118;
  const islandR = 64;
  const roadW = 100;
  const rht = ruleset.drivingSide === 'right';
  const clockwise = ruleset.roundabout.circulation === 'clockwise';

  // Radial shoulders
  ctx.fillStyle = dark ? '#1E293B' : '#CBD5E1';
  ctx.fillRect(cx - roadW / 2 - 12, 0, roadW + 24, WIN);
  ctx.fillRect(0, cy - roadW / 2 - 12, WIN, roadW + 24);
  ctx.beginPath();
  ctx.arc(cx, cy, outerR + 12, 0, Math.PI * 2);
  ctx.fill();

  // Radial asphalt & ring asphalt
  ctx.fillStyle = dark ? '#111827' : '#334155';
  ctx.fillRect(cx - roadW / 2, 0, roadW, WIN);
  ctx.fillRect(0, cy - roadW / 2, WIN, roadW);
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fill();

  // Central landscaped roundabout island
  ctx.beginPath();
  ctx.arc(cx, cy, islandR, 0, Math.PI * 2);
  ctx.fillStyle = dark ? '#0F291E' : '#86EFAC';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = dark ? '#475569' : '#F8FAFC';
  ctx.stroke();

  // Circulation direction arrows inside ring
  const ringMidR = 91;
  ctx.save();
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.24)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    const theta = (i * Math.PI) / 2 + Math.PI / 4;
    const ax = cx + ringMidR * Math.cos(theta);
    const ay = cy + ringMidR * Math.sin(theta);
    const dirAngle = clockwise ? theta + Math.PI / 2 : theta - Math.PI / 2;
    drawRoadArrow(ctx, ax, ay, dirAngle);
  }
  ctx.restore();

  // Centerlines on the 4 radial approaches
  ctx.save();
  ctx.strokeStyle =
    ruleset.markings.centerlineColor === 'yellow'
      ? dark
        ? 'rgba(250, 204, 21, 0.65)'
        : 'rgba(250, 204, 21, 0.9)'
      : dark
        ? 'rgba(241, 245, 249, 0.55)'
        : 'rgba(248, 250, 252, 0.85)';
  ctx.lineWidth = 2;
  ctx.setLineDash(ruleset.markings.centerlineDash);
  ctx.beginPath();
  ctx.moveTo(cx, 8);
  ctx.lineTo(cx, cy - outerR - 8);
  ctx.moveTo(cx, cy + outerR + 8);
  ctx.lineTo(cx, WIN - 8);
  ctx.moveTo(8, cy);
  ctx.lineTo(cx - outerR - 8, cy);
  ctx.moveTo(cx + outerR + 8, cy);
  ctx.lineTo(WIN - 8, cy);
  ctx.stroke();
  ctx.restore();

  // Cédez-le-passage / Yield dashed triangles at each entrance
  ctx.save();
  ctx.fillStyle = '#F8FAFC';
  for (let k = 0; k < 4; k += 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((k * Math.PI) / 2);
    const startX = rht ? 4 : -44;
    for (let i = 0; i < 4; i += 1) {
      const tx = startX + i * 11;
      if (ruleset.markings.yieldLineStyle === 'triangles') {
        ctx.beginPath();
        ctx.moveTo(tx, outerR + 10);
        ctx.lineTo(tx + 7, outerR + 10);
        ctx.lineTo(tx + 3.5, outerR + 3);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(tx, outerR + 5, 7, 4);
      }
    }
    ctx.restore();
  }
  ctx.restore();

  // Blue circular roundabout signs at entries
  drawBlueRoundaboutSign(ctx, rht ? 470 : 330, 540);
  drawBlueRoundaboutSign(ctx, rht ? 330 : 470, 260);
}

function drawPedestrianCorridor(
  ctx: CanvasRenderingContext2D,
  world: ScenarioWorldState,
  dark: boolean
): void {
  const { ruleset, tickCount } = world;
  const rht = ruleset.drivingSide === 'right';

  // Sidewalks top & bottom
  ctx.fillStyle = dark ? '#1E293B' : '#CBD5E1';
  ctx.fillRect(0, 290, WIN, 220);

  // Boulevard asphalt (y = 330..470)
  ctx.fillStyle = dark ? '#111827' : '#334155';
  ctx.fillRect(0, 330, WIN, 140);

  // Centerline
  ctx.save();
  ctx.strokeStyle =
    ruleset.markings.centerlineColor === 'yellow'
      ? dark
        ? 'rgba(250, 204, 21, 0.7)'
        : 'rgba(250, 204, 21, 0.95)'
      : dark
        ? 'rgba(241, 245, 249, 0.6)'
        : 'rgba(248, 250, 252, 0.9)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash(ruleset.markings.centerlineDash);
  ctx.beginPath();
  ctx.moveTo(10, 400);
  ctx.lineTo(350, 400);
  ctx.moveTo(450, 400);
  ctx.lineTo(WIN - 10, 400);
  ctx.stroke();
  ctx.restore();

  // UK White Zig-Zag no-overtaking lines
  if (ruleset.markings.hasZigZagLines) {
    drawZigZagMarking(ctx, 210, 360, 336);
    drawZigZagMarking(ctx, 210, 360, 464);
    drawZigZagMarking(ctx, 440, 590, 336);
    drawZigZagMarking(ctx, 440, 590, 464);
  }

  // Japan double approach diamonds
  if (ruleset.markings.hasApproachDiamonds) {
    drawApproachDiamondWide(ctx, 250, rht ? 432 : 368);
    drawApproachDiamondWide(ctx, 305, rht ? 432 : 368);
    drawApproachDiamondWide(ctx, 550, rht ? 368 : 432);
    drawApproachDiamondWide(ctx, 495, rht ? 368 : 432);
  }

  // 50cm white parallel zebra crossing bars (x = 370..430, y = 335..465)
  ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
  for (let y = 338; y <= 454; y += 16) {
    ctx.fillRect(370, y, 60, 9);
  }

  // Stop/Yield approach bars
  ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
  if (rht) {
    ctx.fillRect(346, 404, 4, 60);
    ctx.fillRect(450, 336, 4, 60);
    drawRoadArrow(ctx, 180, 432, 0);
    drawRoadArrow(ctx, 620, 368, Math.PI);
  } else {
    ctx.fillRect(346, 336, 4, 60);
    ctx.fillRect(450, 404, 4, 60);
    drawRoadArrow(ctx, 180, 368, 0);
    drawRoadArrow(ctx, 620, 432, Math.PI);
  }

  // UK Belisha Beacons or Morocco/EU blue pedestrian sign
  if (ruleset.markings.hasBelishaBeacons) {
    const flashOn = Math.floor(tickCount / 22) % 2 === 0;
    drawBelishaBeacon(ctx, 400, 316, flashOn);
    drawBelishaBeacon(ctx, 400, 484, flashOn);
  } else {
    drawBluePedestrianSign(ctx, 365, 310);
    drawBluePedestrianSign(ctx, 435, 490);
  }
}

function drawHighwayScene(
  ctx: CanvasRenderingContext2D,
  ruleset: CountrySimulationRuleset,
  dark: boolean
): void {
  const rht = ruleset.drivingSide === 'right';
  const my = (y: number) => (rht ? y : WIN - y);

  // Median barrier strip & shoulders
  ctx.fillStyle = dark ? '#1E293B' : '#CBD5E1';
  ctx.fillRect(0, Math.min(my(222), my(430)), WIN, 208);

  // Mainline 2-lane carriageway + emergency shoulder
  ctx.fillStyle = dark ? '#111827' : '#334155';
  ctx.fillRect(0, Math.min(my(235), my(362)), WIN, 127);

  // Emergency shoulder (Bande d'arrêt d'urgence)
  ctx.fillStyle = dark ? '#0F172A' : '#3F4E63';
  ctx.fillRect(0, Math.min(my(362), my(415)), WIN, 53);

  // Entry ramp & acceleration lane polygon
  ctx.fillStyle = dark ? '#111827' : '#334155';
  ctx.beginPath();
  ctx.moveTo(0, my(595));
  ctx.lineTo(205, my(395));
  ctx.lineTo(485, my(395));
  ctx.lineTo(485, my(362));
  ctx.lineTo(220, my(362));
  ctx.lineTo(50, my(595));
  ctx.closePath();
  ctx.fill();

  // Parallel acceleration lane fill
  ctx.fillRect(210, Math.min(my(362), my(415)), 275, 53);

  // Exit deceleration lane & off-ramp polygon
  ctx.fillRect(450, Math.min(my(362), my(415)), 170, 53);
  ctx.beginPath();
  ctx.moveTo(585, my(362));
  ctx.lineTo(620, my(362));
  ctx.lineTo(800, my(545));
  ctx.lineTo(800, my(605));
  ctx.lineTo(585, my(415));
  ctx.closePath();
  ctx.fill();

  // Median edge line (yellow in US/CA, solid white in MA/EU/UK/JP/AU)
  ctx.strokeStyle =
    ruleset.markings.centerlineColor === 'yellow' ? '#FACC15' : '#F8FAFC';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, my(238));
  ctx.lineTo(WIN, my(238));
  ctx.stroke();

  // Lane divider between Fast & Cruise lanes (T1 dashed)
  ctx.save();
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.7)';
  ctx.lineWidth = 2;
  ctx.setLineDash(ruleset.markings.centerlineDash);
  ctx.beginPath();
  ctx.moveTo(0, my(300));
  ctx.lineTo(WIN, my(300));
  ctx.stroke();

  // Shoulder / merge boundary (T2 dashed on shoulder & merge, T3 warning dashes at exit)
  ctx.setLineDash(ruleset.markings.edgeLineDash);
  ctx.beginPath();
  ctx.moveTo(0, my(362));
  ctx.lineTo(460, my(362));
  ctx.stroke();

  ctx.setLineDash(ruleset.markings.warningDash);
  ctx.beginPath();
  ctx.moveTo(460, my(362));
  ctx.lineTo(620, my(362));
  ctx.stroke();

  ctx.setLineDash(ruleset.markings.edgeLineDash);
  ctx.beginPath();
  ctx.moveTo(620, my(362));
  ctx.lineTo(WIN, my(362));
  ctx.stroke();
  ctx.restore();

  // Labels & Yield sign on ramp
  drawYieldTriangleSign(ctx, 224, my(442));
  drawRoadArrow(ctx, 130, my(270), 0);
  drawRoadArrow(ctx, 130, my(330), 0);
  drawInfoPillOnGrass(ctx, 18, my(215), `${ruleset.highway.networkName.toUpperCase()} · ${ruleset.highway.speedLimitLabel}`, dark);
  drawInfoPillOnGrass(ctx, 244, my(446), `${ruleset.highway.mergeSignLabel} · ACCELERATION LANE`, dark);
  drawInfoPillOnGrass(ctx, 470, my(478), ruleset.highway.exitSignLabel.toUpperCase(), dark);
}

function drawScenarioPedestrian(
  ctx: CanvasRenderingContext2D,
  ped: ScenarioPedestrian,
  dark: boolean
): void {
  ctx.save();
  ctx.fillStyle =
    ped.state === 'crossing'
      ? '#38BDF8'
      : ped.state === 'waiting'
        ? '#F59E0B'
        : '#94A3B8';
  ctx.strokeStyle = dark ? '#0F172A' : '#FFFFFF';
  ctx.lineWidth = 1.75;
  ctx.beginPath();
  ctx.arc(ped.x, ped.y, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawScenarioVehicle(
  ctx: CanvasRenderingContext2D,
  v: ScenarioVehicle,
  tickCount: number,
  dark: boolean
): void {
  const len = 30;
  const width = 20;
  const fill =
    v.highwayLane === 'ramp-in' || v.turn === 'Right'
      ? '#FACC15'
      : v.turn === 'Left' || v.highwayLane === 'ramp-out'
        ? '#38BDF8'
        : '#F8FAFC';
  const stroke =
    v.highwayLane === 'ramp-in' || v.turn === 'Right'
      ? '#FEF08A'
      : v.turn === 'Left' || v.highwayLane === 'ramp-out'
        ? '#BAE6FD'
        : '#CBD5E1';
  const cabin =
    v.highwayLane === 'ramp-in' || v.turn === 'Right'
      ? '#713F12'
      : v.turn === 'Left' || v.highwayLane === 'ramp-out'
        ? '#0C4A6E'
        : '#334155';

  ctx.save();
  ctx.translate(v.x, v.y);
  ctx.rotate(v.angle);

  // Drop shadow
  ctx.fillStyle = dark ? 'rgba(0, 0, 0, 0.45)' : 'rgba(15, 23, 42, 0.25)';
  drawRoundedRect(ctx, -len / 2 + 1, -width / 2 + 2, len, width, 5);
  ctx.fill();

  // Body
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.25;
  drawRoundedRect(ctx, -len / 2, -width / 2, len, width, 5);
  ctx.fill();
  ctx.stroke();

  // Cabin
  ctx.fillStyle = cabin;
  drawRoundedRect(ctx, -4, -width / 2 + 3.5, 11, width - 7, 2.5);
  ctx.fill();

  // Headlights
  ctx.fillStyle = '#FEF9C3';
  ctx.fillRect(len / 2 - 2.5, -width / 2 + 3, 2.5, 3.5);
  ctx.fillRect(len / 2 - 2.5, width / 2 - 6.5, 2.5, 3.5);

  // Brake lights
  ctx.fillStyle = v.braking || v.speed < 0.2 ? '#EF4444' : 'rgba(239, 68, 68, 0.4)';
  ctx.fillRect(-len / 2, -width / 2 + 3, 2.2, 3.5);
  ctx.fillRect(-len / 2, width / 2 - 6.5, 2.2, 3.5);

  // Blinking amber turn indicator
  const blinkOn = Math.floor(tickCount / 14) % 2 === 0;
  if (blinkOn && v.indicator !== 'none') {
    ctx.fillStyle = '#F59E0B';
    const iy = v.indicator === 'left' ? -width / 2 - 0.5 : width / 2 - 2.5;
    ctx.fillRect(len / 2 - 4, iy, 3.5, 3);
    ctx.fillRect(-len / 2 + 0.5, iy, 3.5, 3);
  }

  ctx.restore();
}

function drawScenarioWatermark(
  ctx: CanvasRenderingContext2D,
  world: ScenarioWorldState,
  dark: boolean
): void {
  ctx.save();
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = dark ? 'rgba(148, 163, 184, 0.85)' : 'rgba(30, 41, 59, 0.85)';
  const sideLabel = world.ruleset.drivingSide === 'left' ? 'LHT' : 'RHT';
  ctx.fillText(`${world.ruleset.countryName.toUpperCase()} · ${sideLabel}`, 18, 24);
  ctx.restore();
}

function drawInfoPillOnGrass(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  dark: boolean,
  color?: string
): void {
  ctx.save();
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color ?? (dark ? '#94A3B8' : '#334155');
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawRoadArrow(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)';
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

function drawOctagonStopSign(ctx: CanvasRenderingContext2D, x: number, y: number, label: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#DC2626';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const px = 12 * Math.cos(a);
    const py = 12 * Math.sin(a);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 6px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 0.5);
  ctx.restore();
}

function drawYieldTriangleSign(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-11, -8);
  ctx.lineTo(11, -8);
  ctx.lineTo(0, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawJapaneseStopSign(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#DC2626';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-12, -9);
  ctx.lineTo(12, -9);
  ctx.lineTo(0, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawWarningTriangleSign(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  symbol: string,
  dark: boolean
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -11);
  ctx.lineTo(11, 9);
  ctx.lineTo(-11, 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = dark ? '#0F172A' : '#0F172A';
  ctx.font = '800 8px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(symbol, 0, 3);
  ctx.restore();
}

function drawBlueRoundaboutSign(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#1D4ED8';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([7, 3]);
  ctx.stroke();
  ctx.restore();
}

function drawBluePedestrianSign(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#1D4ED8';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, -11, -11, 22, 22, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(0, -7);
  ctx.lineTo(7, 7);
  ctx.lineTo(-7, 7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBelishaBeacon(ctx: CanvasRenderingContext2D, x: number, y: number, lit: boolean): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, 8, 0, Math.PI * 2);
  ctx.fillStyle = lit ? '#FBBF24' : '#B45309';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawZigZagMarking(ctx: CanvasRenderingContext2D, x1: number, x2: number, y: number): void {
  ctx.save();
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const seg = 16;
  let up = true;
  ctx.moveTo(x1, y);
  for (let x = x1 + seg; x <= x2; x += seg) {
    ctx.lineTo(x, up ? y - 6 : y + 6);
    up = !up;
  }
  ctx.stroke();
  ctx.restore();
}

function drawApproachDiamondWide(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 14, y);
  ctx.lineTo(x, y - 9);
  ctx.lineTo(x + 14, y);
  ctx.lineTo(x, y + 9);
  ctx.closePath();
  ctx.stroke();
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
