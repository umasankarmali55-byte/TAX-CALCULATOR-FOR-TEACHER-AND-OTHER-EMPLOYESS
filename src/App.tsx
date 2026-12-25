import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  Calculator,
  Contrast,
  FileDown,
  Moon,
  Printer,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Wallet,
} from 'lucide-react';
import {
  applyGPF,
  computeCurrent,
  computeNextYear,
  createSampleProfile,
  fmtRupee,
  getArrearDaFromGross,
  PrintDesign,
  recomputeHRA,
  SalaryRow,
  SheetId,
  TaxProfile,
} from './tax';
import {
  getPageDimensions,
  getScopeSheets,
  loadPrintSettings,
  PrintScope,
  PrintSettings,
  savePrintSettings,
} from './printSettings';
import {
  applyDefaultDaToRows,
  DefaultDaSettings,
  loadDefaultDaSettings,
  saveDefaultDaSettings,
} from './defaultDa';
import { InputSheet } from './components/InputSheet';
import { DetailParticularsSheet } from './components/DetailParticularsSheet';
import { DeveloperFooter } from './components/DeveloperFooter';
import { TaxComputationSheet } from './components/TaxComputationSheet';
import { PayMatrixSheet } from './components/PayMatrixSheet';
import { PrintSettingsModal } from './components/PrintSettingsModal';
import { DefaultDaModal } from './components/DefaultDaModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

const STORAGE_KEY = 'itc_profile_v1';
const DARK_KEY = 'dm';
const DESIGN_KEY = 'itc_design_v1';

const TABS: Array<{
  id: SheetId;
  label: string;
  activeCls: string;
  inactiveCls: string;
}> = [
  {
    id: 's1',
    label: 'Input',
    activeCls: 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white border-transparent shadow-sm shadow-indigo-600/25',
    inactiveCls: 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/70 hover:bg-indigo-100 dark:hover:bg-indigo-900/60',
  },
  {
    id: 's2',
    label: 'Details',
    activeCls: 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white border-transparent shadow-sm shadow-teal-600/25',
    inactiveCls: 'bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800/70 hover:bg-teal-100 dark:hover:bg-teal-900/60',
  },
  {
    id: 's3',
    label: 'Tax Sheet',
    activeCls: 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-transparent shadow-sm shadow-emerald-600/25',
    inactiveCls: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70 hover:bg-emerald-100 dark:hover:bg-emerald-900/60',
  },
  {
    id: 's4',
    label: 'Next Year',
    activeCls: 'bg-gradient-to-r from-violet-600 to-purple-600 text-white border-transparent shadow-sm shadow-violet-600/25',
    inactiveCls: 'bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-800/70 hover:bg-violet-100 dark:hover:bg-violet-900/60',
  },
  {
    id: 's5',
    label: 'Next Tax',
    activeCls: 'bg-gradient-to-r from-amber-500 to-orange-600 text-white border-transparent shadow-sm shadow-amber-600/25',
    inactiveCls: 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/70 hover:bg-amber-100 dark:hover:bg-amber-900/60',
  },
  {
    id: 's6',
    label: 'Pay Matrix',
    activeCls: 'bg-gradient-to-r from-rose-600 to-pink-600 text-white border-transparent shadow-sm shadow-rose-600/25',
    inactiveCls: 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/70 hover:bg-rose-100 dark:hover:bg-rose-900/60',
  },
];

function loadInitialProfile(): TaxProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSampleProfile();
    const parsed = JSON.parse(raw) as Partial<TaxProfile>;
    const sample = createSampleProfile();
    return {
      ...sample,
      ...parsed,
      hraNo: Array.isArray(parsed.hraNo) && parsed.hraNo.length === 12 ? parsed.hraNo : sample.hraNo,
      rows: Array.isArray(parsed.rows) && parsed.rows.length === 12 ? parsed.rows : sample.rows,
      arrears: Array.isArray(parsed.arrears) ? parsed.arrears : sample.arrears,
    };
  } catch {
    return createSampleProfile();
  }
}

