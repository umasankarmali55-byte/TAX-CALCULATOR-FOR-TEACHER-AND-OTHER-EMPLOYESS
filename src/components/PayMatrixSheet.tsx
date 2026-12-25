import { useMemo, useState } from 'react';
import { Check, Copy, Image as ImageIcon, Search, Table2, X } from 'lucide-react';
import {
  MAX_PAY_MATRIX_CELLS,
  ODISHA_PAY_MATRIX,
  ORIGINAL_PAY_MATRIX_IMAGE,
  PAY_BAND_GROUPS,
  PayMatrixLevel,
} from '../data/odishaPayMatrix';
import { fmtRupee } from '../tax';

interface PayMatrixSheetProps {
  currentBasic?: number;
}

interface SelectedCell {
  level: PayMatrixLevel;
  cellNumber: number;
  amount: number;
}

export function PayMatrixSheet({ currentBasic }: PayMatrixSheetProps) {
  const [search, setSearch] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<number | 'all'>('all');
  const [viewMode, setViewMode] = useState<'table' | 'image'>('table');
  const [selectedCell, setSelectedCell] = useState<SelectedCell | null>(null);
  const [hoverPos, setHoverPos] = useState<{ cell: number; level: number } | null>(null);
  const [copied, setCopied] = useState(false);

  const visibleLevels = useMemo(() => {
    if (selectedLevel === 'all') return ODISHA_PAY_MATRIX;
    return ODISHA_PAY_MATRIX.filter((l) => l.level === selectedLevel);
  }, [selectedLevel]);

  const visibleBandGroups = useMemo(() => {
    const visibleSet = new Set(visibleLevels.map((l) => l.level));
    return PAY_BAND_GROUPS.map((g) => ({
      ...g,
      levels: g.levels.filter((lv) => visibleSet.has(lv)),
    })).filter((g) => g.levels.length > 0);
  }, [visibleLevels]);

  const bandById = useMemo(() => {
    const map = new Map<string, (typeof PAY_BAND_GROUPS)[number]>();
    PAY_BAND_GROUPS.forEach((g) => map.set(g.id, g));
    return map;
  }, []);

  const searchClean = search.replace(/[^\d]/g, '');

  const matchCount = useMemo(() => {
    if (!searchClean) return 0;
    let count = 0;
    visibleLevels.forEach((lvl) => {
      lvl.cells.forEach((val) => {
        if (String(val).includes(searchClean)) count++;
      });
    });
    return count;
  }, [searchClean, visibleLevels]);

  const cellNumbers = useMemo(
    () => Array.from({ length: MAX_PAY_MATRIX_CELLS }, (_, idx) => idx + 1),
    []
  );

  const handleCopyAmount = (amount: number) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(String(amount)).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="space-y-4">
      {/* Vibrant Banner */}
      <div className="rounded-xl bg-gradient-to-r from-orange-600 via-amber-500 to-rose-600 p-5 sm:px-6 text-white shadow-md shadow-orange-900/15">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
              7th Pay Matrix of Odisha (ORSP 2017)
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-orange-50 mt-1">
              Reference table for Levels 1 to 17 · Pay Bands 1S to PB-4 · Cells 1 to 40
            </p>
          </div>

          <div className="inline-flex items-center rounded-xl bg-white/15 p-1 border border-white/25 backdrop-blur-xs shrink-0 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'table'
                  ? 'bg-white text-orange-700 shadow-xs'
                  : 'text-white hover:bg-white/15'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              <span>Interactive Table</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('image')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'image'
                  ? 'bg-white text-orange-700 shadow-xs'
                  : 'text-white hover:bg-white/15'
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span>Original Chart</span>
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'image' ? (
        <section className="rounded-xl border border-orange-200 dark:border-orange-900/60 bg-white dark:bg-slate-900 p-4 shadow-sm overflow-x-auto">
          <img
            src={ORIGINAL_PAY_MATRIX_IMAGE}
            alt="7th Pay Matrix Odisha Reference Chart"
            className="mx-auto max-w-full h-auto rounded-lg border border-slate-200 dark:border-slate-700"
          />
          <p className="mt-3 text-center text-xs font-semibold text-slate-600 dark:text-slate-400">
            Note: The interactive table corrects 3 minor scan typos in this reference chart (Level 1 Cell 17 → 26,600, Level 9 Cell 2 → 36,500, and Level 13 Cell 30 → 1,60,000) to follow the exact 3% annual increment formula.
          </p>
        </section>
      ) : (
        <>
          {/* Search & Level Filter Bar */}
          <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative flex-1 min-w-[210px] max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  inputMode="numeric"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Basic Pay (e.g. 28200)"
                  aria-label="Search Basic Pay in Odisha 7th Pay Matrix"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-9 pr-8 py-2 text-xs font-bold tabular-nums text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/35 focus:border-orange-500"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <select
                aria-label="Filter by Pay Level"
                value={selectedLevel}
                onChange={(e) =>
                  setSelectedLevel(e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
                className="rounded-lg border border-orange-200 dark:border-orange-800 bg-orange-50/80 dark:bg-orange-950/50 px-3 py-2 text-xs font-bold text-orange-950 dark:text-orange-200 focus:outline-none focus:ring-2 focus:ring-orange-500/35 cursor-pointer"
              >
                <option value="all">All Levels (1 – 17)</option>
                {ODISHA_PAY_MATRIX.map((lvl) => (
                  <option key={lvl.level} value={lvl.level}>
                    Level {lvl.level} · GP {lvl.gradePay} ({lvl.payBand})
                  </option>
                ))}
              </select>

              {currentBasic && currentBasic > 0 ? (
                <button
                  type="button"
                  onClick={() => setSearch(String(currentBasic))}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-2 text-xs font-bold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Find My Basic:</span>
                  <span className="tabular-nums font-extrabold">{fmtRupee(currentBasic)}</span>
                </button>
              ) : null}
            </div>

            {searchClean && (
              <div className="text-xs font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                {matchCount > 0 ? (
                  <span className="text-emerald-700 dark:text-emerald-400">
                    {matchCount} matching {matchCount === 1 ? 'cell' : 'cells'} found
                  </span>
                ) : (
                  <span className="text-rose-600 dark:text-rose-400">No matching amount</span>
                )}
              </div>
            )}
          </div>

          {/* Selected Cell Details Bar */}
          {selectedCell && (
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-gradient-to-r from-indigo-50 via-blue-50 to-teal-50 dark:from-indigo-950/60 dark:via-slate-900 dark:to-teal-950/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                <span className="text-indigo-700 dark:text-indigo-300">
                  Level {selectedCell.level.level}
                </span>
                <span className="text-slate-400">·</span>
                <span>Cell {selectedCell.cellNumber}</span>
                <span className="text-slate-400">·</span>
                <span>{selectedCell.level.payBand}</span>
                <span className="text-slate-400">·</span>
                <span>Grade Pay {fmtRupee(selectedCell.level.gradePay)}</span>
                <span className="text-slate-400">·</span>
                <span className="text-emerald-700 dark:text-emerald-300 text-sm sm:text-base font-extrabold tabular-nums">
                  Basic: {fmtRupee(selectedCell.amount)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyAmount(selectedCell.amount)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Copied!' : `Copy ${selectedCell.amount}`}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCell(null)}
                  aria-label="Close cell details"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Interactive Matrix Table */}
          <section className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
            <div className="overflow-auto max-h-[74vh]">
              <table className="w-full border-collapse text-xs">
                <thead className="sticky top-0 z-20">
                  {/* Pay Band Row */}
                  <tr>
                    <th
                      rowSpan={2}
                      className="sticky left-0 z-30 bg-slate-900 text-white px-2.5 py-2 border border-slate-700 text-center font-extrabold whitespace-nowrap"
                    >
                      Pay
                      <br />
                      Band
                    </th>
                    {visibleBandGroups.map((g) => (
                      <th
                        key={g.id}
                        colSpan={g.levels.length}
                        className={`px-2 py-2 border border-white/25 text-center font-extrabold whitespace-nowrap ${g.headerBg}`}
                      >
                        {g.label}
                      </th>
                    ))}
                  </tr>

                  {/* Grade Pay Row */}
                  <tr>
                    {visibleLevels.map((lvl) => {
                      const band = bandById.get(lvl.bandId);
                      return (
                        <th
                          key={`gp-${lvl.level}`}
                          className={`px-2 py-1.5 border border-slate-300 dark:border-slate-700 text-center font-bold tabular-nums whitespace-nowrap ${band?.subBg ?? ''}`}
                        >
                          {lvl.gradePay}
                        </th>
                      );
                    })}
                  </tr>

                  {/* Level Row */}
                  <tr className="bg-slate-800 text-white">
                    <th className="sticky left-0 z-30 bg-slate-950 px-2.5 py-1.5 border border-slate-700 text-center font-extrabold whitespace-nowrap">
                      Level
                    </th>
                    {visibleLevels.map((lvl) => (
                      <th
                        key={`lv-${lvl.level}`}
                        className="px-2 py-1.5 border border-slate-700 text-center font-extrabold tabular-nums whitespace-nowrap min-w-[68px]"
                      >
                        {lvl.level}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {cellNumbers.map((cellNum) => {
                    const isRowHover = hoverPos?.cell === cellNum;
                    return (
                      <tr
                        key={cellNum}
                        className={`transition-colors ${
                          isRowHover
                            ? 'bg-orange-100/70 dark:bg-orange-950/40'
                            : cellNum % 2 === 0
                              ? 'bg-slate-50/70 dark:bg-slate-800/35'
                              : 'bg-white dark:bg-slate-900'
                        }`}
                      >
                        <th className="sticky left-0 z-10 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-center font-extrabold tabular-nums text-slate-800 dark:text-slate-100">
                          {cellNum}
                        </th>

                        {visibleLevels.map((lvl) => {
                          const val = lvl.cells[cellNum - 1];
                          const band = bandById.get(lvl.bandId);
                          if (val == null) {
                            return (
                              <td
                                key={`${cellNum}-${lvl.level}`}
                                className="border border-slate-200 dark:border-slate-800 px-2 py-1.5 bg-slate-100/60 dark:bg-slate-950/50"
                              />
                            );
                          }

                          const isExactSearch =
                            searchClean !== '' && String(val) === searchClean;
                          const isPartialSearch =
                            !isExactSearch &&
                            searchClean !== '' &&
                            String(val).includes(searchClean);
                          const isCurrentBasic =
                            currentBasic != null &&
                            currentBasic > 0 &&
                            val === currentBasic &&
                            searchClean === '';
                          const isSelected =
                            selectedCell?.level.level === lvl.level &&
                            selectedCell?.cellNumber === cellNum;
                          const isColHover = hoverPos?.level === lvl.level;

                          let cellCls = `${band?.cellTint ?? ''} text-slate-800 dark:text-slate-100 hover:bg-orange-200/80 dark:hover:bg-orange-900/50`;
                          if (isSelected) {
                            cellCls =
                              'bg-indigo-600 text-white ring-2 ring-indigo-300 dark:ring-indigo-400 font-extrabold';
                          } else if (isExactSearch) {
                            cellCls =
                              'bg-emerald-500 text-white ring-2 ring-emerald-300 font-extrabold';
                          } else if (isPartialSearch) {
                            cellCls =
                              'bg-amber-300 dark:bg-amber-600/80 text-slate-950 dark:text-white font-extrabold';
                          } else if (isCurrentBasic) {
                            cellCls =
                              'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200 ring-1 ring-inset ring-emerald-500 font-extrabold';
                          } else if (isColHover && !isRowHover) {
                            cellCls = 'bg-orange-50/90 dark:bg-orange-950/25 text-slate-900 dark:text-white';
                          }

                          return (
                            <td
                              key={`${cellNum}-${lvl.level}`}
                              onMouseEnter={() => setHoverPos({ cell: cellNum, level: lvl.level })}
                              onMouseLeave={() => setHoverPos(null)}
                              onClick={() =>
                                setSelectedCell({
                                  level: lvl,
                                  cellNumber: cellNum,
                                  amount: val,
                                })
                              }
                              title={`Level ${lvl.level} (${lvl.payBand}, GP ${lvl.gradePay}) · Cell ${cellNum}: ₹${val.toLocaleString('en-IN')}`}
                              className={`border border-slate-200 dark:border-slate-700/80 px-2 py-1.5 text-right font-bold tabular-nums whitespace-nowrap cursor-pointer transition-colors ${cellCls}`}
                            >
                              {val}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 px-4 py-2 text-[11px] font-semibold text-slate-600 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
              <span>Click any cell to view Pay Band, Grade Pay, Level, Cell, and copy the Basic Pay.</span>
              <span>Green highlight marks your current February Basic Pay from the Input tab.</span>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
