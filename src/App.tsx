import { useCallback, useEffect, useRef, useState } from 'react';
import { renderIntersection } from './canvas/renderer';
import { AnalyticsPanel } from './components/AnalyticsPanel';
import { ControlsBar } from './components/ControlsBar';
import { InspectorPanel } from './components/InspectorPanel';
import { SettingsModal } from './components/SettingsModal';
import { TopBar } from './components/TopBar';
import { TrafficLightsPanel } from './components/TrafficLightsPanel';
import { WIN } from './simulation/config';
import {
  createWorld,
  findVehicleAt,
  getSnapshot,
  spawnRandomVehicle,
  spawnVehicle,
  stepWorld,
} from './simulation/engine';
import type { Direction, SimulationSnapshot } from './simulation/types';

type MobileTab = 'lights' | 'analytics' | 'inspector';

export default function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const worldRef = useRef(createWorld(true));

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

  // Refs synced for 60fps loop without recreating animation frame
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

  const refreshSnapshot = useCallback(() => {
    needsDrawRef.current = true;
    const snap = getSnapshot(worldRef.current, selectedIdRef.current);
    setSnapshot(snap);
    if (selectedIdRef.current !== null && snap.selectedVehicle === null) {
      setSelectedVehicleId(null);
    }
  }, []);

  const handleSpawn = useCallback(
    (dir: Direction) => {
      const created = spawnVehicle(worldRef.current, dir, performance.now());
      if (created) {
        refreshSnapshot();
      }
    },
    [refreshSnapshot]
  );

  const handleSpawnRandom = useCallback(() => {
    const created = spawnRandomVehicle(worldRef.current, performance.now());
    if (created) {
      refreshSnapshot();
    }
  }, [refreshSnapshot]);

  const handleToggleRun = useCallback(() => {
    setHasStarted(true);
    setRunning((prev) => !prev);
  }, []);

  const handleReset = useCallback(() => {
    worldRef.current = createWorld(false);
    setSelectedVehicleId(null);
    selectedIdRef.current = null;
    setRunning(false);
    setHasStarted(false);
    refreshSnapshot();
  }, [refreshSnapshot]);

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
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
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
    const STEP_MS = 1000 / 60;

    const frame = (now: number) => {
      const rawDt = Math.min(now - lastTime, 50);
      lastTime = now;

      if (runningRef.current) {
        accumulator += rawDt * speedRef.current;

        while (accumulator >= STEP_MS) {
          stepWorld(worldRef.current);
          accumulator -= STEP_MS;
          needsDrawRef.current = true;
        }

        if (autoFlowRef.current && now - lastAutoSpawn >= autoFlowIntervalRef.current) {
          spawnRandomVehicle(worldRef.current, now);
          lastAutoSpawn = now;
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
          renderIntersection(ctx, worldRef.current, {
            theme: themeRef.current,
            selectedVehicleId: selectedIdRef.current,
            showPaths: optionsRef.current.showPaths,
            showSafetyBuffers: optionsRef.current.showSafetyBuffers,
            showLaneLabels: optionsRef.current.showLaneLabels,
          });
        }
      }

      if (runningRef.current && now - lastUiSync >= 100) {
        lastUiSync = now;
        const snap = getSnapshot(worldRef.current, selectedIdRef.current);
        setSnapshot(snap);
        if (selectedIdRef.current !== null && snap.selectedVehicle === null) {
          setSelectedVehicleId(null);
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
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
      className="min-h-screen lg:h-screen flex flex-col bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-slate-100 overflow-x-hidden"
    >
      <TopBar
        running={running}
        speedMultiplier={speedMultiplier}
        onSpeedChange={setSpeedMultiplier}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="flex-1 min-h-0 flex flex-col lg:flex-row">
        <section className="flex-1 min-w-0 min-h-0 flex flex-col">
          <div className="flex-1 min-h-0 p-3 sm:p-4 lg:p-5 flex items-center justify-center bg-slate-100 dark:bg-[#050811]">
            <div className="w-full max-w-[min(100%,calc(100vh-13.5rem))] aspect-square rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800/90 shadow-lg bg-[#070B14]">
              <canvas
                ref={canvasRef}
                data-testid="intersection-canvas"
                onClick={handleCanvasClick}
                aria-label="Interactive road intersection simulation canvas"
                className="w-full h-full block cursor-pointer"
              />
            </div>
          </div>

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
        </section>

        <aside className="w-full lg:w-[390px] xl:w-[420px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0B1120] flex flex-col lg:overflow-y-auto">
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
        </aside>
      </main>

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
