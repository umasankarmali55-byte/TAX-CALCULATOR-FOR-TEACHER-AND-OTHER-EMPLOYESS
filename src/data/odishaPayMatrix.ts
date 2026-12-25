export interface PayBandGroup {
  id: string;
  label: string;
  shortLabel: string;
  range: string;
  levels: number[];
  headerBg: string;
  subBg: string;
  cellTint: string;
}

export interface PayMatrixLevel {
  level: number;
  bandId: string;
  payBand: string;
  gradePay: number;
  entryPay: number;
  maxCells: number;
  cells: number[];
}

export const PAY_BAND_GROUPS: PayBandGroup[] = [
  {
    id: '1s-1',
    label: '1S (4750-14680)',
    shortLabel: '1S',
    range: '4750-14680',
    levels: [1],
    headerBg: 'bg-gradient-to-r from-indigo-700 to-indigo-600 text-white',
    subBg: 'bg-indigo-100 dark:bg-indigo-950/70 text-indigo-950 dark:text-indigo-200',
    cellTint: 'bg-indigo-50/35 dark:bg-indigo-950/15',
  },
  {
    id: '1s-2',
    label: '1S (4930-14680)',
    shortLabel: '1S',
    range: '4930-14680',
    levels: [2],
    headerBg: 'bg-gradient-to-r from-blue-700 to-blue-600 text-white',
    subBg: 'bg-blue-100 dark:bg-blue-950/70 text-blue-950 dark:text-blue-200',
    cellTint: 'bg-blue-50/35 dark:bg-blue-950/15',
  },
  {
    id: 'pb-1',
    label: 'PB-1 (5200-20200)',
    shortLabel: 'PB-1',
    range: '5200-20200',
    levels: [3, 4, 5, 6, 7, 8],
    headerBg: 'bg-gradient-to-r from-teal-700 to-emerald-600 text-white',
    subBg: 'bg-teal-100 dark:bg-teal-950/70 text-teal-950 dark:text-teal-200',
    cellTint: 'bg-teal-50/35 dark:bg-teal-950/15',
  },
  {
    id: 'pb-2',
    label: 'PB-2 (9300-34800)',
    shortLabel: 'PB-2',
    range: '9300-34800',
    levels: [9, 10, 11],
    headerBg: 'bg-gradient-to-r from-amber-600 to-orange-600 text-white',
    subBg: 'bg-amber-100 dark:bg-amber-950/70 text-amber-950 dark:text-amber-200',
    cellTint: 'bg-amber-50/35 dark:bg-amber-950/15',
  },
  {
    id: 'pb-3',
    label: 'PB-3 (15600-39100)',
    shortLabel: 'PB-3',
    range: '15600-39100',
    levels: [12, 13, 14],
    headerBg: 'bg-gradient-to-r from-violet-700 to-purple-600 text-white',
    subBg: 'bg-violet-100 dark:bg-violet-950/70 text-violet-950 dark:text-violet-200',
    cellTint: 'bg-violet-50/35 dark:bg-violet-950/15',
  },
  {
    id: 'pb-4',
    label: 'PB-4 (37400-67000)',
    shortLabel: 'PB-4',
    range: '37400-67000',
    levels: [15, 16, 17],
    headerBg: 'bg-gradient-to-r from-rose-700 to-pink-600 text-white',
    subBg: 'bg-rose-100 dark:bg-rose-950/70 text-rose-950 dark:text-rose-200',
    cellTint: 'bg-rose-50/35 dark:bg-rose-950/15',
  },
];

function buildCells(entryPay: number, maxCells: number): number[] {
  const cells = [entryPay];
  for (let i = 1; i < maxCells; i++) {
    cells.push(Math.round((cells[i - 1] * 1.03) / 100) * 100);
  }
  return cells;
}

const RAW_LEVELS: Array<{
  level: number;
  bandId: string;
  payBand: string;
  gradePay: number;
  entryPay: number;
  maxCells: number;
}> = [
  { level: 1, bandId: '1s-1', payBand: '1S (4750-14680)', gradePay: 1700, entryPay: 16600, maxCells: 40 },
  { level: 2, bandId: '1s-2', payBand: '1S (4930-14680)', gradePay: 1775, entryPay: 17200, maxCells: 40 },
  { level: 3, bandId: 'pb-1', payBand: 'PB-1 (5200-20200)', gradePay: 1800, entryPay: 18000, maxCells: 40 },
  { level: 4, bandId: 'pb-1', payBand: 'PB-1 (5200-20200)', gradePay: 1900, entryPay: 19900, maxCells: 40 },
  { level: 5, bandId: 'pb-1', payBand: 'PB-1 (5200-20200)', gradePay: 2000, entryPay: 21700, maxCells: 40 },
  { level: 6, bandId: 'pb-1', payBand: 'PB-1 (5200-20200)', gradePay: 2200, entryPay: 23600, maxCells: 40 },
  { level: 7, bandId: 'pb-1', payBand: 'PB-1 (5200-20200)', gradePay: 2400, entryPay: 25500, maxCells: 40 },
  { level: 8, bandId: 'pb-1', payBand: 'PB-1 (5200-20200)', gradePay: 2800, entryPay: 29200, maxCells: 40 },
  { level: 9, bandId: 'pb-2', payBand: 'PB-2 (9300-34800)', gradePay: 4200, entryPay: 35400, maxCells: 40 },
  { level: 10, bandId: 'pb-2', payBand: 'PB-2 (9300-34800)', gradePay: 4600, entryPay: 44900, maxCells: 40 },
  { level: 11, bandId: 'pb-2', payBand: 'PB-2 (9300-34800)', gradePay: 4800, entryPay: 47600, maxCells: 40 },
  { level: 12, bandId: 'pb-3', payBand: 'PB-3 (15600-39100)', gradePay: 5400, entryPay: 56100, maxCells: 40 },
  { level: 13, bandId: 'pb-3', payBand: 'PB-3 (15600-39100)', gradePay: 6600, entryPay: 67700, maxCells: 39 },
  { level: 14, bandId: 'pb-3', payBand: 'PB-3 (15600-39100)', gradePay: 7600, entryPay: 78800, maxCells: 34 },
  { level: 15, bandId: 'pb-4', payBand: 'PB-4 (37400-67000)', gradePay: 8700, entryPay: 123100, maxCells: 20 },
  { level: 16, bandId: 'pb-4', payBand: 'PB-4 (37400-67000)', gradePay: 8800, entryPay: 127100, maxCells: 19 },
  { level: 17, bandId: 'pb-4', payBand: 'PB-4 (37400-67000)', gradePay: 9000, entryPay: 135100, maxCells: 17 },
];

export const ODISHA_PAY_MATRIX: PayMatrixLevel[] = RAW_LEVELS.map((lvl) => ({
  ...lvl,
  cells: buildCells(lvl.entryPay, lvl.maxCells),
}));

export const MAX_PAY_MATRIX_CELLS = 40;
export const ORIGINAL_PAY_MATRIX_IMAGE = '/assets/aistudio/Pay-Matrix-Odisha_8f8d4178.webp';
