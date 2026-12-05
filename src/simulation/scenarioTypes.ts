import type { DrivingSide } from '../data/countries';

export type RoadScenarioId =
  | 'urban-intersection'
  | 'roundabout'
  | 'pedestrian-crossing'
  | 'traffic-light-intersection'
  | 'highway-merge-exit';

export type UrbanPriorityRule =
  | 'priorite-a-droite'
  | 'four-way-stop'
  | 'major-minor-give-way'
  | 'rechts-vor-links';

export type CrosswalkMarkingStyle =
  | 'zebra-50cm'
  | 'continental'
  | 'zebra-zigzag'
  | 'japanese-diamond';

export type YieldLineStyle = 'triangles' | 'dashed-bars' | 'shark-teeth';

export interface CountrySimulationRuleset {
  countryId: string;
  countryName: string;
  drivingSide: DrivingSide;
  speedUnit: 'km/h' | 'mph';
  markings: {
    centerlineColor: 'white' | 'yellow';
    centerlineDash: [number, number];
    warningDash: [number, number];
    edgeLineDash: [number, number];
    yieldLineStyle: YieldLineStyle;
    crosswalkStyle: CrosswalkMarkingStyle;
    hasBelishaBeacons: boolean;
    hasApproachDiamonds: boolean;
    hasZigZagLines: boolean;
  };
  urbanPriority: {
    rule: UrbanPriorityRule;
    label: string;
    description: string;
    stopSignText: string;
  };
  roundabout: {
    circulation: 'counter-clockwise' | 'clockwise';
    entrySignLabel: string;
    priorityLabel: string;
    description: string;
  };
  pedestrian: {
    label: string;
    description: string;
    signLabel: string;
  };
  trafficLights: {
    hasPreGreenRedAmber: boolean;
    mounting: 'vertical' | 'horizontal';
    greenHue: 'emerald' | 'cyan';
    permissiveTurnOnRed: boolean;
    greenTicks: number;
    amberTicks: number;
    redAmberTicks: number;
    allRedTicks: number;
    description: string;
  };
  highway: {
    networkName: string;
    speedLimitLabel: string;
    shoulderLabel: string;
    mergeSignLabel: string;
    exitSignLabel: string;
    description: string;
  };
}

export type ApproachDir = 'North' | 'East' | 'South' | 'West';
export type TurnIntent = 'Left' | 'Straight' | 'Right';

export type HighwayLaneKind = 'fast' | 'cruise' | 'ramp-in' | 'ramp-out';

export interface ScenarioVehicle {
  id: number;
  scenario: RoadScenarioId;
  approach: ApproachDir;
  turn: TurnIntent;
  // Progress coordinate along scenario trajectory
  progress: number;
  speed: number;
  maxSpeed: number;
  x: number;
  y: number;
  angle: number;
  waitTicks: number;
  stopHoldTicks: number;
  arrivalTick: number | null;
  yieldingTo: string | null;
  turnedOnRed: boolean;
  indicator: 'left' | 'right' | 'none';
  braking: boolean;
  // Highway-specific fields
  highwayLane: HighwayLaneKind;
  highwayTargetX: number;
  mergingDone: boolean;
}

export interface ScenarioPedestrian {
  id: number;
  axis: 'ns' | 'ew' | 'midblock';
  side: 1 | -1;
  offsetAlong: number; // position along crosswalk 0..1
  state: 'approaching' | 'waiting' | 'crossing' | 'done';
  x: number;
  y: number;
}

export type AxisPhaseState = 'green' | 'amber' | 'red' | 'red-amber';

export interface TwoAxisSignalState {
  activeAxis: 'NS' | 'EW' | 'ALL_RED';
  nsState: AxisPhaseState;
  ewState: AxisPhaseState;
  pedWalkNS: boolean;
  pedWalkEW: boolean;
  ticksInState: number;
  nextAxis: 'NS' | 'EW';
  phaseLabel: string;
}

export interface ScenarioWorldState {
  ruleset: CountrySimulationRuleset;
  scenario: RoadScenarioId;
  vehicles: ScenarioVehicle[];
  pedestrians: ScenarioPedestrian[];
  signals: TwoAxisSignalState;
  tickCount: number;
  nextVehicleId: number;
  nextPedestrianId: number;
  lastSpawnMs: number | null;
  completedCount: number;
  pedestriansCrossed: number;
  collisionCount: number;
  activeNarration: string;
  lastNarrationTick: number;
}

export interface ScenarioSnapshot {
  scenario: RoadScenarioId;
  countryName: string;
  drivingSide: DrivingSide;
  tickCount: number;
  activeVehicles: number;
  waitingVehicles: number;
  completedCount: number;
  pedestriansCrossed: number;
  collisionCount: number;
  phaseLabel: string;
  narration: string;
  activeRuleTitle: string;
  activeRuleDetail: string;
}

export const ROAD_SCENARIOS: Array<{
  id: RoadScenarioId;
  label: string;
  shortLabel: string;
}> = [
  { id: 'urban-intersection', label: 'Urban Intersection', shortLabel: 'Urban' },
  { id: 'roundabout', label: 'Roundabout', shortLabel: 'Roundabout' },
  { id: 'pedestrian-crossing', label: 'Pedestrian Crossing', shortLabel: 'Crosswalk' },
  { id: 'traffic-light-intersection', label: 'Traffic-Light Intersection', shortLabel: 'Signals' },
  { id: 'highway-merge-exit', label: 'Highway Entrance & Exit', shortLabel: 'Highway' },
];
