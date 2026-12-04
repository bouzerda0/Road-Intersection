use crate::config::{SAFETY_GAP, SPEED, STOP_DIST, VEHICLE_LEN, WIN};
use crate::path;
use crate::types::{Direction, Route, Vehicle};

impl Vehicle {
    pub fn new(from: Direction, route: Route) -> Self {
        let (x, y) = path::position(from, route, 0.0);
        Self {
            direction: from,
            route,
            distance: 0.0,
            x,
            y,
        }
    }

    pub fn update(&mut self, ahead: Option<f32>, green: bool) {
        let mut next_dist = self.distance + SPEED;

        if !green && self.distance <= STOP_DIST && next_dist > STOP_DIST {
            next_dist = STOP_DIST;
        }

        if let Some(ahead_dist) = ahead {
            let max_dist = ahead_dist - (VEHICLE_LEN + SAFETY_GAP);
            if next_dist > max_dist {
                next_dist = max_dist.max(self.distance);
            }
        }

        self.distance = next_dist;
        let (x, y) = path::position(self.direction, self.route, self.distance);
        self.x = x;
        self.y = y;
    }

    pub fn has_exited(&self) -> bool {
        let limit = WIN as f32 + VEHICLE_LEN;
        self.x < -VEHICLE_LEN || self.x > limit || self.y < -VEHICLE_LEN || self.y > limit
    }
}
