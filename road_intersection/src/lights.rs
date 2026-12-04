use crate::types::Direction;

const MIN_GREEN_TICKS: u32 = 60;
const BASE_GREEN_TICKS: u32 = 180;
const MAX_GREEN_TICKS: u32 = 360;
const ALL_RED_TICKS: u32 = 30;
const CONGESTION_THRESHOLD: usize = 4;

pub struct Lights {
    green: Option<Direction>,
    ticks: u32,
    next_index: usize,
}

impl Lights {
    pub fn new() -> Self {
        Self {
            green: Some(Direction::North),
            ticks: 0,
            next_index: 1,
        }
    }

    pub fn is_green(&self, dir: Direction) -> bool {
        self.green == Some(dir)
    }

    pub fn update(&mut self, queue_lengths: [usize; 4], intersection_busy: bool) {
        self.ticks += 1;

        if let Some(active) = self.green {
            let current_q = queue_lengths[active.index()];
            let mut max_other_q = 0;
            for dir in Direction::ALL {
                if dir != active && queue_lengths[dir.index()] > max_other_q {
                    max_other_q = queue_lengths[dir.index()];
                }
            }

            let must_switch = self.ticks >= MAX_GREEN_TICKS
                || (self.ticks >= BASE_GREEN_TICKS
                    && (current_q == 0
                        || (max_other_q > current_q && max_other_q >= CONGESTION_THRESHOLD)
                        || (current_q < CONGESTION_THRESHOLD && max_other_q > 0)))
                || (self.ticks >= MIN_GREEN_TICKS && current_q == 0 && max_other_q > 0);

            if must_switch {
                self.green = None;
                self.ticks = 0;
            }
        } else if self.ticks >= ALL_RED_TICKS && !intersection_busy {
            let mut chosen = Direction::ALL[self.next_index];
            let mut best_q = queue_lengths[chosen.index()];

            for offset in 1..4 {
                let idx = (self.next_index + offset) % 4;
                let dir = Direction::ALL[idx];
                if queue_lengths[dir.index()] > best_q {
                    best_q = queue_lengths[dir.index()];
                    chosen = dir;
                }
            }

            self.green = Some(chosen);
            self.next_index = (chosen.index() + 1) % 4;
            self.ticks = 0;
        }
    }
}
