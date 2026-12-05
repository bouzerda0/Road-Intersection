import { useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ExternalLink,
  GraduationCap,
  Play,
} from 'lucide-react';
import type { CountryTrafficProfile } from '../data/countries';
import type { RoadScenarioId } from '../simulation/scenarioTypes';
import { CountryFlagSvg } from './CountryFlagSvg';
import { CountrySignSvg } from './CountrySignSvg';
import { CountrySimulationPanel } from './CountrySimulationPanel';

interface CountryDashboardProps {
  country: CountryTrafficProfile;
  theme: 'dark' | 'light';
  onBack: () => void;
  onOpenCompare: (countryId: string) => void;
  onOpenLearn: (countryId: string) => void;
  onLaunchFullSimulator: (countryId: string, scenario?: RoadScenarioId) => void;
}

export function CountryDashboard({
  country,
  theme,
  onBack,
  onOpenCompare,
  onOpenLearn,
  onLaunchFullSimulator,
}: CountryDashboardProps) {
  const [activeScenario, setActiveScenario] = useState<RoadScenarioId>('urban-intersection');
  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 space-y-6">
      {/* Top breadcrumb + action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800/80 pb-5">
        <div className="space-y-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Countries</span>
          </button>

          <div className="flex items-center gap-3.5">
            <CountryFlagSvg code={country.code} className="w-10 h-7" />
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {country.name}
              </h1>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {country.regionLabel} · {country.primaryAuthority} ·{' '}
                {country.drivingSide === 'left' ? 'Left-Hand Traffic' : 'Right-Hand Traffic'} ·{' '}
                {country.speedUnit}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onLaunchFullSimulator(country.id, activeScenario)}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Open in Full Simulator</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenCompare(country.id)}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>Compare</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenLearn(country.id)}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Learn &amp; Quiz</span>
          </button>
        </div>
      </div>

      {/* Overview & National vs Regional */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              System Overview
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {country.overview}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Driving Side</div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5 capitalize">
                {country.drivingSide}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Roundabouts</div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                {country.roundaboutRules.circulation}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Turn on Red</div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                {country.trafficLightSystem.turnOnRedAllowed ? 'Permitted*' : 'Prohibited'}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              National Framework vs. Regional Regulations
            </h2>
            <span className="text-xs font-mono text-sky-600 dark:text-sky-400 shrink-0">
              {country.nationalVsRegional.scopeType}
            </span>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            <span className="font-semibold text-slate-900 dark:text-slate-100">National: </span>
            {country.nationalVsRegional.nationalSummary}
          </p>
          <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
            {country.nationalVsRegional.regionalVariations.map((item) => (
              <li key={item} className="leading-relaxed">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Embedded Interactive Country 2D Simulation */}
      <CountrySimulationPanel
        country={country}
        theme={theme}
        initialScenario={activeScenario}
        onScenarioChange={setActiveScenario}
      />

      {/* Key Traffic Signs */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Standard Road Signs
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Official sign shapes &amp; regulatory meaning
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {country.roadSigns.map((sign) => (
            <div
              key={sign.id}
              className="rounded-lg border border-slate-200 dark:border-slate-800/80 p-3.5 bg-slate-50/70 dark:bg-slate-900/40 flex items-start gap-3"
            >
              <CountrySignSvg variant={sign.variant} className="w-12 h-12" />
              <div className="min-w-0 space-y-1">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {sign.title}
                </div>
                <div className="text-[11px] font-mono text-sky-600 dark:text-sky-400">
                  {sign.category}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {sign.meaning}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Regulations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Speed Regulations ({country.speedUnit})
          </h2>
          <div className="grid grid-cols-3 gap-3 py-2 border-y border-slate-100 dark:border-slate-800/80">
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Urban</div>
              <div className="text-sm font-semibold font-mono text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                {country.speedRegulations.urban}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Rural</div>
              <div className="text-sm font-semibold font-mono text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                {country.speedRegulations.rural}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Highway</div>
              <div className="text-sm font-semibold font-mono text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                {country.speedRegulations.highway}
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {country.speedRegulations.notes}
          </p>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Traffic Light System
          </h2>
          <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            <p>
              <span className="font-semibold text-slate-900 dark:text-slate-100">Sequence: </span>
              <span className="font-mono">{country.trafficLightSystem.sequence}</span>
            </p>
            <p>
              <span className="font-semibold text-slate-900 dark:text-slate-100">Mounting: </span>
              {country.trafficLightSystem.mounting}
            </p>
            <p>
              <span className="font-semibold text-slate-900 dark:text-slate-100">Turn on Red: </span>
              {country.trafficLightSystem.turnOnRedRule}
            </p>
            <p className="text-slate-500 dark:text-slate-400 pt-1">
              {country.trafficLightSystem.notes}
            </p>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Roundabout Rules
              </h2>
              <p className="text-xs font-mono text-sky-600 dark:text-sky-400 mt-0.5">
                {country.roundaboutRules.circulation} circulation
              </p>
            </div>
            <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0 text-sky-500" aria-hidden="true">
              <circle cx="24" cy="24" r="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="16 6" />
              <circle cx="24" cy="24" r="5" className="fill-slate-300 dark:fill-slate-700" />
              {country.roundaboutRules.circulation === 'Clockwise' ? (
                <polygon points="29,9 36,14 29,18" fill="currentColor" />
              ) : (
                <polygon points="19,9 12,14 19,18" fill="currentColor" />
              )}
            </svg>
          </div>
          <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <p>
              <span className="font-semibold text-slate-900 dark:text-slate-100">Priority: </span>
              {country.roundaboutRules.priority}
            </p>
            <p>
              <span className="font-semibold text-slate-900 dark:text-slate-100">Signaling: </span>
              {country.roundaboutRules.signaling}
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              {country.roundaboutRules.specialNote}
            </p>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Pedestrian Crossing Rules
          </h2>
          <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <p>
              <span className="font-semibold text-slate-900 dark:text-slate-100">Crossings: </span>
              {country.pedestrianRules.crossingType}
            </p>
            <p>
              <span className="font-semibold text-slate-900 dark:text-slate-100">Right-of-Way: </span>
              {country.pedestrianRules.priorityRule}
            </p>
            <p>
              <span className="font-semibold text-slate-900 dark:text-slate-100">Signals: </span>
              {country.pedestrianRules.signalStyle}
            </p>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Traffic Regulations &amp; Priority
          </h2>
          <p className="text-xs text-slate-700 dark:text-slate-200">
            {country.trafficRegulations.summary}
          </p>
          <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
            {country.trafficRegulations.keyRules.map((rule) => (
              <li key={rule} className="leading-relaxed">
                {rule}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Road Infrastructure &amp; Highways
          </h2>
          <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <p>
              <span className="font-semibold text-slate-900 dark:text-slate-100">Markings: </span>
              {country.roadInfrastructure.laneMarkings}
            </p>
            <p>
              <span className="font-semibold text-slate-900 dark:text-slate-100">Network: </span>
              {country.highwayRegulations.networkName} (Max {country.highwayRegulations.maxLimit})
            </p>
            <ul className="space-y-1 list-disc pl-4 pt-1">
              {country.highwayRegulations.keyRules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Official Sources */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] p-5 space-y-3">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Verified Official Sources
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {country.officialSources.map((src) => (
            <a
              key={src.url}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 hover:border-sky-500/60 transition-colors"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {src.agency}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {src.title}
                </div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-sky-500 shrink-0" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
