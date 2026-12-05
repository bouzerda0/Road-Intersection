import type { CountrySimulationConfig, DrivingSide } from '../data/countries';

export type Direction = 'North' | 'East' | 'South' | 'West';
export type Route = 'Left' | 'Straight' | 'Right';
export type VehicleStatus = 'approaching' | 'waiting' | 'crossing' | 'exiting';
export type TrafficDensity = 'low' | 'medium' | 'high';
export type SimulationScenario =
  | 'standard'
  | 'high-congestion'
  | 'pedestrian-priority'
  | 'turn-on-red-demo';

export const DIRECTIONS: readonly Direction[] = ['North', 'East', 'South', 'West'];
export const ROUTES: readonly Route[] = ['Left', 'Straight', 'Right'];

export interface Vehicle {
  id: number;
  direction: Direction;
  route: Route;
  distance: number;
  x: number;
  y: number;
  angle: number;
  velocity: number;
  waitTicks: number;
  status: VehicleStatus;
  aheadDistance: number | null;
  turnedOnRed?: boolean;
}

export interface Pedestrian {
  id: number;
  crosswalk: Direction;
  progress: number; // 0..1 across crosswalk
  directionSign: 1 | -1;
  state: 'waiting' | 'crossing';
}

export type SignalColor = 'green' | 'yellow' | 'red' | 'red-amber';

export type SignalPhaseGroup =
  | 'NS_COMPATIBLE'
  | 'EW_COMPATIBLE'
  | 'PROTECTED_NORTH'
  | 'PROTECTED_SOUTH'
  | 'PROTECTED_EAST'
  | 'PROTECTED_WEST'
  | 'PEDESTRIAN_WALK'
  | 'ALL_RED';

export type PhaseStage = 'green' | 'yellow' | 'all-red' | 'red-amber' | 'pedestrian';

export interface SignalMap {
  North: SignalColor;
  East: SignalColor;
  South: SignalColor;
  West: SignalColor;
}

export interface LightsState {
  phaseGroup: SignalPhaseGroup;
  phaseLabel: string;
  permittedMovementsLabel: string;
  signals: SignalMap;
  greenDirections: Direction[];
  phaseStage: PhaseStage;
  nextAxis: 'NS' | 'EW';
  pendingProtectedDir: Direction | null;
  pendingNextGroup: SignalPhaseGroup | null;
  green: Direction | null;
  ticks: number;
  nextIndex: number;
  phaseDurationTicks: number;
  reason: string;
  pedestrianWalk: boolean;
  pedestrianHoldTicks: number;
}

export interface HistorySample {
  tick: number;
  total: number;
  waiting: number;
  congestionPct: number;
}

export interface WorldConfig {
  countryId: string;
  countryName: string;
  drivingSide: DrivingSide;
  centerDividerColor: 'yellow' | 'white';
  crosswalkStyle: CountrySimulationConfig['crosswalkStyle'];
  greenLightColor: 'emerald' | 'cyan';
  signalMounting: 'vertical' | 'horizontal';
  hasPreGreenRedAmber: boolean;
  permissiveTurnOnRed: boolean;
  enablePedestrians: boolean;
  scenario: SimulationScenario;
}

export interface WorldState {
  config: WorldConfig;
  vehicles: Vehicle[];
  pedestrians: Pedestrian[];
  lights: LightsState;
  nextVehicleId: number;
  nextPedestrianId: number;
  lastSpawnByGlobalMs: number | null;
  tickCount: number;
  completedCount: number;
  pedestriansCrossedCount: number;
  totalWaitTicksAccum: number;
  totalWaitVehicles: number;
  collisionCount: number;
  narration: string;
  lastNarrationTick: number;
  history: HistorySample[];
}

export interface QueueMap {
  North: number;
  East: number;
  South: number;
  West: number;
}

export interface SimulationSnapshot {
  tickCount: number;
  totalVehicles: number;
  movingVehicles: number;
  waitingVehicles: number;
  avgWaitSeconds: number;
  congestionPct: number;
  laneCapacity: number;
  completedCount: number;
  pedestriansCrossedCount: number;
  collisionCount: number;
  queues: QueueMap;
  intersectionBusy: boolean;
  pedestrianWalk: boolean;
  drivingSide: DrivingSide;
  narration: string;
  lights: {
    green: Direction | null;
    greenDirections: Direction[];
    signals: SignalMap;
    phaseGroup: SignalPhaseGroup;
    phaseLabel: string;
    permittedMovementsLabel: string;
    remainingSeconds: number;
    reason: string;
  };
  history: HistorySample[];
  selectedVehicle: Vehicle | null;
  vehicles: Vehicle[];
}
