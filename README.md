# ROADFLOW — Smart City Traffic & International Road System Platform

ROADFLOW is an interactive 2D traffic engineering simulation and international road-regulation platform built with **React**, **TypeScript**, **Tailwind CSS**, and **HTML5 Canvas**. It pairs a deterministic 60 FPS signal-controlled intersection engine (evolved from the companion `road_intersection` Rust + SDL2 project) with country-accurate multi-scenario traffic simulations, regulatory dashboards, side-by-side country comparisons, and interactive quizzes.

---

## Core Capabilities

### 1. Classic Smart Intersection Simulator
- **Coordinated Movement-Group Signal Controller**: Activates compatible opposing approaches together (`Phase A: North + South` and `Phase B: East + West`) based on group queue demand rather than starving opposing lanes.
- **Trajectory Conflict Detection & Protected Turns**: Checks box occupancy and opposing traffic streams; holds conflicting cross-turns behind the stop line and automatically schedules dedicated protected turning phases (`PROTECTED_NORTH`, `PROTECTED_SOUTH`, `PROTECTED_EAST`, `PROTECTED_WEST`) when cross-turners are blocked by oncoming flow.
- **3-Aspect & Country-Accurate Transitions**: Executes `Green -> Yellow -> All-Red` clearance intervals (`Red + Amber` pre-green for the UK and Germany; cyan-green *ao* horizontal housings for Japan; permissive right-turn-on-red after full stop for the US and Canada).
- **Pedestrian Walk Coordination**: Holds conflicting vehicle approaches on red during `Pedestrian Walk` until crosswalks clear.
- **Real-Time Telemetry & Vehicle Inspector**: Live phase-group and permitted-movement readouts, moving/waiting load chart, average wait time, congestion percentage, collision counter, and click-to-inspect vehicle state.

### 2. Five Country-Specific Road Scenarios
Each supported country runs across five distinct road topologies and rule engines (accessible both inside each Country Dashboard and in the main Simulator):

| Scenario | Simulated Infrastructure & Rules |
| --- | --- |
| **Urban Intersection** | Unmarked *priorité à droite* (Morocco Law 52-05 / France), 4-way all-way STOP FIFO (US / Canada), *Rechts-vor-Links* (Germany), and major/minor Give Way or *Tomare* stop (UK / Australia / Japan). |
| **Roundabout** | Counter-clockwise *carrefour à sens giratoire* with triangular *Cédez-le-passage* yield markings (Morocco Art. 78 Decree 2-10-420 / France / Germany / US / Canada) or clockwise ring yielding to the right (UK / Japan / Australia). |
| **Pedestrian Crossing** | Dedicated midblock corridor with 50 cm NARSA zebra stripes (Morocco), flashing Belisha beacons and zig-zag no-overtaking lines (UK), diamond approach markers (Japan), or continental crosswalks (US / Canada). |
| **Traffic-Light Intersection** | Coordinated two-axis signal cycles with cross-turn oncoming yield, country-specific signal sequences/mountings, turn-on-red rules, and protected pedestrian walk phases. |
| **Highway Entrance & Exit** | Divided two-lane mainline + emergency shoulder (*Bande d'arrêt d'urgence*) with T2/T3 lane markings, acceleration merge lane yielding to mainline cruising traffic, and deceleration exit ramp (mirrored for left-hand traffic countries). |

### 3. Country Explorer, Comparison & Learning Mode
- **Country Dashboards**: Searchable directory of **8 countries** featuring driving side, speed limits, official SVG road signs, roundabout and pedestrian rules, highway regulations, embedded live simulations, and links to official regulatory sources.
- **Side-by-Side Compare**: Direct matrix comparison of driving rules, signal sequences, turn-on-red laws, roundabouts, and speed limits between any two countries.
- **Learn & Quiz**: Topic-based study modules and interactive regulatory quizzes with immediate explanations.

---

## Supported Countries

| Country | Driving Side | Urban Priority | Roundabout | Signal Sequence | Primary Authority |
| --- | --- | --- | --- | --- | --- |
| **Morocco** | Right-hand | *Priorité à droite* (Law 52-05) | Counter-clockwise (*Cédez-le-passage*) | `Green -> Amber -> Red` | NARSA / Code de la route |
| **United States** | Right-hand | 4-Way All-Way STOP (FIFO) | Counter-clockwise | `Green -> Yellow -> Red` (Right-on-Red*) | FHWA MUTCD / State DOTs |
| **United Kingdom** | Left-hand | Major / Minor Give Way | Clockwise | `Red -> Red+Amber -> Green -> Amber` | DfT / The Highway Code |
| **Japan** | Left-hand | Major / Minor *Tomare* (`止まれ`) | Clockwise | `Ao (Cyan) -> Yellow -> Red` (Horizontal) | National Police Agency |
| **Germany** | Right-hand | *Rechts-vor-Links* | Counter-clockwise | `Red -> Red+Amber -> Green -> Amber` | BMVI / StVO |
| **France** | Right-hand | *Priorité à droite* | Counter-clockwise | `Green -> Amber -> Red` | Sécurité Routière / Code de la route |
| **Canada** | Right-hand | 4-Way All-Way STOP (FIFO) | Counter-clockwise | `Green -> Yellow -> Red` (Right-on-Red*) | TAC / Provincial Codes |
| **Australia** | Left-hand | Major / Minor Give Way | Clockwise | `Green -> Yellow -> Red` | NTC Australian Road Rules |

