# ROADFLOW — Smart City Traffic & Intersection Control Platform

ROADFLOW is an interactive 2D traffic intersection simulation and real-time signal intelligence web application built with React, TypeScript, Tailwind CSS, and HTML5 Canvas. It implements the deterministic kinematics, safety-gap invariants, and congestion-adaptive signal scheduling of the companion `road_intersection` Rust + SDL2 engine inside a zero-backend browser dashboard.

## Core Capabilities

- **60 FPS Deterministic Simulation Engine**: Fixed-timestep (`1/60s`) physics accumulator decoupled from React state reconciliation for smooth motion at `0.5x`, `1x`, `2x`, and `3x` speeds.
- **Collision-Free Adaptive Signal Controller**: Single-direction green phases paired with clearance-gated all-red transitions (`intersectionBusy` check) ensure conflicting turning or crossing movements never occupy the intersection simultaneously.
- **Dynamic Congestion Prioritization**: Active green phases extend up to `6.0s` when lane density reaches `>= 4` vehicles, yield early when clear, and select the highest-queue waiting lane next.
- **Smooth Geometric Turning Kinematics**: Canonical South-approach trajectories rotated across all four cardinal directions with continuous quarter-circle turning arcs (`r = 25px` right, `r = 75px` left) and smooth tangent vehicle orientation.
- **Live Telemetry & Vehicle Inspector**: Real-time metrics (total, moving, waiting, average wait time, congestion %, completed trips, collision verification), live SVG load chart, and click-to-inspect vehicle telemetry.
- **Dual Theme & Responsive Workspace**: Dark and Light themes, fullscreen mode, configurable overlay guides (active route curves, 20px safety buffers, lane labels), and mobile-friendly collapsible panels.

## Simulation Rules & Invariants

| Parameter | Value | Purpose |
| --- | --- | --- |
| Viewport Logical Size | `800 x 800` | Central `100 x 100` intersection with `350px` approach lanes |
| Vehicle Dimensions | `30 x 22 px` | Fixed velocity `2.0 px/frame` |
| Safety Distance | `20 px` (`50 px` center-to-center) | Enforced between consecutive vehicles in each lane |
| Lane Capacity | `floor(350 / (30 + 20)) = 7` | Hard cap on queued vehicles per incoming approach |
| Spawn Cooldown | `500 ms` | Prevents keyboard spam alongside entrance clearance checks |

### Route Color Encoding

- **Blue (`Left`)**: Left turn trajectory (`r = 75px`)
- **White (`Straight`)**: Straight crossing trajectory
- **Yellow (`Right`)**: Right turn trajectory (`r = 25px`)

## Keyboard Controls

| Key | Action |
| --- | --- |
| `ArrowUp` | Spawn vehicle from **South** (heading North) |
| `ArrowDown` | Spawn vehicle from **North** (heading South) |
| `ArrowLeft` | Spawn vehicle from **East** (heading West) |
| `ArrowRight` | Spawn vehicle from **West** (heading East) |
| `R` | Spawn vehicle from a **random** direction |
| `Space` | Pause / Resume simulation |
| `Escape` | Close settings, exit fullscreen, or pause |

## Architecture

- `src/simulation/config.ts` — Shared geometric, timing, and capacity constants
- `src/simulation/types.ts` — Domain types for directions, routes, vehicles, signals, and telemetry snapshots
- `src/simulation/path.ts` — Canonical coordinate transforms, curved turn arcs, and tangent headings
- `src/simulation/lights.ts` — Single-green + all-red clearance + congestion-adaptive signal state machine
- `src/simulation/engine.ts` — World state, anti-spam safe spawning, safety-gap clamping, and collision verification
- `src/canvas/renderer.ts` — DPR-aware HTML5 Canvas 2D road, signal, and vehicle renderer
- `src/components/` — Modular dashboard panels (`TopBar`, `ControlsBar`, `TrafficLightsPanel`, `AnalyticsPanel`, `InspectorPanel`, `SettingsModal`)
- `road_intersection/` — Companion native Rust + SDL2 desktop implementation (excluded from Vercel web builds via `.vercelignore`)

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Testing & Verification

Run the deterministic simulation unit test suite and TypeScript typecheck:

```bash
npx tsx --test src/simulation/engine.test.ts
npm run lint
```

## Production Build

```bash
npm run build
npm run preview
```

## Deploying to Vercel

This project is preconfigured for static SPA deployment on Vercel:

- `vercel.json` sets `"framework": "vite"`, `"buildCommand": "npm run build"`, `"outputDirectory": "dist"`, and SPA rewrites.
- `.vercelignore` excludes `road_intersection/` so Vercel's build container does not attempt to link the native desktop `sdl2` Rust binary (`-lSDL2`).

Deploy via Vercel CLI or connect your Git repository in the Vercel Dashboard with zero environment variables required.

## Running the Native Rust + SDL2 Version

If you want to run the desktop SDL2 version locally:

```bash
# Ubuntu / Debian: sudo apt-get install -y libsdl2-dev
# macOS: brew install sdl2
cd road_intersection
cargo run --release
```
