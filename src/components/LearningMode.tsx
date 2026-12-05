import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { COUNTRIES, getCountryById } from '../data/countries';
import { CountryFlagSvg } from './CountryFlagSvg';
import { CountrySignSvg } from './CountrySignSvg';

interface LearningModeProps {
  countryId: string;
  onSelectCountry: (id: string) => void;
  onOpenDashboard: (id: string) => void;
}

export function LearningMode({
  countryId,
  onSelectCountry,
  onOpenDashboard,
}: LearningModeProps) {
  const country = getCountryById(countryId);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const answeredCount = country.quizQuestions.filter(
    (q) => answers[q.id] !== undefined
  ).length;
  const correctCount = country.quizQuestions.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    setAnswers((prev) => {
      if (prev[questionId] !== undefined) return prev;
      return { ...prev, [questionId]: optionIndex };
    });
  };

  const handleResetQuiz = () => {
    setAnswers((prev) => {
      const next = { ...prev };
      for (const q of country.quizQuestions) {
        delete next[q.id];
      }
      return next;
    });
  };

  return (
    <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800/80 pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Educational Mode &amp; Traffic Rule Quizzes
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Understand how national traffic architectures work, why intersection rules exist, and test your knowledge.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <CountryFlagSvg code={country.code} className="w-7 h-5" />
          <select
            value={country.id}
            onChange={(e) => onSelectCountry(e.target.value)}
            aria-label="Choose country for learning modules"
            data-testid="learn-country-select"
            className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none"
          >
            {COUNTRIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onOpenDashboard(country.id)}
            className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] text-xs font-medium text-sky-600 dark:text-sky-400 hover:bg-slate-50 dark:hover:bg-slate-900 whitespace-nowrap"
          >
            View Country
          </button>
        </div>
      </div>

      {/* Learning Modules */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {country.learningModules.map((mod) => (
          <article
            key={mod.id}
            className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] p-5 space-y-3"
          >
            <div className="text-[11px] font-mono uppercase tracking-wider text-sky-600 dark:text-sky-400">
              {mod.topic}
            </div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {mod.title}
            </h2>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {mod.summary}
            </p>
            <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200 list-disc pl-4 pt-1">
              {mod.keyTakeaways.map((point) => (
                <li key={point} className="leading-relaxed">
                  {point}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      {/* Quick Road Sign & Driver-Pedestrian Reference */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] p-5 space-y-3">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Signs &amp; Pedestrian Interaction Summary · {country.name}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {country.roadSigns.map((sign) => (
            <div
              key={sign.id}
              className="flex items-center gap-3 rounded-lg border border-slate-200 dark:border-slate-800/80 p-3"
            >
              <CountrySignSvg variant={sign.variant} className="w-11 h-11" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {sign.title}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                  {sign.meaning}
                </div>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            Driver-Pedestrian Rule:{' '}
          </span>
          {country.pedestrianRules.priorityRule}
        </p>
      </section>

      {/* Interactive Quiz */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B1120] p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800/80 pb-3.5">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {country.name} Knowledge Check
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select an answer for each question to see immediate rule explanations.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className="text-xs font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums"
              data-testid="quiz-score"
            >
              Score: {correctCount} / {country.quizQuestions.length}
              {answeredCount > 0 ? ` (${answeredCount} answered)` : ''}
            </span>
            {answeredCount > 0 && (
              <button
                type="button"
                onClick={handleResetQuiz}
                className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake</span>
              </button>
            )}
          </div>
        </div>

        <div className="space-y-5">
          {country.quizQuestions.map((q, qIdx) => {
            const chosen = answers[q.id];
            const isAnswered = chosen !== undefined;
            const isCorrect = chosen === q.correctIndex;

            return (
              <div
                key={q.id}
                className="rounded-lg border border-slate-200 dark:border-slate-800/80 p-4 space-y-3"
              >
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {qIdx + 1}. {q.prompt}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const selectedThis = chosen === optIdx;
                    const rightThis = optIdx === q.correctIndex;

                    let style =
                      'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-slate-700 dark:text-slate-200 hover:border-sky-500/60';
                    if (isAnswered) {
                      if (rightThis) {
                        style =
                          'border-emerald-500/70 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-medium';
                      } else if (selectedThis && !rightThis) {
                        style =
                          'border-rose-500/70 bg-rose-500/10 text-rose-700 dark:text-rose-300';
                      } else {
                        style =
                          'border-slate-200 dark:border-slate-800/70 text-slate-400 dark:text-slate-500 opacity-75';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleSelectOption(q.id, optIdx)}
                        data-testid={`quiz-q${qIdx}-opt${optIdx}`}
                        className={`px-3.5 py-2.5 rounded-lg border text-left text-xs transition-colors flex items-center justify-between gap-2 ${style}`}
                      >
                        <span>{opt}</span>
                        {isAnswered && rightThis && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        )}
                        {isAnswered && selectedThis && !rightThis && (
                          <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 pt-1">
                    <span
                      className={`font-semibold ${
                        isCorrect
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {isCorrect ? 'Correct: ' : 'Explanation: '}
                    </span>
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
