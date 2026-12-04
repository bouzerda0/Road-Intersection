import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import type { Direction } from '../simulation/types';

interface ControlsBarProps {
  running: boolean;
  hasStarted: boolean;
  autoFlow: boolean;
  speedMultiplier: number;
  onSpeedChange: (speed: number) => void;
  onToggleRun: () => void;
  onReset: () => void;
  onToggleAutoFlow: () => void;
  onSpawn: (dir: Direction) => void;
  onSpawnRandom: () => void;
}

const SPEED_OPTIONS = [0.5, 1, 2, 3];

export function ControlsBar({
  running,
  hasStarted,
  autoFlow,
  speedMultiplier,
  onSpeedChange,
  onToggleRun,
  onReset,
  onToggleAutoFlow,
  onSpawn,
  onSpawnRandom,
}: ControlsBarProps) {
  return (
    <div className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0B1120] px-4 py-3 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleRun}
            className="h-10 px-4 inline-flex items-center gap-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{running ? 'Pause' : hasStarted ? 'Resume' : 'Start'}</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            className="h-10 px-3.5 inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={onToggleAutoFlow}
            aria-pressed={autoFlow}
            className={`h-10 px-3.5 inline-flex items-center gap-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              autoFlow
                ? 'border-sky-500/60 bg-sky-500/10 text-sky-600 dark:text-sky-400'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <span>Auto Flow: {autoFlow ? 'On' : 'Off'}</span>
          </button>

          <div
            className="flex sm:hidden items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            role="group"
            aria-label="Mobile simulation speed"
          >
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => onSpeedChange(opt)}
                className={`px-2 py-1 text-xs font-mono tabular-nums rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
                  speedMultiplier === opt
                    ? 'bg-sky-600 text-white font-semibold'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {opt}x
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSpawn('North')}
            aria-label="Spawn vehicle from North"
            className="h-10 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:border-sky-500/60 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowDown className="w-3.5 h-3.5 text-sky-500" />
            <span>North</span>
          </button>
          <button
            type="button"
            onClick={() => onSpawn('South')}
            aria-label="Spawn vehicle from South"
            className="h-10 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:border-sky-500/60 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowUp className="w-3.5 h-3.5 text-sky-500" />
            <span>South</span>
          </button>
          <button
            type="button"
            onClick={() => onSpawn('East')}
            aria-label="Spawn vehicle from East"
            className="h-10 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:border-sky-500/60 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-sky-500" />
            <span>East</span>
          </button>
          <button
            type="button"
            onClick={() => onSpawn('West')}
            aria-label="Spawn vehicle from West"
            className="h-10 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:border-sky-500/60 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowRight className="w-3.5 h-3.5 text-sky-500" />
            <span>West</span>
          </button>
          <button
            type="button"
            onClick={onSpawnRandom}
            aria-label="Spawn vehicle from random direction"
            className="h-10 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:border-sky-500/60 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <Shuffle className="w-3.5 h-3.5 text-sky-500" />
            <span>Random</span>
          </button>
        </div>
      </div>

      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
        Keys: Up South · Down North · Left East · Right West · R Random · Space Pause · Esc Exit
      </p>
    </div>
  );
}
