#[derive(Clone, Copy, PartialEq, Eq)]
pub enum Direction {
    North,
    East,
    South,
    West,
}

impl Direction {
    pub const ALL: [Direction; 4] = [
        Direction::North,
        Direction::East,
        Direction::South,
        Direction::West,
    ];

    pub fn index(self) -> usize {
        match self {
            Direction::North => 0,
            Direction::East => 1,
            Direction::South => 2,
            Direction::West => 3,
        }
    }
}

#[derive(Clone, Copy, PartialEq, Eq)]
pub enum Route {
    Left,
    Straight,
    Right,
}

impl Route {
    pub const ALL: [Route; 3] = [Route::Left, Route::Straight, Route::Right];
}

pub struct Vehicle {
    pub direction: Direction,
    pub route: Route,
    pub distance: f32,
    pub x: f32,
    pub y: f32,
}
