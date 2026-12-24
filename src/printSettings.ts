import type { SheetId } from './tax';

export type PaperSize = 'A4' | 'Legal' | 'Letter' | 'A5';
export type PageOrientation = 'portrait' | 'landscape';
export type ColorMode = 'color' | 'bw';
export type MarginPreset = 'default' | 'narrow' | 'normal' | 'wide' | 'none' | 'custom';
export type PrintScope = 'p23' | 'p45' | 'current' | 's2' | 's3' | 's4' | 's5';

export interface PageMargins {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface PrintSettings {
  scope: PrintScope;
  paperSize: PaperSize;
  orientation: PageOrientation;
  colorMode: ColorMode;
  marginPreset: MarginPreset;
  margins: PageMargins;
  scale: number; // 70 - 110 (%)
}

export interface PaperDimension {
  label: PaperSize;
  widthMm: number;
  heightMm: number;
}

export const PAPER_DIMENSIONS: Record<PaperSize, PaperDimension> = {
  A4: { label: 'A4', widthMm: 210, heightMm: 297 },
  Legal: { label: 'Legal', widthMm: 216, heightMm: 356 },
  Letter: { label: 'Letter', widthMm: 216, heightMm: 279 },
  A5: { label: 'A5', widthMm: 148, heightMm: 210 },
};

export const MARGIN_PRESETS: Array<{
  id: Exclude<MarginPreset, 'custom'>;
  label: string;
  value: number;
}> = [
  { id: 'default', label: 'Default (6 mm)', value: 6 },
  { id: 'narrow', label: 'Narrow (4 mm)', value: 4 },
  { id: 'normal', label: 'Normal (10 mm)', value: 10 },
  { id: 'wide', label: 'Wide (15 mm)', value: 15 },
  { id: 'none', label: 'None (0 mm)', value: 0 },
];

export const PRINT_SCOPES: Array<{ id: PrintScope; label: string }> = [
  { id: 'p23', label: '2-Page PDF (Sheet 2 + Sheet 3 — Current FY)' },
  { id: 'p45', label: '2-Page PDF (Sheet 4 + Sheet 5 — Next FY Projection)' },
  { id: 'current', label: 'Current Sheet Only' },
  { id: 's2', label: 'Sheet 2: Detail Particulars (Current FY)' },
  { id: 's3', label: 'Sheet 3: Tax Computation (Current FY)' },
  { id: 's4', label: 'Sheet 4: Next Year Detail' },
  { id: 's5', label: 'Sheet 5: Next Year Tax' },
];

export const DEFAULT_PRINT_SETTINGS: PrintSettings = {
  scope: 'p23',
  paperSize: 'A4',
  orientation: 'portrait',
  colorMode: 'color',
  marginPreset: 'default',
  margins: { top: 6, right: 6, bottom: 6, left: 6 },
  scale: 100,
};

const PRINT_SETTINGS_KEY = 'itc_print_settings_v1';

export function getPageDimensions(
  paperSize: PaperSize,
  orientation: PageOrientation
): { widthMm: number; heightMm: number } {
  const base = PAPER_DIMENSIONS[paperSize];
  return orientation === 'landscape'
    ? { widthMm: base.heightMm, heightMm: base.widthMm }
    : { widthMm: base.widthMm, heightMm: base.heightMm };
}

export function getScopeSheets(scope: PrintScope, activeSheet: SheetId): SheetId[] {
  switch (scope) {
    case 'p23':
      return ['s2', 's3'];
    case 'p45':
      return ['s4', 's5'];
    case 's2':
      return ['s2'];
    case 's3':
      return ['s3'];
    case 's4':
      return ['s4'];
    case 's5':
      return ['s5'];
    case 'current':
    default:
      return [activeSheet];
  }
}

export function loadPrintSettings(): PrintSettings {
  try {
    const raw = localStorage.getItem(PRINT_SETTINGS_KEY);
    if (!raw) return DEFAULT_PRINT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PrintSettings>;
    return {
      ...DEFAULT_PRINT_SETTINGS,
      ...parsed,
      margins: {
        ...DEFAULT_PRINT_SETTINGS.margins,
        ...(parsed.margins || {}),
      },
    };
  } catch {
    return DEFAULT_PRINT_SETTINGS;
  }
}

export function savePrintSettings(settings: PrintSettings): void {
  try {
    localStorage.setItem(PRINT_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}
