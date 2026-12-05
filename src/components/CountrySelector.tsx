import { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { COUNTRIES, type CountryTrafficProfile, type DrivingSide } from '../data/countries';
import { CountryFlagSvg } from './CountryFlagSvg';

interface CountrySelectorProps {
  selectedCountryId: string;
  onSelectCountry: (country: CountryTrafficProfile) => void;
}

type SideFilter = 'all' | DrivingSide;

export function CountrySelector({ selectedCountryId, onSelectCountry }: CountrySelectorProps) {
  const [query, setQuery] = useState('');
  const [sideFilter, setSideFilter] = useState<SideFilter>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COUNTRIES.filter((c) => {
      if (sideFilter !== 'all' && c.drivingSide !== sideFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.regionLabel.toLowerCase().includes(q) ||
        c.primaryAuthority.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
      );
    });
  }, [query, sideFilter]);

  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800/80 pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Country Traffic System Explorer
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Select a country to inspect national and regional road regulations, traffic signs, and run a live 2D intersection simulation adapted to its rules.
          </p>
        </div>

        <div className="text-xs font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
          {COUNTRIES.length} Verified Profiles · Right &amp; Left-Hand Systems
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search country, authority, or region..."
            aria-label="Search countries"
            data-testid="country-search-input"
            className="w-full h-10 pl-9 pr-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div
          className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start sm:self-auto"
          role="group"
          aria-label="Filter by driving side"
        >
          {(
            [
              ['all', 'All Systems'],
              ['right', 'Right-Hand'],
              ['left', 'Left-Hand'],
            ] as Array<[SideFilter, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSideFilter(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
                sideFilter === key
                  ? 'bg-sky-600 text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
            No traffic systems match &ldquo;{query}&rdquo;.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Try searching for United States, Morocco, United Kingdom, Japan, Germany, France, Canada, or Australia.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSideFilter('all');
            }}
            className="h-9 px-4 inline-flex items-center rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((country) => {
            const isActive = country.id === selectedCountryId;
            return (
              <button
                key={country.id}
                type="button"
                onClick={() => onSelectCountry(country)}
                data-testid={`country-card-${country.id}`}
                className={`group text-left rounded-xl border p-4 bg-white dark:bg-[#0B1120] transition-colors flex flex-col justify-between gap-4 hover:border-sky-500/70 ${
                  isActive
                    ? 'border-sky-500 ring-1 ring-sky-500/30'
                    : 'border-slate-200 dark:border-slate-800/90'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <CountryFlagSvg code={country.code} className="w-8 h-6" />
                      <div className="min-w-0">
                        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {country.name}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {country.regionLabel}
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3">
                    {country.overview}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-slate-500 dark:text-slate-400 truncate tabular-nums">
                    {country.drivingSide === 'left' ? 'Left-Hand' : 'Right-Hand'} · {country.speedUnit}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-sky-600 dark:text-sky-400 group-hover:translate-x-0.5 transition-transform shrink-0">
                    Open
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
