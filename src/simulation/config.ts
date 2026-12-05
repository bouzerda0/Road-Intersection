export const WIN = 800;
export const ROAD_WIDTH = 100;
export const LANE_WIDTH = 50;
export const INTER_MIN = 350;
export const INTER_MAX = 450;

export const VEHICLE_LEN = 30;
export const VEHICLE_WIDTH = 22;
export const SAFETY_GAP = 20;
export const MIN_SPACING = VEHICLE_LEN + SAFETY_GAP;
export const SPEED = 2.0;

export const LANE_LENGTH = 350;
export const LANE_CAPACITY = Math.floor(LANE_LENGTH / MIN_SPACING);
export const STOP_DIST = LANE_LENGTH - VEHICLE_LEN / 2;
export const SPAWN_COOLDOWN_MS = 500;

export const MIN_GREEN_TICKS = 60;
export const BASE_GREEN_TICKS = 180;
export const MAX_GREEN_TICKS = 360;
export const YELLOW_TICKS = 45;
export const RED_AMBER_TICKS = 25;
export const ALL_RED_TICKS = 30;
export const CONGESTION_THRESHOLD = 4;
