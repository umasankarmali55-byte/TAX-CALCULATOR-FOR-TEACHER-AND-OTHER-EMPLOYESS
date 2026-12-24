import { useEffect } from 'react';
import { FileText, Maximize2, Printer, SlidersHorizontal, X } from 'lucide-react';
import type { PrintDesign, SheetId } from '../tax';
import {
  getPageDimensions,
  getScopeSheets,
  MARGIN_PRESETS,
  MarginPreset,
  PageMargins,
  PageOrientation,
  PAPER_DIMENSIONS,
  PaperSize,
  PRINT_SCOPES,
  PrintScope,
  PrintSettings,
} from '../printSettings';

interface PrintSettingsModalProps {
  open: boolean;
  settings: PrintSettings;
  design: PrintDesign;
  activeSheet: SheetId;
  onChange: (next: PrintSettings) => void;
  onDesignChange: (next: PrintDesign) => void;
  onClose: () => void;
  onPrint: () => void;
}

const PAPER_ORDER: PaperSize[] = ['A4', 'Legal', 'Letter', 'A5'];

export function PrintSettingsModal({
  open,
  settings,
  design,
  activeSheet,
  onChange,
  onDesignChange,
  onClose,
  onPrint,
}: PrintSettingsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const dims = getPageDimensions(settings.paperSize, settings.orientation);
  const pages = getScopeSheets(settings.scope, activeSheet).length;
  const isClassic = design === 'classic';
  const isBW = settings.colorMode === 'bw';

  const setMarginPreset = (preset: MarginPreset, val?: number) => {
    if (preset === 'custom') {
      onChange({ ...settings, marginPreset: 'custom' });
      return;
    }
    const mm = val ?? 6;
    onChange({
      ...settings,
      marginPreset: preset,
      margins: { top: mm, right: mm, bottom: mm, left: mm },
    });
  };

  const setSingleMargin = (side: keyof PageMargins, raw: string) => {
    const parsed = Math.max(0, Math.min(40, Number(raw) || 0));
    onChange({
      ...settings,
      marginPreset: 'custom',
      margins: {
        ...settings.margins,
        [side]: parsed,
      },
    });
  };

  // Dynamic miniature page preview geometry
  const aspect = dims.widthMm / dims.heightMm;
  const maxPreviewW = 190;
  const maxPreviewH = 220;
  let previewW = maxPreviewW;
  let previewH = previewW / aspect;
  if (previewH > maxPreviewH) {
    previewH = maxPreviewH;
    previewW = previewH * aspect;
  }

  const pxPerMm = previewW / dims.widthMm;
  const padTop = Math.max(2, settings.margins.top * pxPerMm);
  const padRight = Math.max(2, settings.margins.right * pxPerMm);
  const padBottom = Math.max(2, settings.margins.bottom * pxPerMm);
  const padLeft = Math.max(2, settings.margins.left * pxPerMm);
  const contentScale = settings.scale / 100;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-[2px] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-settings-title"
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0d1629] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0a1a35]">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 text-amber-500">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="print-settings-title"
                className="text-base font-bold tracking-tight text-slate-900 dark:text-white"
              >
                Print & PDF Settings
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Configure paper size, orientation, margins, and print mode before exporting
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close print settings"
            className="rounded-md p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(260px,0.9fr)] gap-6 items-stretch">
            {/* Left controls */}
            <div className="space-y-5">
              {/* Sheets to Print / Export */}
              <div>
                <label
                  htmlFor="ps-scope"
                  className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                >
                  Sheets to Print / Export
                </label>
                <select
                  id="ps-scope"
                  value={settings.scope}
                  onChange={(e) =>
                    onChange({ ...settings, scope: e.target.value as PrintScope })
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#091224] px-3 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 cursor-pointer"
                >
                  {PRINT_SCOPES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Paper Size */}
              <div>
                <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  Paper Size
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {PAPER_ORDER.map((size) => {
                    const p = PAPER_DIMENSIONS[size];
                    const active = settings.paperSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => onChange({ ...settings, paperSize: size })}
                        className={`rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-950 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-white'
                            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111c32] text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500'
                        }`}
                      >
                        <div className="text-sm font-bold leading-tight">{p.label}</div>
                        <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
                          {p.widthMm} × {p.heightMm} mm
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Page Orientation & Print Mode */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                    Page Orientation
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['portrait', 'landscape'] as PageOrientation[]).map((orient) => {
                      const active = settings.orientation === orient;
                      return (
                        <button
                          key={orient}
                          type="button"
                          onClick={() => onChange({ ...settings, orientation: orient })}
                          className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'border-teal-600 bg-teal-50 text-teal-900 dark:border-teal-400 dark:bg-teal-950/50 dark:text-teal-200'
                              : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111c32] text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`inline-block border-[1.5px] border-current rounded-[2px] ${
                              orient === 'portrait' ? 'w-2.5 h-3.5' : 'w-3.5 h-2.5'
                            }`}
                          />
                          <span>{orient === 'portrait' ? 'Portrait' : 'Landscape'}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                    Print Mode
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onChange({ ...settings, colorMode: 'color' })}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        settings.colorMode === 'color'
                          ? 'border-amber-500 bg-amber-50 text-amber-900 dark:border-amber-400 dark:bg-amber-950/40 dark:text-amber-200'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111c32] text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500'
                      }`}
                    >
                      Color / Shaded
                    </button>
                    <button
                      type="button"
                      onClick={() => onChange({ ...settings, colorMode: 'bw' })}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        settings.colorMode === 'bw'
                          ? 'border-slate-700 bg-slate-200 text-slate-900 dark:border-slate-300 dark:bg-slate-800 dark:text-white'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111c32] text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500'
                      }`}
                    >
                      Black & White
                    </button>
                  </div>
                </div>
              </div>

              {/* Sheet Layout Mode */}
              <div>
                <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  Sheet Layout Mode
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onDesignChange('modern')}
                    className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      design === 'modern'
                        ? 'border-blue-600 bg-blue-50 text-blue-950 dark:border-blue-400 dark:bg-blue-950/50 dark:text-white'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111c32] text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                  >
                    <div className="text-xs font-bold">Modern Format</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      FY/AY header boxes (Color or B&W)
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDesignChange('classic')}
                    className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      design === 'classic'
                        ? 'border-blue-600 bg-blue-50 text-blue-950 dark:border-blue-400 dark:bg-blue-950/50 dark:text-white'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111c32] text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                  >
                    <div className="text-xs font-bold">Classic Excel Format</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Bold plain 2-row heading (1-13)
                    </div>
                  </button>
                </div>
              </div>

              {/* Margins (mm) */}
              <div>
                <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  Margins (mm)
                </span>
                <div className="flex flex-wrap gap-2 mb-3">
                  {MARGIN_PRESETS.map((preset) => {
                    const active = settings.marginPreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setMarginPreset(preset.id, preset.value)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111c32] text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setMarginPreset('custom')}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      settings.marginPreset === 'custom'
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111c32] text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                  >
                    Custom
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-2.5">
                  {(['top', 'right', 'bottom', 'left'] as Array<keyof PageMargins>).map((side) => (
                    <label key={side} className="block">
                      <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1 capitalize">
                        {side} (mm)
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={40}
                        step={1}
                        value={settings.margins[side]}
                        onChange={(e) => setSingleMargin(side, e.target.value)}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#091224] px-2.5 py-2 text-center text-sm font-mono font-semibold tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Content Scale */}
              <div>
                <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                    <Maximize2 className="h-3.5 w-3.5 text-indigo-500" />
                    <span>Content Scale</span>
                  </span>
                  <span className="font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                    {settings.scale}%
                  </span>
                </div>
                <input
                  type="range"
                  min={70}
                  max={110}
                  step={1}
                  value={settings.scale}
                  onChange={(e) =>
                    onChange({ ...settings, scale: Number(e.target.value) || 100 })
                  }
                  className="w-full accent-indigo-600 cursor-pointer"
                />
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  <span>70% (Compact)</span>
                  <span>100% (Actual)</span>
                  <span>110% (Larger)</span>
                </div>
              </div>
            </div>

            {/* Right Live Page Layout Preview */}
            <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] p-5 flex flex-col">
              <div className="text-center mb-4">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                  <FileText className="h-3.5 w-3.5 text-indigo-500" />
                  <span>Page Layout Preview</span>
                </div>
                <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-1">
                  {settings.paperSize} · {settings.orientation === 'portrait' ? 'Portrait' : 'Landscape'} ({dims.widthMm} × {dims.heightMm} mm)
                </p>
              </div>

              <div className="flex-1 flex items-center justify-center min-h-[240px] py-2">
                <div
                  className="bg-white border border-slate-300 dark:border-slate-500 shadow-lg transition-all duration-150 flex flex-col overflow-hidden"
                  style={{
                    width: `${previewW}px`,
                    height: `${previewH}px`,
                    padding: `${padTop}px ${padRight}px ${padBottom}px ${padLeft}px`,
                  }}
                >
                  <div
                    className={`flex-1 flex flex-col justify-between overflow-hidden ${
                      isClassic ? '' : 'border border-slate-300 p-1.5'
                    }`}
                    style={{
                      transform: `scale(${Math.min(1, Math.max(0.7, contentScale))})`,
                      transformOrigin: 'top center',
                    }}
                  >
                    {isClassic ? (
                      <>
                        <div>
                          <div className="h-2.5 w-3/4 mx-auto bg-slate-900 rounded-[1px] mb-1" />
                          <div className="border-b-[2px] border-double border-slate-900 mb-2" />
                          <div className="space-y-1">
                            <div className="h-1.5 w-full border-y border-slate-800 bg-slate-200/70" />
                            {Array.from({ length: 9 }).map((_, idx) => (
                              <div
                                key={idx}
                                className="h-1.5 w-full border-b border-dashed border-slate-500"
                              />
                            ))}
                            <div className="h-2 w-full border-y-[2px] border-double border-slate-900" />
                          </div>
                        </div>
                        <div className="space-y-1 pt-2">
                          <div className="h-1.5 w-full border-b border-slate-700" />
                          <div className="h-1.5 w-full border-b border-slate-700" />
                          <div className="h-1.5 w-full border-b border-slate-700" />
                        </div>
                        <div className="h-1.5 w-1/4 mx-auto bg-slate-900 mt-2" />
                      </>
                    ) : (
                      <>
                        <div>
                          <div
                            className={`mb-1.5 p-1 ${
                              isBW
                                ? 'border-[1.5px] border-black bg-white rounded-[2px]'
                                : 'bg-gradient-to-r from-indigo-900 via-blue-700 to-teal-700 rounded-[2px]'
                            }`}
                          >
                            <div
                              className={`h-1.5 w-2/3 mx-auto rounded-[1px] mb-1 ${
                                isBW ? 'bg-black' : 'bg-white'
                              }`}
                            />
                            <div
                              className={`grid grid-cols-4 gap-0.5 p-0.5 border ${
                                isBW
                                  ? 'border-black bg-white'
                                  : 'border-white/35 bg-white/15'
                              }`}
                            >
                              {Array.from({ length: 4 }).map((_, idx) => (
                                <div
                                  key={idx}
                                  className={`h-1.5 ${
                                    isBW ? 'border-r last:border-r-0 border-black' : 'bg-white/40'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <div className="space-y-1">
                            {Array.from({ length: 8 }).map((_, idx) => (
                              <div
                                key={idx}
                                className={`h-1.5 w-full rounded-[1px] ${
                                  isBW
                                    ? 'bg-white border-b border-dotted border-black'
                                    : idx % 2 === 0
                                      ? 'bg-slate-200/90'
                                      : 'bg-indigo-50'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <div
                          className={`h-2 w-1/3 mx-auto rounded-[1px] mt-2 ${
                            isBW ? 'bg-white border-b-2 border-black' : 'bg-teal-700'
                          }`}
                        />
                      </>
                    )}
                  </div>
                </div>
              </div>

              <dl className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Pages</dt>
                  <dd className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                    {pages} {pages === 1 ? 'Page' : 'Pages'}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Design</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">
                    {isClassic ? 'Classic Excel' : 'Modern'}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Color Mode</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">
                    {isBW ? 'Black & White' : 'Color / Shaded'}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Margins</dt>
                  <dd className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                    {settings.margins.top}/{settings.margins.right}/{settings.margins.bottom}/{settings.margins.left} mm
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500 dark:text-slate-400">Scale</dt>
                  <dd className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                    {settings.scale}%
                  </dd>
                </div>
              </dl>
            </aside>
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
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print / Export PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
}