---

## Simulation Invariants & Controls

| Parameter | Value | Purpose |
| --- | --- | --- |
| Logical Canvas Size | `800 x 800 px` | `100 x 100` intersection box with `350 px` incoming approaches |
| Vehicle Dimensions | `30 x 22 px` | Base speed `2.0 px/frame` at `60 FPS` (`0.5x`, `1x`, `2x`, `3x` playback) |
| Safety Distance | `20 px` (`50 px` center spacing) | Enforced between consecutive vehicles per lane |
| Lane Capacity | `floor(350 / (30 + 20)) = 7` | Maximum queued vehicles per incoming lane |
| Route Encoding | Blue = `Left`, White = `Straight`, Yellow = `Right` | Continuous curved turning trajectories and tangent headings |

### Keyboard Shortcuts (Classic Simulator)

| Key | Action |
| --- | --- |
| `ArrowUp` | Spawn vehicle from **South** (heading North) |
| `ArrowDown` | Spawn vehicle from **North** (heading South) |
| `ArrowLeft` | Spawn vehicle from **East** (heading West) |
| `ArrowRight` | Spawn vehicle from **West** (heading East) |
| `R` | Spawn vehicle from a **random** direction |
| `Space` | Pause / Resume simulation |
| `Escape` | Close modal, exit fullscreen, or pause |

---

## Project Architecture

```text
├── src/
│   ├── App.tsx                             # Main app shell, view router, 60 FPS loop
│   ├── canvas/
│   │   ├── renderer.ts                     # Classic intersection, 3-aspect signals, and vehicle renderer
│   │   └── scenarioRenderer.ts             # Multi-topology renderer for all 5 country scenarios
│   ├── components/
│   │   ├── TopBar.tsx                      # Navigation, playback speed, theme, fullscreen, settings
│   │   ├── ControlsBar.tsx                 # Playback and directional vehicle spawning controls
│   │   ├── TrafficLightsPanel.tsx          # Active phase group, permitted movements, and signal states
│   │   ├── AnalyticsPanel.tsx              # Real-time KPIs and active/waiting load chart
│   │   ├── InspectorPanel.tsx              # Interactive unit telemetry inspector
│   │   ├── ScenarioSimulatorSidebar.tsx    # Full-view scenario switcher and rule narration
│   │   ├── CountrySelector.tsx             # Searchable 8-country directory
│   │   ├── CountryDashboard.tsx            # National overview, signs, speed limits, and sources
│   │   ├── CountrySimulationPanel.tsx      # Embedded 5-scenario country simulation panel
│   │   ├── CountryCompare.tsx              # Side-by-side country regulation matrix
│   │   ├── CountryFlagSvg.tsx              # Crisp vector flags
│   │   ├── CountrySignSvg.tsx              # Official regulatory and warning road signs
│   │   ├── LearningMode.tsx                # Study modules and regulatory quiz engine
│   │   └── SettingsModal.tsx               # Auto-flow, path guides, safety buffers, lane labels
│   ├── data/
│   │   └── countries.ts                    # Verified regulatory profiles, signs, and quiz bank
│   └── simulation/
│       ├── config.ts                       # Shared geometric, timing, and capacity constants
│       ├── types.ts                        # Core intersection and signal phase types
│       ├── path.ts                         # RHT/LHT coordinate transforms and turning arcs
│       ├── lights.ts                       # Coordinated phase controller and movement compatibility
│       ├── engine.ts                       # Classic simulation loop, conflict check, and snapshots
│       ├── engine.test.ts                  # Classic controller and opposing-phase unit tests
│       ├── scenarioTypes.ts                # Multi-scenario domain types
│       ├── countryRules.ts                 # Country rulesets for markings, signs, and phases
│       ├── scenarioEngine.ts               # Multi-scenario physics and regulatory behavior engine
│       └── scenarioEngine.test.ts          # Country-specific scenario verification tests
├── road_intersection/                      # Companion native Rust + SDL2 desktop implementation
├── vercel.json                             # Vite SPA deployment configuration for Vercel
└── package.json                            # Scripts and dependencies
```

---

## Getting Started

### Prerequisites
- **Node.js** `20+` and `npm`

### Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Testing & Verification

Run the deterministic unit test suites (21 tests covering lane invariants, opposing compatible phases, protected turns, conflict detection, and country-specific scenarios) and TypeScript typechecking:

```bash
npx tsx --test src/simulation/engine.test.ts src/simulation/scenarioEngine.test.ts
npm run lint
```

---

## Production Build & Deployment

```bash
npm run build
npm run preview
```

### Vercel Deployment
This repository is preconfigured for static SPA deployment on Vercel:
- `vercel.json` configures Vite (`npm run build` -> `dist/`) and SPA rewrites.
- `.vercelignore` excludes `road_intersection/` so Vercel builds only the web application without linking native desktop `SDL2` libraries.

---

## Companion Native Rust + SDL2 Engine

To build and run the standalone desktop simulation in `road_intersection/` locally:

```bash
# Ubuntu / Debian: sudo apt-get install -y libsdl2-dev
# macOS: brew install sdl2
cd road_intersection
cargo run --release
```
