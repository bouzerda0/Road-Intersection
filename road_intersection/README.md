# Road Intersection (Rust + SDL2)

A minimal, beginner-friendly traffic intersection simulation written in Rust with SDL2.

## Installation & Running

### 1. Install SDL2

- **Ubuntu / Debian**:
  ```bash
  sudo apt-get update && sudo apt-get install -y libsdl2-dev
  ```
- **macOS (Homebrew)**:
  ```bash
  brew install sdl2
  ```

### 2. Build & Run

```bash
cd road_intersection
cargo check
cargo build
cargo run
```

## Keyboard Controls

| Key | Action |
| --- | --- |
| `Up` | Spawn vehicle coming from **South** (moving North) |
| `Down` | Spawn vehicle coming from **North** (moving South) |
| `Right` | Spawn vehicle coming from **West** (moving East) |
| `Left` | Spawn vehicle coming from **East** (moving West) |
| `R` | Spawn vehicle from a **random** direction |
| `Escape` | Exit the simulation cleanly |

## Vehicle Route Colors

Each vehicle picks one route randomly when spawned and keeps it until exiting the screen:

- **Blue**: Left turn
- **White**: Straight
- **Yellow**: Right turn

## Queue Capacity Calculation

Each incoming lane is `350` pixels long (`LANE_LENGTH = 350`), each vehicle is `30` pixels long (`VEHICLE_LEN = 30`), and the required gap between vehicles is `20` pixels (`SAFETY_GAP = 20`):

```text
capacity = floor(350 / (30 + 20)) = 7 vehicles per lane
```

Spawning is blocked whenever a lane already has `7` queued vehicles or when the entrance has less than `50` pixels (`VEHICLE_LEN + SAFETY_GAP`) of free space.

## Traffic-Light Algorithm

- Uses only **Red** and **Green** lights.
- **One direction green at a time**: Prevents crossing and left-turn conflicts.
- **All-red clearance phase**: Before switching to a new green direction, all lights stay red for at least 30 frames (~0.5 s) and until zero vehicles remain inside the intersection box.
- **Congestion adaptation**:
  - Normal green lasts up to ~3 seconds (180 frames), or ends early (~1 second) if the active lane is empty and another lane has waiting vehicles.
  - If the active lane is congested (4+ queued vehicles), green extends up to ~6 seconds (360 frames) unless another lane is even more congested.
  - When choosing the next green direction, the controller selects the lane with the largest queue (with round-robin tie-breaking).

## Collision Prevention

1. **Red-light stop line**: Vehicles never cross `STOP_DIST` (`335.0`, front bumper at `350.0`) while their light is red. Vehicles already past the stop line continue through to clear the intersection.
2. **Safety distance**: Every vehicle stays at least `VEHICLE_LEN + SAFETY_GAP` (`50.0` px) behind the vehicle ahead in the same lane.
3. **No conflicting movements**: Only one incoming direction has green at a time.
4. **Intersection clearance**: All-red transition waits until no vehicle occupies the central `100x100` intersection box.
5. **Fixed velocity**: Every vehicle moves at `SPEED = 2.0`, so vehicles exiting onto the same road never overtake one another.
6. **Anti-spam & capacity bounds**: `500 ms` spawn cooldown + entrance clearance check + hard cap of `7` queued vehicles per lane.

## Team Responsibilities

- **Shared (`config.rs`, `types.rs`)**: Simulation constants, `Direction`, `Route`, and `Vehicle` struct.
- **Developer 1 (`vehicle.rs`)**: `Vehicle::new`, `Vehicle::update`, red-light stopping, safety-gap clamping, and screen-exit detection.
- **Developer 2 (`path.rs`, `lights.rs`)**: Straight and smooth quarter-circle turn geometry (`position`, `size`, `intersection_exit_dist`) and the collision-free adaptive traffic-light controller.
- **Developer 3 (`main.rs`, `world.rs`, `render.rs`)**: SDL2 window and 60 FPS loop, keyboard input, safe spawning, ahead-vehicle lookups, queue counting, and primitive rendering.
