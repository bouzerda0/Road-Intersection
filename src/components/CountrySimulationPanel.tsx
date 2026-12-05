import { useCallback, useEffect, useRef, useState } from 'react';
import { Footprints, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import { renderScenarioWorld } from '../canvas/scenarioRenderer';
import type { CountryTrafficProfile } from '../data/countries';
import { WIN } from '../simulation/config';
import {
  createScenarioWorld,
  getScenarioSnapshot,
  spawnScenarioPedestrian,
  spawnScenarioVehicle,
  stepScenarioWorld,
} from '../simulation/scenarioEngine';
import {
  ROAD_SCENARIOS,
  type RoadScenarioId,
  type ScenarioSnapshot,
  type ScenarioWorldState,
} from '../simulation/scenarioTypes';
import type { TrafficDensity } from '../simulation/types';

interface CountrySimulationPanelProps {
  country: CountryTrafficProfile;
  theme: 'dark' | 'light';
  initialScenario?: RoadScenarioId;
  onScenarioChange?: (scenario: RoadScenarioId) => void;
}

const DENSITIES: Array<{ id: TrafficDensity; label: string; intervalMs: number }> = [
  { id: 'low', label: 'Low', intervalMs: 1850 },
  { id: 'medium', label: 'Medium', intervalMs: 1100 },
  { id: 'high', label: 'High', intervalMs: 650 },
];

function densityInterval(density: TrafficDensity): number {
  return DENSITIES.find((d) => d.id === density)?.intervalMs ?? 1100;
}

export function CountrySimulationPanel({
  country,
  theme,
  initialScenario = 'urban-intersection',
  onScenarioChange,
}: CountrySimulationPanelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scenario, setScenario] = useState<RoadScenarioId>(initialScenario);
  const [density, setDensity] = useState<TrafficDensity>('medium');
  const [running, setRunning] = useState(true);

  const worldRef = useRef<ScenarioWorldState>(
    createScenarioWorld(country.id, initialScenario, true)
  );
  const [snapshot, setSnapshot] = useState<ScenarioSnapshot>(() =>
    getScenarioSnapshot(worldRef.current)
  );

  const runningRef = useRef(running);
  const densityRef = useRef(density);
  const themeRef = useRef(theme);
  const needsDrawRef = useRef(true);

  useEffect(() => {
    runningRef.current = running;
    needsDrawRef.current = true;
  }, [running]);

  useEffect(() => {
    densityRef.current = density;
  }, [density]);

  useEffect(() => {
    themeRef.current = theme;
    needsDrawRef.current = true;
  }, [theme]);

  const rebuildWorld = useCallback(
    (nextCountryId: string, nextScenario: RoadScenarioId) => {
      worldRef.current = createScenarioWorld(nextCountryId, nextScenario, true);
      needsDrawRef.current = true;
      setSnapshot(getScenarioSnapshot(worldRef.current));
    },
    []
  );

  useEffect(() => {
    rebuildWorld(country.id, scenario);
  }, [country.id, scenario, rebuildWorld]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let accumulator = 0;
    let lastUiSync = 0;
    let lastAutoSpawn = 0;
    let lastPedSpawn = 0;
    const STEP_MS = 1000 / 60;

    const frame = (now: number) => {
      const rawDt = Math.min(now - lastTime, 50);
      lastTime = now;

      if (runningRef.current) {
        accumulator += rawDt;
        while (accumulator >= STEP_MS) {
          stepScenarioWorld(worldRef.current);
          accumulator -= STEP_MS;
          needsDrawRef.current = true;
        }

        const interval = densityInterval(densityRef.current);
        if (now - lastAutoSpawn >= interval) {
          spawnScenarioVehicle(worldRef.current, now);
          lastAutoSpawn = now;
          needsDrawRef.current = true;
        }

        const activeScenario = worldRef.current.scenario;
        if (
          (activeScenario === 'pedestrian-crossing' ||
            activeScenario === 'traffic-light-intersection') &&
          now - lastPedSpawn >= 3600 &&
          worldRef.current.pedestrians.length < 3
        ) {
          const axis = activeScenario === 'pedestrian-crossing' ? 'midblock' : Math.random() < 0.5 ? 'ns' : 'ew';
          const side = Math.random() < 0.5 ? 1 : -1;
          spawnScenarioPedestrian(worldRef.current, axis, side);
          lastPedSpawn = now;
          needsDrawRef.current = true;
        }
      }

      const canvas = canvasRef.current;
      if (canvas && needsDrawRef.current) {
        needsDrawRef.current = false;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const targetSize = WIN * dpr;
        if (canvas.width !== targetSize || canvas.height !== targetSize) {
          canvas.width = targetSize;
          canvas.height = targetSize;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          renderScenarioWorld(ctx, worldRef.current, themeRef.current);
        }
      }

      if (runningRef.current && now - lastUiSync >= 120) {
        lastUiSync = now;
        setSnapshot(getScenarioSnapshot(worldRef.current));
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleSelectScenario = (nextScenario: RoadScenarioId) => {
    setScenario(nextScenario);
    onScenarioChange?.(nextScenario);
  };

  const handleReset = () => {
    rebuildWorld(country.id, scenario);
  };

  const handleSpawnVehicle = () => {
    const created = spawnScenarioVehicle(worldRef.current, performance.now(), {
      bypassCooldown: true,
    });
    if (created) {
      needsDrawRef.current = true;
      setSnapshot(getScenarioSnapshot(worldRef.current));
    }
  };

  const handleSpawnPedestrian = () => {
    const axis =
      scenario === 'pedestrian-crossing'
        ? 'midblock'
        : Math.random() < 0.5
        ? 'ns'
        : 'ew';
    const side = Math.random() < 0.5 ? 1 : -1;
    spawnScenarioPedestrian(worldRef.current, axis, side);
    needsDrawRef.current = true;
    setSnapshot(getScenarioSnapshot(worldRef.current));
  };

  const supportsPedestrians =
    scenario === 'pedestrian-crossing' || scenario === 'traffic-light-intersection';

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] overflow-hidden">
      <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Country-Specific Road Scenarios · {country.name}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {country.drivingSide === 'left' ? 'Left-Hand Traffic' : 'Right-Hand Traffic'} ·{' '}
            {country.primaryAuthority} · {snapshot.activeRuleTitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((prev) => !prev)}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{running ? 'Pause' : 'Start'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleSpawnVehicle}
            className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-500/60 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 text-sky-500" />
            <span>Spawn Car</span>
          </button>

          {supportsPedestrians && (
            <button
              type="button"
              onClick={handleSpawnPedestrian}
              className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-500/60 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <Footprints className="w-3.5 h-3.5 text-amber-500" />
              <span>Add Pedestrian</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-4 bg-slate-100 dark:bg-[#050811] flex items-center justify-center">
          <div className="w-full max-w-[480px] aspect-square rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm bg-[#070B14]">
            <canvas
              ref={canvasRef}
              data-testid="country-sim-canvas"
              aria-label={`Interactive ${country.name} ${snapshot.activeRuleTitle} simulation`}
              className="w-full h-full block"
            />
          </div>
        </div>

        <div className="lg:col-span-5 p-4 sm:p-5 flex flex-col justify-between gap-4 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800/80">
          <div className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Road Scenario (5 Environments)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {ROAD_SCENARIOS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`scenario-btn-${item.id}`}
                    onClick={() => handleSelectScenario(item.id)}
                    className={`px-2.5 py-2 text-xs font-medium rounded-lg border text-left transition-colors ${
                      scenario === item.id
                        ? 'border-sky-500 bg-sky-500/10 text-sky-700 dark:text-sky-300 font-semibold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900'
                    } ${item.id === 'highway-merge-exit' ? 'sm:col-span-2' : ''}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Traffic Density
              </label>
              <div
                className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                role="group"
                aria-label="Traffic density"
              >
                {DENSITIES.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDensity(d.id)}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                      density === d.id
                        ? 'bg-sky-600 text-white font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                Verified National Rule · {snapshot.activeRuleTitle}
              </div>
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                {snapshot.activeRuleDetail}
              </p>
              <div className="pt-1.5 border-t border-slate-200/80 dark:border-slate-800">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-0.5">
                  Live Rule Narration
                </div>
                <p
                  className="text-xs leading-relaxed text-slate-800 dark:text-slate-100 font-medium"
                  data-testid="country-sim-narration"
                >
                  {snapshot.narration}
                </p>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                Educational scale: vehicle speeds and phase durations are scaled for real-time 2D inspection.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800/80">
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Active Phase</div>
              <div
                className="text-xs font-semibold font-mono text-slate-900 dark:text-slate-100 mt-0.5 truncate"
                data-testid="country-sim-phase"
              >
                {snapshot.phaseLabel}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Vehicles / Cleared</div>
              <div className="text-xs font-semibold font-mono text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums">
                {snapshot.activeVehicles} active · {snapshot.completedCount} done
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Pedestrians Crossed</div>
              <div className="text-xs font-semibold font-mono text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums">
                {snapshot.pedestriansCrossed}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Safety Collisions</div>
              <div className="text-xs font-semibold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5 tabular-nums">
                {snapshot.collisionCount}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
