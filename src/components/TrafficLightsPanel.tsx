import { DIRECTIONS, type SignalColor, type SimulationSnapshot } from '../simulation/types';

interface TrafficLightsPanelProps {
  snapshot: SimulationSnapshot;
}

function signalText(color: SignalColor): string {
  switch (color) {
    case 'green':
      return 'GREEN';
    case 'yellow':
      return 'YELLOW';
    case 'red-amber':
      return 'RED+AMB';
    case 'red':
      return 'RED';
  }
}

export function TrafficLightsPanel({ snapshot }: TrafficLightsPanelProps) {
  const { lights, queues, laneCapacity } = snapshot;

  return (
    <section className="py-4 px-5 border-b border-slate-200 dark:border-slate-800/80">
      <div className="flex items-baseline justify-between gap-4 mb-2">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Traffic Light Intelligence
        </h2>
        <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
          {lights.phaseLabel} · {lights.remainingSeconds.toFixed(1)}s
        </span>
      </div>

      <div className="mb-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-3 py-2 space-y-0.5">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
            Active Group
          </span>
          <span className="font-mono font-semibold text-sky-600 dark:text-sky-400">
            {lights.phaseGroup}
          </span>
        </div>
        <div
          className="text-xs text-slate-700 dark:text-slate-200 font-medium"
          data-testid="permitted-movements"
        >
          {lights.permittedMovementsLabel}
        </div>
      </div>

      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 mb-3.5">
        {lights.reason}
      </p>

      <div className="space-y-2.5">
        {DIRECTIONS.map((dir) => {
          const sig = lights.signals[dir];
          const isDirGreen = sig === 'green';
          const isDirYellow = sig === 'yellow' || sig === 'red-amber';
          const count = queues[dir];
          const pct = Math.min(100, Math.round((count / laneCapacity) * 100));

          return (
            <div key={dir} className="grid grid-cols-[58px_1fr_48px_60px] items-center gap-3 text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-200">{dir}</span>

              <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-150 ${
                    isDirGreen
                      ? 'bg-emerald-500'
                      : isDirYellow
                        ? 'bg-amber-500'
                        : count >= 4
                          ? 'bg-amber-500'
                          : 'bg-sky-500'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <span className="font-mono tabular-nums text-right text-slate-600 dark:text-slate-400">
                {count}/{laneCapacity}
              </span>

              <span
                data-testid={`signal-status-${dir.toLowerCase()}`}
                className={`font-mono text-[11px] font-semibold text-right ${
                  isDirGreen
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : isDirYellow
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {signalText(sig)}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
