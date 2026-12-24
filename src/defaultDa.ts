import type { SalaryRow } from './tax';

export interface DefaultDaSettings {
  enabled: boolean;
  locked: boolean;
  rates: number[]; // 12 entries: index 0 = Mar ... index 11 = Feb
}

export const BUILT_IN_DA_RATES: number[] = [
  53, 55, 55, 55, 55, 55, 55, 58, 58, 58, 58, 58,
];

export const DEFAULT_DA_SETTINGS: DefaultDaSettings = {
  enabled: false,
  locked: true,
  rates: [...BUILT_IN_DA_RATES],
};

const DEFAULT_DA_KEY = 'itc_default_da_v1';

export function loadDefaultDaSettings(): DefaultDaSettings {
  try {
    const raw = localStorage.getItem(DEFAULT_DA_KEY);
    if (!raw) return { ...DEFAULT_DA_SETTINGS, rates: [...BUILT_IN_DA_RATES] };
    const parsed = JSON.parse(raw) as Partial<DefaultDaSettings>;
    const rates =
      Array.isArray(parsed.rates) && parsed.rates.length === 12
        ? parsed.rates.map((v, i) => {
            const n = Number(v);
            return Number.isFinite(n) && n >= 0 ? n : BUILT_IN_DA_RATES[i];
          })
        : [...BUILT_IN_DA_RATES];
    return {
      enabled: Boolean(parsed.enabled),
      locked: parsed.locked === undefined ? true : Boolean(parsed.locked),
      rates,
    };
  } catch {
    return { ...DEFAULT_DA_SETTINGS, rates: [...BUILT_IN_DA_RATES] };
  }
}

export function saveDefaultDaSettings(settings: DefaultDaSettings): void {
  try {
    localStorage.setItem(DEFAULT_DA_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

export function applyDefaultDaToRows(rows: SalaryRow[], rates: number[]): SalaryRow[] {
  return rows.map((row, i) => ({
    ...row,
    da: Number.isFinite(rates[i]) ? rates[i] : row.da,
  }));
}
