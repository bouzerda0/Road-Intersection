import { useCallback, useEffect, useRef, useState } from 'react';
import { renderIntersection } from './canvas/renderer';
import { renderScenarioWorld } from './canvas/scenarioRenderer';
import { AnalyticsPanel } from './components/AnalyticsPanel';
import { ControlsBar } from './components/ControlsBar';
import { CountryCompare } from './components/CountryCompare';
import { CountryDashboard } from './components/CountryDashboard';
import { CountryFlagSvg } from './components/CountryFlagSvg';
import { CountrySelector } from './components/CountrySelector';
import { InspectorPanel } from './components/InspectorPanel';
import { LearningMode } from './components/LearningMode';
import { ScenarioSimulatorSidebar } from './components/ScenarioSimulatorSidebar';
import { SettingsModal } from './components/SettingsModal';
import { TopBar, type AppView } from './components/TopBar';
import { TrafficLightsPanel } from './components/TrafficLightsPanel';
import { COUNTRIES, getCountryById } from './data/countries';
import { WIN } from './simulation/config';
import {
  createWorld,
  findVehicleAt,
  getSnapshot,
  spawnRandomVehicle,
  spawnVehicle,
  stepWorld,
} from './simulation/engine';
import {
  createScenarioWorld,
  getScenarioSnapshot,
  spawnScenarioPedestrian,
  spawnScenarioVehicle,
  stepScenarioWorld,
} from './simulation/scenarioEngine';
import {
  ROAD_SCENARIOS,
  type RoadScenarioId,
  type ScenarioSnapshot,
  type ScenarioWorldState,
} from './simulation/scenarioTypes';
import type { Direction, SimulationSnapshot, TrafficDensity } from './simulation/types';

type MobileTab = 'lights' | 'analytics' | 'inspector';
type SimulatorMode = 'classic' | RoadScenarioId;

function scenarioDensityMs(density: TrafficDensity): number {
  if (density === 'low') return 1850;
  if (density === 'high') return 650;
  return 1100;
}

