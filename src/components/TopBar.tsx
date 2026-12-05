import { Maximize2, Minimize2, Moon, SlidersHorizontal, Sun } from 'lucide-react';

export type AppView = 'simulator' | 'countries' | 'compare' | 'learn';

interface TopBarProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  running: boolean;
  speedMultiplier: number;
  onSpeedChange: (speed: number) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenSettings: () => void;
}

const SPEED_OPTIONS = [0.5, 1, 2, 3];

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'simulator', label: 'Simulator' },
  { id: 'countries', label: 'Countries' },
  { id: 'compare', label: 'Compare' },
  { id: 'learn', label: 'Learn & Quiz' },
];

export function TopBar({
  activeView,
  onChangeView,
  running,
  speedMultiplier,
  onSpeedChange,
  theme,
  onToggleTheme,
  isFullscreen,
  onToggleFullscreen,
  onOpenSettings,
}: TopBarProps) {
  return (
    <div className="shrink-0 border-b border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0B1120]">
      <header className="h-14 px-4 lg:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onChangeView('simulator')}
            className="flex items-center gap-2.5 min-w-0 text-left"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0 text-sky-500"
            >
              <rect
                x="2"
                y="2"
                width="20"
                height="20"
                rx="4"
                className="stroke-slate-300 dark:stroke-slate-700"
                strokeWidth="1.5"
              />
              <path d="M12 3V21M3 12H21" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
              <circle cx="12" cy="12" r="3" fill="currentColor" />
            </svg>
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
              ROADFLOW
            </span>
          </button>

          {activeView === 'simulator' && (
            <>
              <span className="hidden xl:inline text-slate-400 dark:text-slate-500" aria-hidden="true">
                ·
              </span>
              <span
                className="hidden xl:inline text-xs font-medium tracking-wide text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0"
                data-testid="sim-status"
              >
                {running ? 'LIVE SIMULATION' : 'PAUSED'}
              </span>
            </>
          )}
        </div>

        <nav
          className="hidden md:flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
          aria-label="Primary sections"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeView(item.id)}
              data-testid={`nav-${item.id}`}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[32px] ${
                activeView === item.id
                  ? 'bg-sky-600 text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {activeView === 'simulator' && (
            <div
              className="hidden lg:flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              role="group"
              aria-label="Simulation speed"
            >
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onSpeedChange(opt)}
                  className={`px-2 py-1 text-xs font-mono tabular-nums rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[32px] ${
                    speedMultiplier === opt
                      ? 'bg-sky-600 text-white font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {opt}x
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {activeView === 'simulator' && (
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Simulation settings"
              className="h-9 px-2.5 sm:px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Settings</span>
            </button>
          )}
        </div>
      </header>

      {/* Mobile secondary navigation bar */}
      <nav
        className="flex md:hidden border-t border-slate-200 dark:border-slate-800/80 px-2 py-1.5 gap-1 bg-slate-50 dark:bg-slate-900/60 overflow-x-auto"
        aria-label="Mobile sections"
      >
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onChangeView(item.id)}
            data-testid={`mobile-nav-${item.id}`}
            className={`flex-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeView === item.id
                ? 'bg-sky-600 text-white font-semibold'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
