use std::f32::consts::FRAC_PI_2;

use crate::config::{LANE_LENGTH, VEHICLE_LEN, VEHICLE_WIDTH};
use crate::types::{Direction, Route};

const RIGHT_RADIUS: f32 = 25.0;
const LEFT_RADIUS: f32 = 75.0;

pub fn position(from: Direction, route: Route, dist: f32) -> (f32, f32) {
    let (cx, cy) = south_position(route, dist);
    rotate_from_south(from, cx, cy)
}

pub fn size(from: Direction, route: Route, dist: f32) -> (u32, u32) {
    let right_arc = FRAC_PI_2 * RIGHT_RADIUS;
    let left_arc = FRAC_PI_2 * LEFT_RADIUS;

    let vertical = if dist <= LANE_LENGTH {
        true
    } else {
        let d = dist - LANE_LENGTH;
        match route {
            Route::Straight => true,
            Route::Right => d <= right_arc / 2.0,
            Route::Left => d <= left_arc / 2.0,
        }
    };

    let is_north_south = matches!(from, Direction::North | Direction::South);
    if vertical == is_north_south {
        (VEHICLE_WIDTH, VEHICLE_LEN as u32)
    } else {
        (VEHICLE_LEN as u32, VEHICLE_WIDTH)
    }
}

pub fn intersection_exit_dist(route: Route) -> f32 {
    let inside = match route {
        Route::Straight => 100.0,
        Route::Right => FRAC_PI_2 * RIGHT_RADIUS,
        Route::Left => FRAC_PI_2 * LEFT_RADIUS,
    };
    LANE_LENGTH + inside + VEHICLE_LEN / 2.0
}

fn south_position(route: Route, dist: f32) -> (f32, f32) {
    if dist <= LANE_LENGTH {
        return (425.0, 800.0 - dist);
    }

    let d = dist - LANE_LENGTH;
    let right_arc = FRAC_PI_2 * RIGHT_RADIUS;
    let left_arc = FRAC_PI_2 * LEFT_RADIUS;

    match route {
        Route::Straight => (425.0, 450.0 - d),
        Route::Right => {
            if d <= right_arc {
                let angle = d / RIGHT_RADIUS;
                (450.0 - RIGHT_RADIUS * angle.cos(), 450.0 - RIGHT_RADIUS * angle.sin())
            } else {
                (450.0 + (d - right_arc), 425.0)
            }
        }
        Route::Left => {
            if d <= left_arc {
                let angle = d / LEFT_RADIUS;
                (350.0 + LEFT_RADIUS * angle.cos(), 450.0 - LEFT_RADIUS * angle.sin())
            } else {
                (350.0 - (d - left_arc), 375.0)
            }
        }
    }
}

fn rotate_from_south(dir: Direction, cx: f32, cy: f32) -> (f32, f32) {
    let dx = cx - 400.0;
    let dy = cy - 400.0;
    match dir {
        Direction::South => (400.0 + dx, 400.0 + dy),
        Direction::West => (400.0 - dy, 400.0 + dx),
        Direction::North => (400.0 - dx, 400.0 - dy),
        Direction::East => (400.0 + dy, 400.0 - dx),
    }
}
