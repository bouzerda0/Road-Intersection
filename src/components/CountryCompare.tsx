import { ArrowLeftRight } from 'lucide-react';
import { COUNTRIES, getCountryById, type CountryTrafficProfile } from '../data/countries';
import { CountryFlagSvg } from './CountryFlagSvg';
import { CountrySignSvg } from './CountrySignSvg';

interface CountryCompareProps {
  leftId: string;
  rightId: string;
  onChangeLeft: (id: string) => void;
  onChangeRight: (id: string) => void;
  onOpenDashboard: (country: CountryTrafficProfile) => void;
}

export function CountryCompare({
  leftId,
  rightId,
  onChangeLeft,
  onChangeRight,
  onOpenDashboard,
}: CountryCompareProps) {
  const left = getCountryById(leftId);
  const right = getCountryById(rightId);

  const handleSwap = () => {
    onChangeLeft(right.id);
    onChangeRight(left.id);
  };

  const rows: Array<{
    label: string;
    leftValue: string;
    rightValue: string;
  }> = [
    {
      label: 'Driving Direction',
      leftValue: `${left.drivingSide === 'left' ? 'Left-Hand' : 'Right-Hand'} · ${left.roadInfrastructure.centerLineColor === 'yellow' ? 'Yellow center divider' : 'White center divider'}`,
      rightValue: `${right.drivingSide === 'left' ? 'Left-Hand' : 'Right-Hand'} · ${right.roadInfrastructure.centerLineColor === 'yellow' ? 'Yellow center divider' : 'White center divider'}`,
    },
    {
      label: 'Traffic Light System',
      leftValue: `${left.trafficLightSystem.sequence} (${left.trafficLightSystem.mounting}). ${left.trafficLightSystem.turnOnRedRule}`,
      rightValue: `${right.trafficLightSystem.sequence} (${right.trafficLightSystem.mounting}). ${right.trafficLightSystem.turnOnRedRule}`,
    },
    {
      label: 'Speed Regulations',
      leftValue: `Urban: ${left.speedRegulations.urban} · Rural: ${left.speedRegulations.rural} · Highway: ${left.speedRegulations.highway}`,
      rightValue: `Urban: ${right.speedRegulations.urban} · Rural: ${right.speedRegulations.rural} · Highway: ${right.speedRegulations.highway}`,
    },
    {
      label: 'Roundabout Rules',
      leftValue: `${left.roundaboutRules.circulation} — ${left.roundaboutRules.priority}`,
      rightValue: `${right.roundaboutRules.circulation} — ${right.roundaboutRules.priority}`,
    },
    {
      label: 'Pedestrian Rules',
      leftValue: `${left.pedestrianRules.crossingType}: ${left.pedestrianRules.priorityRule}`,
      rightValue: `${right.pedestrianRules.crossingType}: ${right.pedestrianRules.priorityRule}`,
    },
    {
      label: 'Road & Highway Network',
      leftValue: `${left.highwayRegulations.networkName} (Max ${left.highwayRegulations.maxLimit}). ${left.roadInfrastructure.laneMarkings}`,
      rightValue: `${right.highwayRegulations.networkName} (Max ${right.highwayRegulations.maxLimit}). ${right.roadInfrastructure.laneMarkings}`,
    },
    {
      label: 'National vs. Regional',
      leftValue: `${left.nationalVsRegional.scopeType}: ${left.nationalVsRegional.nationalSummary}`,
      rightValue: `${right.nationalVsRegional.scopeType}: ${right.nationalVsRegional.nationalSummary}`,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800/80 pb-5">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Country Traffic System Comparison
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Compare driving side, traffic signs, signal behavior, speed limits, roundabouts, and pedestrian protections side by side.
        </p>
      </div>

      {/* Country selectors */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <CountryFlagSvg code={left.code} className="w-8 h-6" />
            <select
              value={left.id}
              onChange={(e) => onChangeLeft(e.target.value)}
              aria-label="Select first country to compare"
              data-testid="compare-select-left"
              className="w-full bg-transparent text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none cursor-pointer"
            >
              {COUNTRIES.map((c) => (
                <option key={c.id} value={c.id} className="bg-white dark:bg-slate-900">
                  {c.name} ({c.drivingSide === 'left' ? 'Left' : 'Right'})
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => onOpenDashboard(left)}
            className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
          >
            Dashboard
          </button>
        </div>

        <button
          type="button"
          onClick={handleSwap}
          aria-label="Swap comparison countries"
          className="h-10 w-10 mx-auto inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors shrink-0"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </button>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <CountryFlagSvg code={right.code} className="w-8 h-6" />
            <select
              value={right.id}
              onChange={(e) => onChangeRight(e.target.value)}
              aria-label="Select second country to compare"
              data-testid="compare-select-right"
              className="w-full bg-transparent text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none cursor-pointer"
            >
              {COUNTRIES.map((c) => (
                <option key={c.id} value={c.id} className="bg-white dark:bg-slate-900">
                  {c.name} ({c.drivingSide === 'left' ? 'Left' : 'Right'})
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => onOpenDashboard(right)}
            className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
          >
            Dashboard
          </button>
        </div>
      </div>

      {/* Visual Signs & Lane Geometry Comparison */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] overflow-hidden">
        <div className="px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Visual Road Signs &amp; Lane Orientation
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800/80">
          {[left, right].map((country) => (
            <div key={country.id} className="p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <CountryFlagSvg code={country.code} className="w-6 h-4" />
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {country.name}
                  </span>
                </div>
                <span className="text-xs font-mono text-sky-600 dark:text-sky-400">
                  Keep {country.drivingSide} · {country.speedUnit}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {country.roadSigns.slice(0, 3).map((sign) => (
                  <div key={sign.id} className="flex items-center gap-2">
                    <CountrySignSvg variant={sign.variant} className="w-10 h-10" />
                    <span className="text-xs text-slate-600 dark:text-slate-300 max-w-[110px] leading-tight">
                      {sign.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Side-by-side matrix */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] divide-y divide-slate-200 dark:divide-slate-800/80 overflow-hidden">
        {rows.map((row) => (
          <div key={row.label} className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-3 px-4 sm:px-5 py-3.5 bg-slate-50/80 dark:bg-slate-900/40 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center">
              {row.label}
            </div>
            <div className="md:col-span-4 px-4 sm:px-5 py-3.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200 border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800/80">
              {row.leftValue}
            </div>
            <div className="md:col-span-5 px-4 sm:px-5 py-3.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200 border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800/80">
              {row.rightValue}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
