use std::time::{Duration, Instant};

use rand::Rng;

use crate::config::{
    LANE_CAPACITY, LANE_LENGTH, SAFETY_GAP, SPAWN_COOLDOWN_MS, STOP_DIST, VEHICLE_LEN,
};
use crate::lights::Lights;
use crate::path;
use crate::types::{Direction, Route, Vehicle};

pub struct World {
    pub vehicles: Vec<Vehicle>,
    pub lights: Lights,
    last_spawn: Option<Instant>,
}

impl World {
    pub fn new() -> Self {
        Self {
            vehicles: Vec::new(),
            lights: Lights::new(),
            last_spawn: None,
        }
    }

    pub fn spawn(&mut self, dir: Direction) {
        if let Some(last) = self.last_spawn {
            if last.elapsed() < Duration::from_millis(SPAWN_COOLDOWN_MS) {
                return;
            }
        }

        if !self.can_spawn(dir) {
            return;
        }

        let route = Route::ALL[rand::thread_rng().gen_range(0..Route::ALL.len())];
        self.vehicles.push(Vehicle::new(dir, route));
        self.last_spawn = Some(Instant::now());
    }

    pub fn spawn_random(&mut self) {
        let dir = Direction::ALL[rand::thread_rng().gen_range(0..Direction::ALL.len())];
        self.spawn(dir);
    }

    pub fn update(&mut self) {
        let queues = self.queue_lengths();
        let busy = self.intersection_busy();
        self.lights.update(queues, busy);

        let mut ahead_list = Vec::with_capacity(self.vehicles.len());
        for i in 0..self.vehicles.len() {
            ahead_list.push(self.ahead_distance(i));
        }

        for (i, vehicle) in self.vehicles.iter_mut().enumerate() {
            let green = self.lights.is_green(vehicle.direction);
            vehicle.update(ahead_list[i], green);
        }

        self.vehicles.retain(|v| !v.has_exited());
    }

    fn can_spawn(&self, dir: Direction) -> bool {
        let mut count = 0;
        let mut nearest = f32::MAX;

        for v in &self.vehicles {
            if v.direction == dir {
                if v.distance <= LANE_LENGTH {
                    count += 1;
                }
                if v.distance < nearest {
                    nearest = v.distance;
                }
            }
        }

        count < LANE_CAPACITY && nearest >= VEHICLE_LEN + SAFETY_GAP
    }

    fn ahead_distance(&self, index: usize) -> Option<f32> {
        let current = &self.vehicles[index];
        let mut best: Option<f32> = None;

        for (i, other) in self.vehicles.iter().enumerate() {
            if i != index
                && other.direction == current.direction
                && other.distance > current.distance
            {
                match best {
                    None => best = Some(other.distance),
                    Some(b) if other.distance < b => best = Some(other.distance),
                    _ => {}
                }
            }
        }

        best
    }

    fn queue_lengths(&self) -> [usize; 4] {
        let mut queues = [0; 4];
        for v in &self.vehicles {
            if v.distance <= LANE_LENGTH {
                queues[v.direction.index()] += 1;
            }
        }
        queues
    }

    fn intersection_busy(&self) -> bool {
        for v in &self.vehicles {
            if v.distance > STOP_DIST && v.distance < path::intersection_exit_dist(v.route) {
                return true;
            }
        }
        false
    }
}
