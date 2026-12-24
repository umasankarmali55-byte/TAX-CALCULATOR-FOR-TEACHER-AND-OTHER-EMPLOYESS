import { useEffect, useState } from 'react';
import { Lock, Percent, RotateCcw, Unlock, X } from 'lucide-react';
import { monthLabel, MONTHS } from '../tax';
import { BUILT_IN_DA_RATES, DefaultDaSettings } from '../defaultDa';

interface DefaultDaModalProps {
  open: boolean;
  fy: string;
  settings: DefaultDaSettings;
  currentRowRates: number[];
  onSave: (next: DefaultDaSettings) => void;
  onClose: () => void;
}

export function DefaultDaModal({
  open,
  fy,
  settings,
  currentRowRates,
  onSave,
  onClose,
}: DefaultDaModalProps) {
  const [enabled, setEnabled] = useState<boolean>(settings.enabled);
  const [locked, setLocked] = useState<boolean>(settings.locked);
  const [rates, setRates] = useState<number[]>(settings.rates);
  const [fromMonth, setFromMonth] = useState<number>(0);
  const [toMonth, setToMonth] = useState<number>(11);
  const [rangeRate, setRangeRate] = useState<string>('58');

  useEffect(() => {
    if (!open) return;
    setEnabled(settings.enabled);
    setLocked(settings.locked);
    setRates(settings.enabled ? [...settings.rates] : [...currentRowRates]);
    setFromMonth(0);
    setToMonth(11);
    setRangeRate(String(settings.rates[11] ?? 58));
  }, [open, settings, currentRowRates]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleApplyRange = () => {
    const val = Math.max(0, Number(rangeRate) || 0);
    const start = Math.min(fromMonth, toMonth);
    const end = Math.max(fromMonth, toMonth);
    setRates((prev) => prev.map((r, i) => (i >= start && i <= end ? val : r)));
    setEnabled(true);
  };

  const handleMonthChange = (index: number, raw: string) => {
    const val = raw === '' ? 0 : Math.max(0, Number(raw) || 0);
    setRates((prev) => prev.map((r, i) => (i === index ? val : r)));
    setEnabled(true);
  };

  const handleUseCurrent = () => {
    setRates([...currentRowRates]);
    setEnabled(true);
  };

  const handleRestoreBuiltIn = () => {
    setRates([...BUILT_IN_DA_RATES]);
  };

  const handleSave = () => {
    onSave({
      enabled,
      locked,
      rates: [...rates],
    });
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-[2px] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="default-da-title"
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0d1629] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-teal-50 via-cyan-50/70 to-white dark:from-[#0a1e2e] dark:via-[#0a1a35] dark:to-[#0d1629]">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-teal-600 to-cyan-600 text-white shadow-sm">
              <Percent className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2
                id="default-da-title"
                className="text-base font-bold tracking-tight text-slate-900 dark:text-white"
              >
                Default DA % (Month-to-Month)
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Save fixed DA % rates from month to month so they stay unchanged across edits and resets.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Default DA settings"
            className="rounded-md p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Enable & Lock Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label
              className={`flex items-start gap-2.5 rounded-xl border p-3.5 cursor-pointer transition-colors ${
                enabled
                  ? 'border-teal-500 bg-teal-50/80 dark:border-teal-500/80 dark:bg-teal-950/35'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/35'
              }`}
            >
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-teal-600 rounded"
              />
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Enable Default DA %
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                  Keep saved month-to-month DA % rates even after Reset Sample or reload.
                </div>
              </div>
            </label>

            <label
              className={`flex items-start gap-2.5 rounded-xl border p-3.5 cursor-pointer transition-colors ${
                enabled && locked
                  ? 'border-amber-500 bg-amber-50/80 dark:border-amber-500/70 dark:bg-amber-950/30'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/35'
              } ${!enabled ? 'opacity-60' : ''}`}
            >
              <input
                type="checkbox"
                checked={locked}
                disabled={!enabled}
                onChange={(e) => setLocked(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-amber-600 rounded"
              />
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  {locked && enabled ? (
                    <Lock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  ) : (
                    <Unlock className="h-3.5 w-3.5 text-slate-400" />
                  )}
                  <span>Lock DA % cells</span>
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                  Prevent accidental changes in the table or auto-change cascade.
                </div>
              </div>
            </label>
          </div>

          {/* Quick Month Range Setter */}
          <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/25 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wide text-indigo-900 dark:text-indigo-200">
                Set DA % for a Month Range
              </h3>
              <button
                type="button"
                onClick={handleUseCurrent}
                className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 hover:underline cursor-pointer"
              >
                Copy from current table
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-[1fr_1fr_100px_auto] gap-2.5 items-end">
              <label className="block">
                <span className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                  From Month
                </span>
                <select
                  value={fromMonth}
                  onChange={(e) => setFromMonth(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#091224] px-2.5 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                >
                  {MONTHS.map((m, i) => (
                    <option key={m} value={i}>
                      {monthLabel(i, fy)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                  To Month
                </span>
                <select
                  value={toMonth}
                  onChange={(e) => setToMonth(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#091224] px-2.5 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                >
                  {MONTHS.map((m, i) => (
                    <option key={m} value={i}>
                      {monthLabel(i, fy)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                  DA %
                </span>
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  value={rangeRate}
                  onChange={(e) => setRangeRate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#091224] px-2.5 py-2 text-right text-xs font-mono font-semibold tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </label>

              <button
                type="button"
                onClick={handleApplyRange}
                className="rounded-lg bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-all cursor-pointer whitespace-nowrap"
              >
                Apply Range
              </button>
            </div>
          </div>

          {/* 12-Month Individual Default DA Grid */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Monthly Default DA % Schedule ({fy})
              </span>
              <button
                type="button"
                onClick={handleRestoreBuiltIn}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Restore 53 / 55 / 58%</span>
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {MONTHS.map((m, i) => (
                <label
                  key={m}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 px-2.5 py-2"
                >
                  <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                    {monthLabel(i, fy)}
                  </span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min={0}
                      step="0.5"
                      value={rates[i] ?? 0}
                      onChange={(e) => handleMonthChange(i, e.target.value)}
                      aria-label={`${monthLabel(i, fy)} default DA percent`}
                      className="w-16 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#091224] px-2 py-1 text-right text-xs font-mono font-bold tabular-nums text-teal-800 dark:text-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
                    />
                    <span className="text-[11px] font-semibold text-slate-400">%</span>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0a162d]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-all cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Save & Apply Default DA</span>
          </button>
        </div>
      </div>
    </div>
  );
}
