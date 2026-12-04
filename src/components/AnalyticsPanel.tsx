import type { SimulationSnapshot } from '../simulation/types';

interface AnalyticsPanelProps {
  snapshot: SimulationSnapshot;
}

export function AnalyticsPanel({ snapshot }: AnalyticsPanelProps) {
  const stats = [
    { label: 'Total Vehicles', value: String(snapshot.totalVehicles) },
    { label: 'Moving', value: String(snapshot.movingVehicles) },
    { label: 'Waiting', value: String(snapshot.waitingVehicles) },
    { label: 'Avg Wait', value: `${snapshot.avgWaitSeconds.toFixed(1)}s` },
    { label: 'Congestion', value: `${snapshot.congestionPct}%` },
    { label: 'Lane Capacity', value: `${snapshot.laneCapacity}/lane` },
    { label: 'Completed', value: String(snapshot.completedCount) },
    { label: 'Collisions', value: String(snapshot.collisionCount) },
  ];

  const samples = snapshot.history;
  const maxTotal = Math.max(8, ...samples.map((s) => s.total));
  const width = 320;
  const height = 64;

  const buildPolyline = (pick: (s: (typeof samples)[number]) => number) => {
    if (samples.length <= 1) return `0,${height} ${width},${height}`;
    return samples
      .map((s, idx) => {
        const x = (idx / (samples.length - 1)) * width;
        const y = height - (pick(s) / maxTotal) * (height - 8) - 4;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  };

  return (
    <section className="py-4 px-5 border-b border-slate-200 dark:border-slate-800/80">
      <div className="flex items-baseline justify-between gap-4 mb-3">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Real-Time Analytics
        </h2>
        <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
          Tick {snapshot.tickCount}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-x-6 gap-y-2.5 mb-4">
        {stats.map((item) => (
          <div key={item.label} className="flex items-baseline justify-between gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {item.label}
            </span>
            <span
              className={`font-mono text-sm font-semibold tabular-nums ${
                item.label === 'Collisions' && snapshot.collisionCount === 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {item.value}
            </span>
          </div>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
          <span>Active vs Waiting Load</span>
          <span className="font-mono">Sky: Total · Amber: Waiting</span>
        </div>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-16 rounded-md bg-slate-100 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800"
          role="img"
          aria-label="Live active and waiting vehicles chart"
        >
          <polyline
            fill="none"
            stroke="#0EA5E9"
            strokeWidth="2"
            points={buildPolyline((s) => s.total)}
          />
          <polyline
            fill="none"
            stroke="#F59E0B"
            strokeWidth="1.75"
            points={buildPolyline((s) => s.waiting)}
          />
        </svg>
      </div>
    </section>
  );
}
