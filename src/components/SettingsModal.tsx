import { X } from 'lucide-react';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  autoFlow: boolean;
  onToggleAutoFlow: () => void;
  autoFlowIntervalMs: number;
  onChangeAutoFlowInterval: (ms: number) => void;
  showPaths: boolean;
  onToggleShowPaths: () => void;
  showSafetyBuffers: boolean;
  onToggleShowSafetyBuffers: () => void;
  showLaneLabels: boolean;
  onToggleShowLaneLabels: () => void;
}

export function SettingsModal({
  open,
  onClose,
  autoFlow,
  onToggleAutoFlow,
  autoFlowIntervalMs,
  onChangeAutoFlowInterval,
  showPaths,
  onToggleShowPaths,
  showSafetyBuffers,
  onToggleShowSafetyBuffers,
  showLaneLabels,
  onToggleShowLaneLabels,
}: SettingsModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 shadow-xl">
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200 dark:border-slate-800">
          <h2 id="settings-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Simulation Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="py-4 space-y-4 text-sm">
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <span className="text-slate-700 dark:text-slate-200">Automatic Traffic Spawning</span>
            <input
              type="checkbox"
              checked={autoFlow}
              onChange={onToggleAutoFlow}
              className="h-4 w-4 accent-sky-600"
            />
          </label>

          <div>
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 mb-1.5">
              <span>Auto-Spawn Interval</span>
              <span className="font-mono tabular-nums">{autoFlowIntervalMs} ms</span>
            </div>
            <input
              type="range"
              min={600}
              max={2400}
              step={100}
              value={autoFlowIntervalMs}
              onChange={(e) => onChangeAutoFlowInterval(Number(e.target.value))}
              className="w-full accent-sky-600"
            />
          </div>

          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <span className="text-slate-700 dark:text-slate-200">Show Active Route Curves</span>
            <input
              type="checkbox"
              checked={showPaths}
              onChange={onToggleShowPaths}
              className="h-4 w-4 accent-sky-600"
            />
          </label>

          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <span className="text-slate-700 dark:text-slate-200">Show 20px Safety Buffers</span>
            <input
              type="checkbox"
              checked={showSafetyBuffers}
              onChange={onToggleShowSafetyBuffers}
              className="h-4 w-4 accent-sky-600"
            />
          </label>

          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <span className="text-slate-700 dark:text-slate-200">Show Cardinal Lane Labels</span>
            <input
              type="checkbox"
              checked={showLaneLabels}
              onChange={onToggleShowLaneLabels}
              className="h-4 w-4 accent-sky-600"
            />
          </label>
        </div>

        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