export default function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [activeView, setActiveView] = useState<AppView>('simulator');
  const [selectedCountryId, setSelectedCountryId] = useState<string>('us');
  const [simMode, setSimMode] = useState<SimulatorMode>('classic');
  const [scenarioDensity, setScenarioDensity] = useState<TrafficDensity>('medium');
  const [openedDashboardId, setOpenedDashboardId] = useState<string | null>(null);
  const [compareLeftId, setCompareLeftId] = useState<string>('us');
  const [compareRightId, setCompareRightId] = useState<string>('uk');

  const activeCountry = getCountryById(selectedCountryId);
  const worldRef = useRef(
    createWorld(true, {
      country: activeCountry,
      enablePedestrians: true,
    })
  );
  const scenarioWorldRef = useRef<ScenarioWorldState>(
    createScenarioWorld(activeCountry.id, 'urban-intersection', true)
  );

  const [running, setRunning] = useState(true);
  const [hasStarted, setHasStarted] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [autoFlow, setAutoFlow] = useState(false);
  const [autoFlowIntervalMs, setAutoFlowIntervalMs] = useState(1200);
  const [showPaths, setShowPaths] = useState(false);
  const [showSafetyBuffers, setShowSafetyBuffers] = useState(false);
  const [showLaneLabels, setShowLaneLabels] = useState(true);

  const [selectedVehicleId, setSelectedVehicleId] = useState<number | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>('lights');
  const [snapshot, setSnapshot] = useState<SimulationSnapshot>(() =>
    getSnapshot(worldRef.current, null)
  );
  const [scenarioSnapshot, setScenarioSnapshot] = useState<ScenarioSnapshot>(() =>
    getScenarioSnapshot(scenarioWorldRef.current)
  );

  // Refs synced for 60fps loop without recreating animation frame
  const activeViewRef = useRef(activeView);
  const simModeRef = useRef(simMode);
  const scenarioDensityRef = useRef(scenarioDensity);
  const runningRef = useRef(running);
  const speedRef = useRef(speedMultiplier);
  const autoFlowRef = useRef(autoFlow);
  const autoFlowIntervalRef = useRef(autoFlowIntervalMs);
  const themeRef = useRef(theme);
  const selectedIdRef = useRef(selectedVehicleId);
  const optionsRef = useRef({ showPaths, showSafetyBuffers, showLaneLabels });
  const settingsOpenRef = useRef(settingsOpen);
  const needsDrawRef = useRef(true);

  useEffect(() => {
    activeViewRef.current = activeView;
    if (activeView === 'simulator') {
      needsDrawRef.current = true;
    }
  }, [activeView]);
  useEffect(() => {
    simModeRef.current = simMode;
    needsDrawRef.current = true;
  }, [simMode]);
  useEffect(() => {
    scenarioDensityRef.current = scenarioDensity;
  }, [scenarioDensity]);
  useEffect(() => {
    runningRef.current = running;
    needsDrawRef.current = true;
  }, [running]);
  useEffect(() => {
    speedRef.current = speedMultiplier;
  }, [speedMultiplier]);
  useEffect(() => {
    autoFlowRef.current = autoFlow;
  }, [autoFlow]);
  useEffect(() => {
    autoFlowIntervalRef.current = autoFlowIntervalMs;
  }, [autoFlowIntervalMs]);
  useEffect(() => {
    themeRef.current = theme;
    needsDrawRef.current = true;
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);
  useEffect(() => {
    selectedIdRef.current = selectedVehicleId;
    needsDrawRef.current = true;
  }, [selectedVehicleId]);
  useEffect(() => {
    optionsRef.current = { showPaths, showSafetyBuffers, showLaneLabels };
    needsDrawRef.current = true;
  }, [showPaths, showSafetyBuffers, showLaneLabels]);
  useEffect(() => {
    settingsOpenRef.current = settingsOpen;
  }, [settingsOpen]);

  useEffect(() => {
    const targetCountry = getCountryById(selectedCountryId);
    if (worldRef.current.config.countryId !== targetCountry.id) {
      worldRef.current = createWorld(true, {
        country: targetCountry,
        enablePedestrians: true,
      });
      setSelectedVehicleId(null);
      selectedIdRef.current = null;
      needsDrawRef.current = true;
      setSnapshot(getSnapshot(worldRef.current, null));
    }
    if (scenarioWorldRef.current.ruleset.countryId !== targetCountry.id) {
      const scenarioToUse = simModeRef.current === 'classic' ? 'urban-intersection' : simModeRef.current;
      scenarioWorldRef.current = createScenarioWorld(targetCountry.id, scenarioToUse, true);
      needsDrawRef.current = true;
      setScenarioSnapshot(getScenarioSnapshot(scenarioWorldRef.current));
    }
  }, [selectedCountryId]);

  const refreshSnapshot = useCallback(() => {
    needsDrawRef.current = true;
    const snap = getSnapshot(worldRef.current, selectedIdRef.current);
    setSnapshot(snap);
    if (selectedIdRef.current !== null && snap.selectedVehicle === null) {
      setSelectedVehicleId(null);
    }
    setScenarioSnapshot(getScenarioSnapshot(scenarioWorldRef.current));
  }, []);

  const handleApplyCountryRuleset = useCallback(
    (countryId: string, nextMode?: SimulatorMode) => {
      const nextCountry = getCountryById(countryId);
      const resolvedMode = nextMode ?? simModeRef.current;
      setSelectedCountryId(nextCountry.id);
      if (nextMode) {
        setSimMode(nextMode);
        simModeRef.current = nextMode;
      }
      worldRef.current = createWorld(true, {
        country: nextCountry,
        enablePedestrians: true,
      });
      const scenarioId = resolvedMode === 'classic' ? 'urban-intersection' : resolvedMode;
      scenarioWorldRef.current = createScenarioWorld(nextCountry.id, scenarioId, true);
      setSelectedVehicleId(null);
      selectedIdRef.current = null;
      refreshSnapshot();
    },
    [refreshSnapshot]
  );

  const handleSelectSimulatorMode = useCallback(
    (nextMode: SimulatorMode) => {
      setSimMode(nextMode);
      simModeRef.current = nextMode;
      if (nextMode !== 'classic') {
        scenarioWorldRef.current = createScenarioWorld(
          getCountryById(selectedCountryId).id,
          nextMode,
          true
        );
      }
      setHasStarted(true);
      refreshSnapshot();
    },
    [refreshSnapshot, selectedCountryId]
  );

  const handleSpawn = useCallback(
    (dir: Direction) => {
      if (simModeRef.current !== 'classic') return;
      const created = spawnVehicle(worldRef.current, dir, performance.now());
      if (created) {
        refreshSnapshot();
      }
    },
    [refreshSnapshot]
  );

  const handleSpawnRandom = useCallback(() => {
    if (simModeRef.current !== 'classic') {
      const created = spawnScenarioVehicle(scenarioWorldRef.current, performance.now(), {
        bypassCooldown: true,
      });
      if (created) {
        refreshSnapshot();
      }
      return;
    }
    const created = spawnRandomVehicle(worldRef.current, performance.now());
    if (created) {
      refreshSnapshot();
    }
  }, [refreshSnapshot]);

  const handleSpawnScenarioPedestrian = useCallback(() => {
    const sc = scenarioWorldRef.current.scenario;
    const axis = sc === 'pedestrian-crossing' ? 'midblock' : Math.random() < 0.5 ? 'ns' : 'ew';
    const side = Math.random() < 0.5 ? 1 : -1;
    spawnScenarioPedestrian(scenarioWorldRef.current, axis, side);
    refreshSnapshot();
  }, [refreshSnapshot]);

  const handleToggleRun = useCallback(() => {
    setHasStarted(true);
    setRunning((prev) => !prev);
  }, []);

  const handleReset = useCallback(() => {
    const activeCountryObj = getCountryById(selectedCountryId);
    if (simModeRef.current !== 'classic') {
      scenarioWorldRef.current = createScenarioWorld(
        activeCountryObj.id,
        simModeRef.current,
        true
      );
      refreshSnapshot();
      return;
    }
    worldRef.current = createWorld(false, {
      country: activeCountryObj,
      enablePedestrians: true,
    });
    setSelectedVehicleId(null);
    selectedIdRef.current = null;
    setRunning(false);
    setHasStarted(false);
    refreshSnapshot();
  }, [refreshSnapshot, selectedCountryId]);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeViewRef.current !== 'simulator') return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.code === 'ArrowUp') {
        e.preventDefault();
        handleSpawn('South');
      } else if (e.code === 'ArrowDown') {
        e.preventDefault();
        handleSpawn('North');
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        handleSpawn('East');
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleSpawn('West');
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        handleSpawnRandom();
      } else if (e.code === 'Space') {
        e.preventDefault();
        if (target && target.tagName === 'BUTTON') {
          target.blur();
        }
        handleToggleRun();
      } else if (e.code === 'Escape') {
        if (settingsOpenRef.current) {
          setSettingsOpen(false);
        } else if (document.fullscreenElement) {
          document.exitFullscreen?.().catch(() => {});
        } else {
          setRunning(false);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSpawn, handleSpawnRandom, handleToggleRun]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let accumulator = 0;
    let lastUiSync = 0;
    let lastAutoSpawn = 0;
    let lastScenarioPedSpawn = 0;
    const STEP_MS = 1000 / 60;

    const frame = (now: number) => {
      const rawDt = Math.min(now - lastTime, 50);
      lastTime = now;

      if (activeViewRef.current === 'simulator') {
        const mode = simModeRef.current;

        if (runningRef.current) {
          accumulator += rawDt * speedRef.current;

          while (accumulator >= STEP_MS) {
            if (mode === 'classic') {
              stepWorld(worldRef.current);
            } else {
              stepScenarioWorld(scenarioWorldRef.current);
            }
            accumulator -= STEP_MS;
            needsDrawRef.current = true;
          }

          if (mode === 'classic') {
            if (autoFlowRef.current && now - lastAutoSpawn >= autoFlowIntervalRef.current) {
              spawnRandomVehicle(worldRef.current, now);
              lastAutoSpawn = now;
              needsDrawRef.current = true;
            }
          } else {
            const scInterval = scenarioDensityMs(scenarioDensityRef.current);
            if (now - lastAutoSpawn >= scInterval) {
              spawnScenarioVehicle(scenarioWorldRef.current, now);
              lastAutoSpawn = now;
              needsDrawRef.current = true;
            }
            if (
              (mode === 'pedestrian-crossing' || mode === 'traffic-light-intersection') &&
              now - lastScenarioPedSpawn >= 3600 &&
              scenarioWorldRef.current.pedestrians.length < 3
            ) {
              const axis = mode === 'pedestrian-crossing' ? 'midblock' : Math.random() < 0.5 ? 'ns' : 'ew';
              const side = Math.random() < 0.5 ? 1 : -1;
              spawnScenarioPedestrian(scenarioWorldRef.current, axis, side);
              lastScenarioPedSpawn = now;
              needsDrawRef.current = true;
            }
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
            if (mode === 'classic') {
              renderIntersection(ctx, worldRef.current, {
                theme: themeRef.current,
                selectedVehicleId: selectedIdRef.current,
                showPaths: optionsRef.current.showPaths,
                showSafetyBuffers: optionsRef.current.showSafetyBuffers,
                showLaneLabels: optionsRef.current.showLaneLabels,
              });
            } else {
              renderScenarioWorld(ctx, scenarioWorldRef.current, themeRef.current);
            }
          }
        }

        if (runningRef.current && now - lastUiSync >= 100) {
          lastUiSync = now;
          if (mode === 'classic') {
            const snap = getSnapshot(worldRef.current, selectedIdRef.current);
            setSnapshot(snap);
            if (selectedIdRef.current !== null && snap.selectedVehicle === null) {
              setSelectedVehicleId(null);
            }
          } else {
            setScenarioSnapshot(getScenarioSnapshot(scenarioWorldRef.current));
          }
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (simModeRef.current !== 'classic') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const wx = ((e.clientX - rect.left) / rect.width) * WIN;
    const wy = ((e.clientY - rect.top) / rect.height) * WIN;
    const hit = findVehicleAt(worldRef.current, wx, wy);
    const nextId = hit ? hit.id : null;
    setSelectedVehicleId(nextId);
    selectedIdRef.current = nextId;
    refreshSnapshot();
  };

  return (
    <div
      ref={containerRef}
      className={`min-h-screen flex flex-col bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-slate-100 overflow-x-hidden ${
        activeView === 'simulator' ? 'lg:h-screen' : ''
      }`}
    >
      <TopBar
        activeView={activeView}
        onChangeView={(view) => {
          setActiveView(view);
          if (view === 'countries') {
            setOpenedDashboardId(null);
          }
        }}
        running={running}
        speedMultiplier={speedMultiplier}
        onSpeedChange={setSpeedMultiplier}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {activeView === 'simulator' && (
        <main className="flex-1 min-h-0 flex flex-col lg:flex-row">
          <section className="flex-1 min-w-0 min-h-0 flex flex-col">
            {/* Compact Active Country Ruleset & Scenario Strip */}
            <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0B1120] flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-3 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <CountryFlagSvg code={activeCountry.code} className="w-6 h-4" />
                  <label htmlFor="sim-country-ruleset" className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
                    Ruleset:
                  </label>
                  <select
                    id="sim-country-ruleset"
                    value={activeCountry.id}
                    onChange={(e) => handleApplyCountryRuleset(e.target.value)}
                    data-testid="sim-country-select"
                    className="bg-transparent text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none cursor-pointer"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.id} value={c.id} className="bg-white dark:bg-slate-900">
                        {c.name} ({c.drivingSide === 'left' ? 'Left-Hand' : 'Right-Hand'})
                      </option>
                    ))}
                  </select>
                </div>

                <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
                  |
                </span>

                <div className="flex items-center gap-2 min-w-0">
                  <label htmlFor="sim-mode-select" className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
                    Scenario:
                  </label>
                  <select
                    id="sim-mode-select"
                    value={simMode}
                    onChange={(e) => handleSelectSimulatorMode(e.target.value as SimulatorMode)}
                    data-testid="sim-mode-select"
                    className="bg-transparent text-xs font-semibold text-sky-600 dark:text-sky-400 focus:outline-none cursor-pointer"
                  >
                    <option value="classic" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                      Classic Smart Intersection
                    </option>
                    {ROAD_SCENARIOS.map((sc) => (
                      <option key={sc.id} value={sc.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                        {sc.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <span className="hidden xl:inline font-mono text-slate-500 dark:text-slate-400">
                  {simMode === 'classic'
                    ? activeCountry.simulationConfig.activeRuleSummary
                    : scenarioSnapshot.activeRuleTitle}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setOpenedDashboardId(activeCountry.id);
                    setActiveView('countries');
                  }}
                  className="font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
                >
                  Country Guide
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 p-3 sm:p-4 lg:p-5 flex items-center justify-center bg-slate-100 dark:bg-[#050811]">
              <div className="w-full max-w-[min(100%,calc(100vh-16rem))] aspect-square rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800/90 shadow-lg bg-[#070B14]">
                <canvas
                  ref={canvasRef}
                  data-testid="intersection-canvas"
                  onClick={handleCanvasClick}
                  aria-label="Interactive road intersection simulation canvas"
                  className={`w-full h-full block ${simMode === 'classic' ? 'cursor-pointer' : ''}`}
                />
              </div>
            </div>

            {simMode === 'classic' && (
              <ControlsBar
                running={running}
                hasStarted={hasStarted}
                autoFlow={autoFlow}
                speedMultiplier={speedMultiplier}
                onSpeedChange={setSpeedMultiplier}
                onToggleRun={handleToggleRun}
                onReset={handleReset}
                onToggleAutoFlow={() => setAutoFlow((prev) => !prev)}
                onSpawn={handleSpawn}
                onSpawnRandom={handleSpawnRandom}
              />
            )}
          </section>

          <aside className="w-full lg:w-[390px] xl:w-[420px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0B1120] flex flex-col lg:overflow-y-auto">
            {simMode === 'classic' ? (
              <>
                <div className="flex lg:hidden border-b border-slate-200 dark:border-slate-800/80 p-1.5 gap-1 bg-slate-50 dark:bg-slate-900/50">
                  {(
                    [
                      ['lights', 'Signals'],
                      ['analytics', 'Analytics'],
                      ['inspector', 'Inspector'],
                    ] as Array<[MobileTab, string]>
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setMobileTab(key)}
                      className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors ${
                        mobileTab === key
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className={mobileTab === 'lights' ? 'block lg:block' : 'hidden lg:block'}>
                  <TrafficLightsPanel snapshot={snapshot} />
                </div>
                <div className={mobileTab === 'analytics' ? 'block lg:block' : 'hidden lg:block'}>
                  <AnalyticsPanel snapshot={snapshot} />
                </div>
                <div className={mobileTab === 'inspector' ? 'block lg:block' : 'hidden lg:block'}>
                  <InspectorPanel
                    snapshot={snapshot}
                    onSelectVehicle={(id) => {
                      setSelectedVehicleId(id);
                      selectedIdRef.current = id;
                      refreshSnapshot();
                    }}
                  />
                </div>
              </>
            ) : (
              <ScenarioSimulatorSidebar
                country={activeCountry}
                scenario={simMode}
                snapshot={scenarioSnapshot}
                running={running}
                density={scenarioDensity}
                onSelectScenario={(next) => handleSelectSimulatorMode(next)}
                onReturnToClassic={() => handleSelectSimulatorMode('classic')}
                onToggleRun={handleToggleRun}
                onReset={handleReset}
                onSpawnVehicle={handleSpawnRandom}
                onSpawnPedestrian={handleSpawnScenarioPedestrian}
                onChangeDensity={setScenarioDensity}
              />
            )}
          </aside>
        </main>
      )}

      {activeView === 'countries' && (
        <main className="flex-1">
          {openedDashboardId ? (
            <CountryDashboard
              country={getCountryById(openedDashboardId)}
              theme={theme}
              onBack={() => setOpenedDashboardId(null)}
              onOpenCompare={(id) => {
                setCompareLeftId(id);
                setCompareRightId(id === 'uk' ? 'us' : 'uk');
                setActiveView('compare');
              }}
              onOpenLearn={(id) => {
                setSelectedCountryId(id);
                setActiveView('learn');
              }}
              onLaunchFullSimulator={(id, scenario) => {
                handleApplyCountryRuleset(id, scenario ?? 'urban-intersection');
                setRunning(true);
                setHasStarted(true);
                setActiveView('simulator');
              }}
            />
          ) : (
            <CountrySelector
              selectedCountryId={selectedCountryId}
              onSelectCountry={(country) => {
                setSelectedCountryId(country.id);
                setOpenedDashboardId(country.id);
              }}
            />
          )}
        </main>
      )}

      {activeView === 'compare' && (
        <main className="flex-1">
          <CountryCompare
            leftId={compareLeftId}
            rightId={compareRightId}
            onChangeLeft={setCompareLeftId}
            onChangeRight={setCompareRightId}
            onOpenDashboard={(country) => {
              setSelectedCountryId(country.id);
              setOpenedDashboardId(country.id);
              setActiveView('countries');
            }}
          />
        </main>
      )}

      {activeView === 'learn' && (
        <main className="flex-1">
          <LearningMode
            countryId={selectedCountryId}
            onSelectCountry={(id) => setSelectedCountryId(id)}
            onOpenDashboard={(id) => {
              setSelectedCountryId(id);
              setOpenedDashboardId(id);
              setActiveView('countries');
            }}
          />
        </main>
      )}

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        autoFlow={autoFlow}
        onToggleAutoFlow={() => setAutoFlow((prev) => !prev)}
        autoFlowIntervalMs={autoFlowIntervalMs}
        onChangeAutoFlowInterval={setAutoFlowIntervalMs}
        showPaths={showPaths}
        onToggleShowPaths={() => setShowPaths((prev) => !prev)}
        showSafetyBuffers={showSafetyBuffers}
        onToggleShowSafetyBuffers={() => setShowSafetyBuffers((prev) => !prev)}
        showLaneLabels={showLaneLabels}
        onToggleShowLaneLabels={() => setShowLaneLabels((prev) => !prev)}
      />
    </div>
  );
}
