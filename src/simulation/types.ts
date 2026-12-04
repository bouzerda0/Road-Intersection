export type Direction = 'North' | 'East' | 'South' | 'West';
export type Route = 'Left' | 'Straight' | 'Right';
export type VehicleStatus = 'approaching' | 'waiting' | 'crossing' | 'exiting';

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
}

export interface LightsState {
  green: Direction | null;
  ticks: number;
  nextIndex: number;
  phaseDurationTicks: number;
  reason: string;
}

export interface HistorySample {
  tick: number;
  total: number;
  waiting: number;
  congestionPct: number;
}

export interface WorldState {
  vehicles: Vehicle[];
  lights: LightsState;
  nextVehicleId: number;
  lastSpawnByGlobalMs: number | null;
  tickCount: number;
  completedCount: number;
  totalWaitTicksAccum: number;
  totalWaitVehicles: number;
  collisionCount: number;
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
  collisionCount: number;
  queues: QueueMap;
  intersectionBusy: boolean;
  lights: {
    green: Direction | null;
    phaseLabel: string;
    remainingSeconds: number;
    reason: string;
  };
  history: HistorySample[];
  selectedVehicle: Vehicle | null;
  vehicles: Vehicle[];
}