function loadInitialDark(): boolean {
  try {
    return localStorage.getItem(DARK_KEY) === '1';
  } catch {
    return false;
  }
}

function loadInitialDesign(): PrintDesign {
  try {
    return localStorage.getItem(DESIGN_KEY) === 'classic' ? 'classic' : 'modern';
  } catch {
    return 'modern';
  }
}

export default function App() {
  const [profile, setProfile] = useState<TaxProfile>(loadInitialProfile);
  const [activeSheet, setActiveSheet] = useState<SheetId>('s1');
  const [dark, setDark] = useState<boolean>(loadInitialDark);
  const [design, setDesign] = useState<PrintDesign>(loadInitialDesign);
  const [printSettings, setPrintSettings] = useState<PrintSettings>(loadPrintSettings);
  const [defaultDaSettings, setDefaultDaSettings] = useState<DefaultDaSettings>(loadDefaultDaSettings);
  const [defaultDaOpen, setDefaultDaOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [activePrintScope, setActivePrintScope] = useState<PrintScope | null>(null);
  const arrearSeqRef = useRef<number>(100);
  const sheetRefs = useRef<Record<SheetId, HTMLElement | null>>({
    s1: null,
    s2: null,
    s3: null,
    s4: null,
    s5: null,
    s6: null,
  });

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(DARK_KEY, dark ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, [dark]);

  // Persist print design
  useEffect(() => {
    try {
      localStorage.setItem(DESIGN_KEY, design);
    } catch {
      // ignore storage errors
    }
  }, [design]);

  // Persist print settings
  useEffect(() => {
    savePrintSettings(printSettings);
  }, [printSettings]);

  // Persist default DA settings
  useEffect(() => {
    saveDefaultDaSettings(defaultDaSettings);
  }, [defaultDaSettings]);

  // Inject dynamic @page paper size, orientation, and margin rules
  useEffect(() => {
    const dims = getPageDimensions(printSettings.paperSize, printSettings.orientation);
    const { top, right, bottom, left } = printSettings.margins;
    const styleId = 'dynamic-print-page';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `@media print {
      @page { size: ${printSettings.paperSize} ${printSettings.orientation}; margin: 0; }
      .print-sheet {
        width: ${dims.widthMm}mm !important;
        height: ${Math.max(50, dims.heightMm - 1)}mm !important;
        padding: ${top}mm ${right}mm ${bottom}mm ${left}mm !important;
      }
    }`;
  }, [printSettings]);

  // Persist profile data locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore storage errors
    }
  }, [profile]);

  const currentComp = useMemo(() => computeCurrent(profile), [profile]);
  const nextComp = useMemo(() => computeNextYear(profile), [profile]);

  // Scale printable sheets cleanly to fit the selected paper size, orientation, margins, and scale
  const fitPrintSheets = useCallback(
    (scope: PrintScope) => {
      const targetIds = getScopeSheets(scope, activeSheet);
      const dims = getPageDimensions(printSettings.paperSize, printSettings.orientation);
      const { top, right, bottom, left } = printSettings.margins;
      const contentWMm = Math.max(40, dims.widthMm - left - right);
      const contentHMm = Math.max(40, dims.heightMm - top - bottom - 1);

      const mm = 96 / 25.4;
      const maxW = contentWMm * mm;
      const maxH = contentHMm * mm;
      const userScale = Math.max(0.5, Math.min(1.25, printSettings.scale / 100));

      targetIds.forEach((id) => {
        const el = sheetRefs.current[id];
        if (!el) return;
        const paper = el.querySelector('.paper') as HTMLElement | null;
        if (!paper) return;

        // Ensure hidden sheets have layout dimensions while measuring
        const wasHidden = window.getComputedStyle(el).display === 'none';
        if (wasHidden) {
          el.style.display = 'block';
          el.style.position = 'fixed';
          el.style.left = '-9999px';
          el.style.top = '0';
          el.style.width = `${contentWMm}mm`;
          el.style.visibility = 'hidden';
        }

        if (design === 'classic') {
          paper.style.transformOrigin = 'top left';
          paper.style.width = `${contentWMm / userScale}mm`;
          paper.style.minHeight = '0px';
          paper.style.height = 'auto';
          const fitScale = Math.min(
            userScale,
            maxH / Math.max(1, paper.offsetHeight),
            maxW / Math.max(1, paper.scrollWidth)
          );
          const finalScale = Math.max(0.45, fitScale);
          paper.style.width = `${maxW / finalScale}px`;
          paper.style.transform = `scale(${finalScale})`;
        } else {
          paper.style.transformOrigin = 'top left';
          let lo = 0.45;
          let hi = 1.25;
          for (let k = 0; k < 14; k++) {
            const z = (lo + hi) / 2;
            paper.style.width = `${maxW / z}px`;
            paper.style.minHeight = '0px';
            paper.style.height = 'auto';
            if (paper.offsetHeight * z > maxH || paper.scrollWidth > paper.clientWidth + 1) {
              hi = z;
            } else {
              lo = z;
            }
          }
          const finalScale = Math.max(0.45, Math.min(lo, lo * userScale));
          paper.style.width = `${maxW / finalScale}px`;
          paper.style.minHeight = `${maxH / finalScale}px`;
          paper.style.transform = `scale(${finalScale})`;
        }

        if (wasHidden) {
          el.style.display = '';
          el.style.position = '';
          el.style.left = '';
          el.style.top = '';
          el.style.width = '';
          el.style.visibility = '';
        }
      });
    },
    [activeSheet, design, printSettings]
  );

  const clearPrintStyles = useCallback(() => {
    (Object.keys(sheetRefs.current) as SheetId[]).forEach((id) => {
      const el = sheetRefs.current[id];
      if (!el) return;
      el.style.cssText = '';
      const paper = el.querySelector('.paper') as HTMLElement | null;
      if (paper) {
        paper.style.cssText = '';
      }
    });
  }, []);

  // Trigger print flow once activePrintScope renders the target sheets
  useEffect(() => {
    if (!activePrintScope) return;

    const handleAfterPrint = () => {
      clearPrintStyles();
      setActivePrintScope(null);
    };

    window.addEventListener('afterprint', handleAfterPrint);
    const rafId = window.requestAnimationFrame(() => {
      fitPrintSheets(activePrintScope);
      window.print();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, [activePrintScope, fitPrintSheets, clearPrintStyles]);

  // Also handle browser Ctrl+P directly
  useEffect(() => {
    const onBeforePrint = () => {
      if (!activePrintScope) {
        fitPrintSheets('current');
      }
    };
    const onAfterPrint = () => {
      clearPrintStyles();
    };
    window.addEventListener('beforeprint', onBeforePrint);
    window.addEventListener('afterprint', onAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', onBeforePrint);
      window.removeEventListener('afterprint', onAfterPrint);
    };
  }, [activePrintScope, fitPrintSheets, clearPrintStyles]);

  const openPrintSettings = useCallback((scope?: PrintScope) => {
    if (scope) {
      setPrintSettings((prev) => ({ ...prev, scope }));
    }
    setSettingsOpen(true);
  }, []);

  const executePrint = useCallback(() => {
    setSettingsOpen(false);
    setActivePrintScope(printSettings.scope);
  }, [printSettings.scope]);

  const handleFieldChange = useCallback(
    <K extends keyof TaxProfile>(key: K, value: TaxProfile[K]) => {
      setProfile((prev) => {
        const next: TaxProfile = { ...prev, [key]: value };

        if (key === 'fy' && typeof value === 'string') {
          const y = parseInt(value, 10);
          if (y > 2000) {
            next.ay = `${y + 1}/${String(y + 2).slice(2)}`;
          }
        } else if (key === 'reg') {
          next.std = value === 'new' ? 75000 : 50000;
        } else if (key === 'gpf' || key === 'inc' || key === 'incM') {
          next.rows = applyGPF(prev.rows, next.gpf, next.incM, next.inc);
        } else if (key === 'hraPct' || key === 'hraYes') {
          next.rows = recomputeHRA(prev.rows, next.hraPct, next.hraYes, next.hraNo, next.hraC);
        } else if (key === 'itInst') {
          const inst = Number(value) || 0;
          next.rows = prev.rows.map((r, i) => (i < 11 ? { ...r, it: inst } : r));
        } else if (key === 'pen') {
          const cleared = prev.rows.map((r) => ({ ...r, cm: false }));
          next.rows = applyGPF(cleared, next.gpf, next.incM, next.inc);
          next.arrears = prev.arrears.map((a) => ({ ...a, cpfOverride: null }));
        }

        return next;
      });
    },
    []
  );

  const handleSalaryChange = useCallback(
    (index: number, field: keyof SalaryRow, value: number | string) => {
      if (field === 'da' && defaultDaSettings.enabled && defaultDaSettings.locked) {
        return;
      }
      setProfile((prev) => {
        const rows = prev.rows.map((r) => ({ ...r }));
        const num = typeof value === 'number' ? value : value === '' ? 0 : Number(value) || 0;
        const isManualCpf = field === 'cpf' && String(value) !== '';

        if (field === 'cpf') {
          rows[index].cpf = num;
          rows[index].cm = isManualCpf;
        } else if (field !== 'cm') {
          rows[index][field] = num;
        }

        if (
          prev.cascade &&
          (field === 'b' || field === 'da' || field === 'it' || field === 'cpf' || field === 'pt')
        ) {
          for (let j = index + 1; j < 12; j++) {
            if (field === 'cpf') {
              rows[j].cpf = rows[index].cpf;
              rows[j].cm = rows[index].cm;
            } else {
              rows[j][field] = rows[index][field];
            }
          }
        }

        const updatedRows =
          field === 'b'
            ? recomputeHRA(rows, prev.hraPct, prev.hraYes, prev.hraNo, prev.hraC)
            : rows;

        return { ...prev, rows: updatedRows };
      });
    },
    [defaultDaSettings.enabled, defaultDaSettings.locked]
  );

  const handleHraMonthToggle = useCallback((index: number, checked: boolean) => {
    setProfile((prev) => {
      const hraNo = [...prev.hraNo];
      hraNo[index] = checked;
      const rows = recomputeHRA(prev.rows, prev.hraPct, prev.hraYes, hraNo, prev.hraC);
      return { ...prev, hraNo, rows };
    });
  }, []);

  const handleHraCollectChange = useCallback((monthIndex: number) => {
    setProfile((prev) => {
      const rows = recomputeHRA(prev.rows, prev.hraPct, prev.hraYes, prev.hraNo, monthIndex);
      return { ...prev, hraC: monthIndex, rows };
    });
  }, []);

  const handleArrearChange = useCallback(
    (
      id: string,
      patch: { label?: string; daAmount?: number; gross?: number; cpfOverride?: number | null }
    ) => {
      setProfile((prev) => {
        const isNPS = prev.pen.startsWith('NPS');
        return {
          ...prev,
          arrears: prev.arrears.map((a) => {
            if (a.id !== id) return a;
            const next = { ...a };
            if (patch.label !== undefined) {
              next.label = patch.label;
            }
            if (patch.daAmount !== undefined) {
              next.daAmount = patch.daAmount;
              next.grossOverride = null;
              if (isNPS && patch.cpfOverride === undefined) {
                next.cpfOverride = null;
              }
            } else if (patch.gross !== undefined) {
              next.grossOverride = patch.gross;
              next.daAmount = getArrearDaFromGross(patch.gross);
              if (isNPS && patch.cpfOverride === undefined) {
                next.cpfOverride = null;
              }
            }
            if (patch.cpfOverride !== undefined) {
              next.cpfOverride = patch.cpfOverride;
            }
            return next;
          }),
        };
      });
    },
    []
  );

  const handleAddArrear = useCallback(() => {
    arrearSeqRef.current += 1;
    const newId = `arr-${arrearSeqRef.current}`;
    setProfile((prev) => ({
      ...prev,
      arrears: [
        ...prev.arrears,
        {
          id: newId,
          label: `Arrear ${prev.arrears.length + 1}`,
          daAmount: 0,
          grossOverride: null,
          cpfOverride: null,
        },
      ],
    }));
  }, []);

  const handleRemoveArrear = useCallback((id: string) => {
    setProfile((prev) => ({
      ...prev,
      arrears: prev.arrears.filter((a) => a.id !== id),
    }));
  }, []);

  const handleProjectionChange = useCallback(
    (patch: Partial<Pick<TaxProfile, 'nb' | 'nd' | 'im' | 'ia'>>) => {
      setProfile((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleSaveDefaultDa = useCallback((next: DefaultDaSettings) => {
    setDefaultDaSettings(next);
    setDefaultDaOpen(false);
    if (next.enabled) {
      setProfile((prev) => ({
        ...prev,
        rows: applyDefaultDaToRows(prev.rows, next.rates),
      }));
    }
  }, []);

  const handleReset = useCallback(() => {
    const sample = createSampleProfile();
    if (defaultDaSettings.enabled) {
      sample.rows = applyDefaultDaToRows(sample.rows, defaultDaSettings.rates);
    }
    setProfile(sample);
  }, [defaultDaSettings.enabled, defaultDaSettings.rates]);

  const sheetClass = (id: SheetId): string => {
    const isVisibleOnScreen = activeSheet === id;
    const effectiveScope: PrintScope = activePrintScope ?? 'current';
    const targetIds = getScopeSheets(effectiveScope, activeSheet);
    const shouldPrint = targetIds.includes(id);
    const needsBreak = shouldPrint && targetIds.indexOf(id) > 0;

    if (shouldPrint) {
      return `${isVisibleOnScreen ? 'block' : 'hidden print:block'} print-sheet${
        needsBreak ? ' page-break' : ''
      }`;
    }
    return isVisibleOnScreen ? 'block no-print' : 'hidden no-print';
  };

  return (
    <div
      className={`min-h-screen text-slate-900 dark:text-slate-100 transition-colors ${
        design === 'classic' ? 'classic-mode' : ''
      } ${printSettings.colorMode === 'bw' ? 'bw-print' : ''}`}
    >
      {/* Top Navigation Bar — Vibrant accent line + 3-Zone Contract */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md shadow-xs">
        <div className="h-[3px] w-full bg-gradient-to-r from-indigo-600 via-blue-500 to-teal-500" />
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 h-14">
          <button
            type="button"
            onClick={() => setActiveSheet('s1')}
            className="inline-flex items-center gap-2 text-sm sm:text-base font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 via-blue-600 to-teal-500 text-white shadow-sm shrink-0">
              <Calculator className="h-4 w-4" />
            </span>
            <span>INCOME TAX CALCULATOR</span>
          </button>

          <nav aria-label="Sheets" className="hidden lg:flex items-center gap-1.5 text-xs font-bold">
            {TABS.map((t) => {
              const active = activeSheet === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveSheet(t.id)}
                  className={`px-3 py-1.5 rounded-lg border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? t.activeCls : t.inactiveCls
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => openPrintSettings('p23')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 px-3.5 py-2 text-xs font-bold text-white shadow-sm shadow-rose-600/25 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/50"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>Export PDF</span>
            </button>
          </div>
        </div>

        {/* Mobile & tablet single-row scrollable tab strip */}
        <nav
          aria-label="Sheets mobile"
          className="flex lg:hidden items-center gap-1.5 overflow-x-auto px-3 pb-2.5 pt-1.5 border-t border-slate-100 dark:border-slate-800/80"
        >
          {TABS.map((t) => {
            const active = activeSheet === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveSheet(t.id)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active ? t.activeCls : t.inactiveCls
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Vibrant KPI Cards + Workspace Controls (hidden on print) */}
      <div className="no-print border-b border-slate-200/70 dark:border-slate-800/70 bg-white/60 dark:bg-slate-900/40 backdrop-blur-xs">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Gross Income */}
            <div className="rounded-xl border border-blue-200/80 dark:border-blue-900/60 bg-gradient-to-br from-blue-50 via-white to-indigo-50/70 dark:from-blue-950/60 dark:via-slate-900 dark:to-indigo-950/40 p-4 shadow-xs flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                  Gross Income
                </p>
                <p className="mt-1 text-xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                  {fmtRupee(currentComp.gross)}
                </p>
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm">
                <Wallet className="h-4.5 w-4.5" />
              </div>
            </div>

            {/* Taxable Income */}
            <div className="rounded-xl border border-violet-200/80 dark:border-violet-900/60 bg-gradient-to-br from-violet-50 via-white to-purple-50/70 dark:from-violet-950/60 dark:via-slate-900 dark:to-purple-950/40 p-4 shadow-xs flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-violet-700 dark:text-violet-300">
                  Taxable Income
                </p>
                <p className="mt-1 text-xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                  {fmtRupee(currentComp.activeTaxable)}
                </p>
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-purple-600 text-white shadow-sm">
                <Calculator className="h-4.5 w-4.5" />
              </div>
            </div>

            {/* Net Tax Payable */}
            <div
              className={`rounded-xl border p-4 shadow-xs flex items-start justify-between gap-3 ${
                currentComp.activeTax.total > 0
                  ? 'border-amber-200/80 dark:border-amber-900/60 bg-gradient-to-br from-amber-50 via-white to-orange-50/70 dark:from-amber-950/50 dark:via-slate-900 dark:to-orange-950/35'
                  : 'border-emerald-200/80 dark:border-emerald-900/60 bg-gradient-to-br from-emerald-50 via-white to-teal-50/70 dark:from-emerald-950/50 dark:via-slate-900 dark:to-teal-950/35'
              }`}
            >
              <div>
                <p
                  className={`text-xs font-semibold ${
                    currentComp.activeTax.total > 0
                      ? 'text-amber-700 dark:text-amber-300'
                      : 'text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  Net Tax Payable
                </p>
                <p
                  className={`mt-1 text-xl font-extrabold font-mono tabular-nums ${
                    currentComp.activeTax.total > 0
                      ? 'text-amber-900 dark:text-amber-200'
                      : 'text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {currentComp.activeTax.total ? fmtRupee(currentComp.activeTax.total) : 'NIL'}
                </p>
              </div>
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white shadow-sm ${
                  currentComp.activeTax.total > 0
                    ? 'bg-gradient-to-br from-amber-500 to-orange-600'
                    : 'bg-gradient-to-br from-emerald-500 to-teal-600'
                }`}
              >
                <BadgeCheck className="h-4.5 w-4.5" />
              </div>
            </div>

            {/* Active Regime & Balance / Refund */}
            <div
              className={`rounded-xl border p-4 shadow-xs flex items-start justify-between gap-3 ${
                currentComp.refund > 0
                  ? 'border-emerald-300/90 dark:border-emerald-800/70 bg-gradient-to-br from-emerald-50 via-white to-teal-50/80 dark:from-emerald-950/60 dark:via-slate-900 dark:to-teal-950/40'
                  : 'border-teal-200/80 dark:border-teal-900/60 bg-gradient-to-br from-teal-50 via-white to-cyan-50/70 dark:from-teal-950/60 dark:via-slate-900 dark:to-cyan-950/40'
              }`}
            >
              <div>
                <p
                  className={`text-xs font-semibold ${
                    currentComp.refund > 0
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-teal-700 dark:text-teal-300'
                  }`}
                >
                  {currentComp.refund > 0
                    ? 'Active Regime & Refund'
                    : 'Active Regime & Balance'}
                </p>
                <p className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white leading-7">
                  {currentComp.activeRegime === 'new' ? 'New Regime' : 'Old Regime'}
                  <span className="text-slate-400 dark:text-slate-500 mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  {currentComp.refund > 0 ? (
                    <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-300">
                      Refund: {fmtRupee(currentComp.refund)}
                    </span>
                  ) : (
                    <span className="font-mono tabular-nums text-teal-700 dark:text-teal-300">
                      Feb: {currentComp.balanceToPay ? fmtRupee(currentComp.balanceToPay) : 'NIL'}
                    </span>
                  )}
                </p>
              </div>
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white shadow-sm ${
                  currentComp.refund > 0
                    ? 'bg-gradient-to-br from-emerald-600 to-teal-600'
                    : 'bg-gradient-to-br from-teal-600 to-cyan-600'
                }`}
              >
                <ShieldCheck className="h-4.5 w-4.5" />
              </div>
            </div>
          </div>

          {/* Colorful Workspace Action Toolbar */}
          <div className="mt-4 pt-3.5 border-t border-slate-200/70 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setDark((d) => !d)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
              >
                {dark ? (
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-indigo-600" />
                )}
                <span>{dark ? 'Light mode' : 'Dark mode'}</span>
              </button>

              <select
                aria-label="Choose sheet and print design"
                value={
                  design === 'classic'
                    ? 'classic'
                    : printSettings.colorMode === 'bw'
                      ? 'modern-bw'
                      : 'modern-color'
                }
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'classic') {
                    setDesign('classic');
                  } else if (val === 'modern-bw') {
                    setDesign('modern');
                    setPrintSettings((prev) => ({ ...prev, colorMode: 'bw' }));
                  } else {
                    setDesign('modern');
                    setPrintSettings((prev) => ({ ...prev, colorMode: 'color' }));
                  }
                }}
                className="rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/50 px-3 py-1.5 text-xs font-semibold text-indigo-900 dark:text-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/35 cursor-pointer"
              >
                <option value="modern-color">Design: Modern (Color)</option>
                <option value="modern-bw">Design: Modern (Black & White)</option>
                <option value="classic">Design: Classic Excel</option>
              </select>

              {design === 'modern' && (
                <button
                  type="button"
                  onClick={() =>
                    setPrintSettings((prev) => ({
                      ...prev,
                      colorMode: prev.colorMode === 'bw' ? 'color' : 'bw',
                    }))
                  }
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-2xs ${
                    printSettings.colorMode === 'bw'
                      ? 'border-slate-900 bg-slate-900 text-white hover:bg-slate-800 dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                  title="Switch Modern sheets between Color and Black & White"
                >
                  <Contrast className="h-3.5 w-3.5" />
                  <span>
                    {printSettings.colorMode === 'bw' ? 'Black & White: ON' : 'Modern B&W'}
                  </span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => openPrintSettings()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Print Settings</span>
              </button>

              <button
                type="button"
                onClick={() => openPrintSettings('p45')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileDown className="h-3.5 w-3.5" />
                <span>Next-Year PDF</span>
              </button>

              <button
                type="button"
                onClick={() => openPrintSettings('current')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Sheet</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 dark:border-rose-900/80 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Sample</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-6 print:max-w-none print:p-0">
        {/* Sheet 1: Input */}
        <section
          id="s1"
          ref={(el) => {
            sheetRefs.current.s1 = el;
          }}
          className={sheetClass('s1')}
        >
          <InputSheet
            profile={profile}
            comp={currentComp}
            onFieldChange={handleFieldChange}
            onSalaryChange={handleSalaryChange}
            onHraMonthToggle={handleHraMonthToggle}
            onHraCollectChange={handleHraCollectChange}
            onArrearChange={handleArrearChange}
            onAddArrear={handleAddArrear}
            onRemoveArrear={handleRemoveArrear}
            defaultDaEnabled={defaultDaSettings.enabled}
            defaultDaLocked={defaultDaSettings.locked}
            onOpenDefaultDa={() => setDefaultDaOpen(true)}
          />
        </section>

        {/* Sheet 2: Detail Particulars */}
        <section
          id="s2"
          ref={(el) => {
            sheetRefs.current.s2 = el;
          }}
          className={sheetClass('s2')}
        >
          <DetailParticularsSheet
            profile={profile}
            design={design}
            months={currentComp.months}
            arrears={currentComp.arrears}
            totals={currentComp.totals}
            nav={currentComp.nav}
            hpNet={currentComp.hpNet}
            fyLabel={profile.fy}
          />
        </section>

        {/* Sheet 3: Tax Computation */}
        <section
          id="s3"
          ref={(el) => {
            sheetRefs.current.s3 = el;
          }}
          className={sheetClass('s3')}
        >
          <TaxComputationSheet
            profile={profile}
            design={design}
            totals={currentComp.totals}
            gross={currentComp.gross}
            hpNet={currentComp.hpNet}
            c80={currentComp.c80}
            hraEx={currentComp.hraEx}
            activeRegime={currentComp.activeRegime}
            activeStd={currentComp.activeStd}
            activeTaxable={currentComp.activeTaxable}
            activeTax={currentComp.activeTax}
            relief={profile.relief}
          />
        </section>

        {/* Sheet 4: Next Year Detail */}
        <section
          id="s4"
          ref={(el) => {
            sheetRefs.current.s4 = el;
          }}
          className={sheetClass('s4')}
        >
          <DetailParticularsSheet
            profile={profile}
            design={design}
            months={nextComp.months}
            arrears={[]}
            totals={nextComp.totals}
            nav={nextComp.nav}
            hpNet={nextComp.hpNet}
            isNextYear
            fyLabel={nextComp.fyN}
            onProjectionChange={handleProjectionChange}
          />
        </section>

        {/* Sheet 5: Next Year Tax */}
        <section
          id="s5"
          ref={(el) => {
            sheetRefs.current.s5 = el;
          }}
          className={sheetClass('s5')}
        >
          <TaxComputationSheet
            profile={profile}
            design={design}
            totals={nextComp.totals}
            gross={nextComp.gross}
            hpNet={nextComp.hpNet}
            c80={nextComp.c80}
            hraEx={nextComp.hraEx}
            activeRegime={nextComp.activeRegime}
            activeStd={nextComp.activeStd}
            activeTaxable={nextComp.activeTaxable}
            activeTax={nextComp.activeTax}
            relief={0}
            isNextYear
            nextYearLabel={nextComp.fyN}
          />
        </section>

        {/* Sheet 6: 7th Pay Matrix of Odisha Reference */}
        <section
          id="s6"
          ref={(el) => {
            sheetRefs.current.s6 = el;
          }}
          className={activeSheet === 's6' ? 'block no-print' : 'hidden no-print'}
        >
          <PayMatrixSheet currentBasic={profile.rows[11]?.b} />
        </section>
      </main>

      <DeveloperFooter />

      <PrintSettingsModal
        open={settingsOpen}
        settings={printSettings}
        design={design}
        activeSheet={activeSheet}
        onChange={setPrintSettings}
        onDesignChange={setDesign}
        onClose={() => setSettingsOpen(false)}
        onPrint={executePrint}
      />

      <DefaultDaModal
        open={defaultDaOpen}
        fy={profile.fy}
        settings={defaultDaSettings}
        currentRowRates={profile.rows.map((r) => r.da)}
        onSave={handleSaveDefaultDa}
        onClose={() => setDefaultDaOpen(false)}
      />

      <OfflineIndicator />
    </div>
  );
}
