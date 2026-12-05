import { Footprints, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import type { CountryTrafficProfile } from '../data/countries';
import {
  ROAD_SCENARIOS,
  type RoadScenarioId,
  type ScenarioSnapshot,
} from '../simulation/scenarioTypes';
import type { TrafficDensity } from '../simulation/types';

interface ScenarioSimulatorSidebarProps {
  country: CountryTrafficProfile;
  scenario: RoadScenarioId;
  snapshot: ScenarioSnapshot;
  running: boolean;
  density: TrafficDensity;
  onSelectScenario: (scenario: RoadScenarioId) => void;
  onReturnToClassic: () => void;
  onToggleRun: () => void;
  onReset: () => void;
  onSpawnVehicle: () => void;
  onSpawnPedestrian: () => void;
  onChangeDensity: (density: TrafficDensity) => void;
}

const DENSITIES: Array<{ id: TrafficDensity; label: string }> = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
];

export function ScenarioSimulatorSidebar({
  country,
  scenario,
  snapshot,
  running,
  density,
  onSelectScenario,
  onReturnToClassic,
  onToggleRun,
  onReset,
  onSpawnVehicle,
  onSpawnPedestrian,
  onChangeDensity,
}: ScenarioSimulatorSidebarProps) {
  const supportsPedestrians =
    scenario === 'pedestrian-crossing' || scenario === 'traffic-light-intersection';

  return (
    <div className="flex flex-col divide-y divide-slate-200 dark:divide-slate-800/80">
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Road Scenario ({country.name})
          </h2>
          <button
            type="button"
            onClick={onReturnToClassic}
            className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
          >
            Classic Controller
          </button>
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          {ROAD_SCENARIOS.map((item) => (
            <button
              key={item.id}
              type="button"
              data-testid={`full-sim-scenario-${item.id}`}
              onClick={() => onSelectScenario(item.id)}
              className={`px-3 py-2 text-xs rounded-lg border text-left transition-colors flex items-center justify-between ${
                scenario === item.id
                  ? 'border-sky-500 bg-sky-500/10 text-sky-700 dark:text-sky-300 font-semibold'
                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900'
              }`}
            >
              <span>{item.label}</span>
              <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                {item.shortLabel}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Simulation Controls
        </h3>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleRun}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{running ? 'Pause' : 'Start'}</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={onSpawnVehicle}
            className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-500/60 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 text-sky-500" />
            <span>Spawn Car</span>
          </button>

          {supportsPedestrians && (
            <button
              type="button"
              onClick={onSpawnPedestrian}
              className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-500/60 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <Footprints className="w-3.5 h-3.5 text-amber-500" />
              <span>Add Pedestrian</span>
            </button>
          )}
        </div>

        <div>
          <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
            Traffic Density
          </span>
          <div
            className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            role="group"
            aria-label="Scenario traffic density"
          >
            {DENSITIES.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onChangeDensity(d.id)}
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
      </div>

      <div className="p-4 space-y-2.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
          {snapshot.activeRuleTitle}
        </div>
        <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
          {snapshot.activeRuleDetail}
        </p>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-2.5 space-y-1">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Live Narration
          </div>
          <p
            className="text-xs text-slate-900 dark:text-slate-100 leading-relaxed"
            data-testid="full-sim-scenario-narration"
          >
            {snapshot.narration}
          </p>
        </div>
      </div>

      <div className="p-4 grid grid-cols-2 gap-3">
        <div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Active Phase</div>
          <div className="text-xs font-semibold font-mono text-slate-900 dark:text-slate-100 mt-0.5 truncate">
            {snapshot.phaseLabel}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Traffic Flow</div>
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
  );
}
