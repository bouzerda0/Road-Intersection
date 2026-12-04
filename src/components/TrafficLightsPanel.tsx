import { DIRECTIONS, type SimulationSnapshot } from '../simulation/types';

interface TrafficLightsPanelProps {
  snapshot: SimulationSnapshot;
}

export function TrafficLightsPanel({ snapshot }: TrafficLightsPanelProps) {
  const { lights, queues, laneCapacity } = snapshot;

  return (
    <section className="py-4 px-5 border-b border-slate-200 dark:border-slate-800/80">
      <div className="flex items-baseline justify-between gap-4 mb-3">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Traffic Light Intelligence
        </h2>
        <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
          {lights.phaseLabel} · {lights.remainingSeconds.toFixed(1)}s
        </span>
      </div>

      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 mb-4">
        {lights.reason}
      </p>

      <div className="space-y-2.5">
        {DIRECTIONS.map((dir) => {
          const isDirGreen = lights.green === dir;
          const count = queues[dir];
          const pct = Math.min(100, Math.round((count / laneCapacity) * 100));

          return (
            <div key={dir} className="grid grid-cols-[58px_1fr_54px_48px] items-center gap-3 text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-200">{dir}</span>

              <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-150 ${
                    isDirGreen ? 'bg-emerald-500' : count >= 4 ? 'bg-amber-500' : 'bg-sky-500'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <span className="font-mono tabular-nums text-right text-slate-600 dark:text-slate-400">
                {count}/{laneCapacity}
              </span>

              <span
                className={`font-mono text-[11px] font-semibold text-right ${
                  isDirGreen
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {isDirGreen ? 'GREEN' : 'RED'}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
