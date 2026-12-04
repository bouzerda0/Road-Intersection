import type { Route, SimulationSnapshot } from '../simulation/types';

interface InspectorPanelProps {
  snapshot: SimulationSnapshot;
  onSelectVehicle: (id: number | null) => void;
}

const ROUTE_COLORS: Record<Route, { swatch: string; label: string }> = {
  Left: { swatch: 'bg-blue-500', label: 'Left Turn' },
  Straight: { swatch: 'bg-slate-100 border border-slate-400', label: 'Straight' },
  Right: { swatch: 'bg-yellow-400', label: 'Right Turn' },
};

export function InspectorPanel({ snapshot, onSelectVehicle }: InspectorPanelProps) {
  const v = snapshot.selectedVehicle;

  return (
    <section className="py-4 px-5 flex-1">
      <div className="flex items-baseline justify-between gap-4 mb-3">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Vehicle Inspector
        </h2>
        {v && (
          <button
            type="button"
            onClick={() => onSelectVehicle(null)}
            className="text-xs text-sky-600 dark:text-sky-400 hover:underline"
          >
            Clear
          </button>
        )}
      </div>

      {v ? (
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs mb-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Vehicle ID</span>
            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              V-{String(v.id).padStart(3, '0')}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Origin</span>
            <span className="font-medium text-slate-900 dark:text-slate-100">{v.direction}</span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Route</span>
            <span className="font-medium text-slate-900 dark:text-slate-100">{v.route}</span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">State</span>
            <span className="font-medium capitalize text-sky-600 dark:text-sky-400">
              {v.status}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Position</span>
            <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {Math.round(v.x)}, {Math.round(v.y)}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Velocity</span>
            <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {v.velocity.toFixed(1)} px/f
            </span>
          </div>
          <div className="col-span-2 flex items-baseline justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Ahead Distance</span>
            <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {v.aheadDistance !== null ? `${v.aheadDistance.toFixed(0)} px` : 'Clear lane ahead'}
            </span>
          </div>
        </div>
      ) : (
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
          Click any vehicle on the intersection canvas or select an active unit below to inspect live telemetry.
        </p>
      )}

      {snapshot.vehicles.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {snapshot.vehicles.slice(0, 8).map((item) => {
            const active = v?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectVehicle(item.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-mono tabular-nums border transition-colors ${
                  active
                    ? 'border-sky-500 bg-sky-500/15 text-sky-600 dark:text-sky-300 font-semibold'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-sky-500/50'
                }`}
              >
                V-{String(item.id).padStart(3, '0')} · {item.direction[0]}
              </button>
            );
          })}
        </div>
      )}

      <div className="pt-3 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
        {(['Left', 'Straight', 'Right'] as Route[]).map((route) => (
          <div key={route} className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-sm inline-block ${ROUTE_COLORS[route].swatch}`} />
            <span>{ROUTE_COLORS[route].label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
