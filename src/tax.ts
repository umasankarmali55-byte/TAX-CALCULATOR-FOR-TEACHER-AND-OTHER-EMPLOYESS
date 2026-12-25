export const MONTHS = [
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
  'Jan',
  'Feb',
] as const;

export type TaxRegime = 'new' | 'old';
export type PensionType = 'OPS (Old Pension Scheme - GPF)' | 'NPS (PRAN)';
export type InsuranceLabel = 'GIS' | 'HBA';
export type PrintDesign = 'modern' | 'classic';
export type SheetId = 's1' | 's2' | 's3' | 's4' | 's5' | 's6';

export interface SalaryRow {
  b: number;   // Basic Salary
  lic: number; // LIC
  gis: number; // GIS or HBA
  da: number;  // DA %
  hra: number; // HRA (₹)
  cpf: number; // C.P.F / GPF
  pt: number;  // Professional Tax
  it: number;  // Income Tax
  cm: boolean; // Manual CPF/GPF override flag
}

export interface ArrearRow {
  id: string;
  label: string;
  daAmount: number;
  grossOverride?: number | null;
  cpfOverride: number | null;
}

export interface TaxProfile {
  // Employee Particulars
  fy: string;
  ay: string;
  name: string;
  desig: string;
  pan: string;
  pen: PensionType;
  gpfno: string;
  addr: string;

  // GPF (OPS) & Housing Details
  gpf: number;
  incM: number;
  inc: number;
  rent: 'NO' | 'YES';
  rentAmt: number;
  hraYes: 'YES' | 'NO';
  hraPct: number;
  itInst: number;
  arrYes: 'YES' | 'NO';

  // Tax Regime & Deductions
  reg: TaxRegime;
  std: number;
  relief: number;
  nps: number;

  // Additional Incomes & Deductions
  med: number;
  vrs: number;
  perq: number;
  hpR: number;
  hpM: number;
  hpI: number;
  oth: number;

  // Table & Adjustment State
  gl: InsuranceLabel;
  cascade: boolean;
  hraNo: boolean[];
  hraC: number;
  rows: SalaryRow[];
  arrears: ArrearRow[];

  // Next Year Projection Overrides
  nb: string;
  nd: string;
  im: number;
  ia: string;
}

export interface SlabLine {
  from: number;
  to: number;
  rate: number;
  amount: number;
  tax: number;
}

export interface TaxResult {
  taxBeforeRebate: number;
  slabs: SlabLine[];
  rebate: number;
  netAfterRebate: number;
  cess: number;
  total: number;
}

export interface ComputedMonth {
  label: string;
  pay: number;
  pp: number;
  daPct: number;
  da: number;
  hra: number;
  oa: number;
  total: number;
  cpf: number;
  lic: number;
  gis: number;
  it: number;
  pt: number;
}

export interface ComputedArrear {
  id: string;
  label: string;
  daAmount: number;
  gross: number;
  cpf: number;
}

export interface AnnualTotals {
  pay: number;
  da: number;
  hra: number;
  tot: number;
  cpf: number;
  lic: number;
  gis: number;
  pt: number;
  it: number;
  itPre: number;
  febIt: number;
  refund: number;
  arrGross: number;
}

export interface CurrentComputation {
  months: ComputedMonth[];
  arrears: ComputedArrear[];
  totals: AnnualTotals;
  nav: number;
  hpNet: number;
  gross: number;
  c80: number;
  hraEx: number;
  newTaxable: number;
  newTax: TaxResult;
  oldTaxable: number;
  oldTax: TaxResult;
  activeRegime: TaxRegime;
  activeTaxable: number;
  activeStd: number;
  activeTax: TaxResult;
  balanceToPay: number;
  refund: number;
  isNPS: boolean;
  savingsAmount: number;
  betterRegime: TaxRegime;
}

export interface NextYearComputation {
  fyN: string;
  ayN: string;
  months: ComputedMonth[];
  totals: AnnualTotals;
  nav: number;
  hpNet: number;
  gross: number;
  c80: number;
  hraEx: number;
  newTaxable: number;
  newTax: TaxResult;
  oldTaxable: number;
  oldTax: TaxResult;
  activeRegime: TaxRegime;
  activeTaxable: number;
  activeStd: number;
  activeTax: TaxResult;
}

const NEW_SLABS: Array<[number, number]> = [
  [400000, 0],
  [800000, 5],
  [1200000, 10],
  [1600000, 15],
  [2000000, 20],
  [2400000, 25],
  [1e12, 30],
];

const OLD_SLABS: Array<[number, number]> = [
  [250000, 0],
  [500000, 5],
  [1000000, 20],
  [1e12, 30],
];

export const fmt = (n: number): string => Math.round(n || 0).toLocaleString('en-IN');
export const fmtRupee = (n: number): string => `₹${fmt(n)}`;

export function monthLabel(index: number, fyStr: string): string {
  const y = parseInt(fyStr, 10) || 2026;
  const yy = String((index < 10 ? y : y + 1) % 100).padStart(2, '0');
  return `${MONTHS[index]}-${yy}`;
}

export function createSampleRows(): SalaryRow[] {
  return MONTHS.map((_, i) => ({
    b: i < 8 ? 28200 : 29000,
    lic: 0,
    gis: 0,
    da: i === 0 ? 53 : i < 7 ? 55 : 58,
    hra: i < 8 ? 1128 : 1160,
    cpf: i < 2 ? 10000 : 12000,
    pt: i === 11 ? 300 : 200,
    it: 0,
    cm: false,
  }));
}

export function createSampleArrears(): ArrearRow[] {
  return [
    { id: 'arr-1', label: '1st 2% DA Arrear', daAmount: 2256, grossOverride: null, cpfOverride: null },
    { id: 'arr-2', label: '2nd 3% DA Arrear', daAmount: 2538, grossOverride: null, cpfOverride: null },
    { id: 'arr-3', label: 'If any other arrear', daAmount: 0, grossOverride: null, cpfOverride: null },
  ];
}

export function createSampleProfile(): TaxProfile {
  return {
    fy: '2026/27',
    ay: '2027/28',
    name: 'UMA SANKAR MALI',
    desig: 'ASSISTANT TEACHER,LEVEL-V(A)',
    pan: 'EREPM4055A',
    pen: 'OPS (Old Pension Scheme - GPF)',
    gpfno: 'GPF-4055A',
    addr: 'GOVT.UGHS MALDA',

    gpf: 10000,
    incM: 2,
    inc: 2000,
    rent: 'NO',
    rentAmt: 0,
    hraYes: 'YES',
    hraPct: 4,
    itInst: 0,
    arrYes: 'YES',

    reg: 'new',
    std: 75000,
    relief: 0,
    nps: 0,

    med: 0,
    vrs: 0,
    perq: 0,
    hpR: 0,
    hpM: 0,
    hpI: 0,
    oth: 0,

    gl: 'GIS',
    cascade: true,
    hraNo: Array(12).fill(false),
    hraC: -1,
    rows: createSampleRows(),
    arrears: createSampleArrears(),

    nb: '',
    nd: '',
    im: 4,
    ia: '',
  };
}

export function getArrearGross(daAmount: number): number {
  return Math.round(((daAmount || 0) * 100) / 90);
}

export function getArrearDaFromGross(gross: number): number {
  return Math.round(((gross || 0) * 90) / 100);
}

export function getArrearEffectiveGross(arrear: ArrearRow): number {
  return arrear.grossOverride != null ? arrear.grossOverride : getArrearGross(arrear.daAmount);
}

export function getArrearCpf(arrear: ArrearRow, isNPS: boolean): number {
  if (isNPS) {
    return arrear.cpfOverride !== null
      ? arrear.cpfOverride
      : Math.round(getArrearEffectiveGross(arrear) * 0.1);
  }
  return arrear.cpfOverride || 0;
}

export function recomputeHRA(
  rows: SalaryRow[],
  hraPct: number,
  hraYes: 'YES' | 'NO',
  hraNo: boolean[],
  hraC: number
): SalaryRow[] {
  const none = hraYes === 'NO';
  let held = 0;
  const next = rows.map((r, i) => {
    const base = Math.round((r.b * hraPct) / 100);
    if (none || hraNo[i]) {
      held += base;
      return { ...r, hra: 0 };
    }
    return { ...r, hra: base };
  });
  if (!none && hraC >= 0 && hraC < 12 && !hraNo[hraC]) {
    next[hraC] = { ...next[hraC], hra: next[hraC].hra + held };
  }
  return next;
}

export function applyGPF(rows: SalaryRow[], gpf: number, incM: number, inc: number): SalaryRow[] {
  return rows.map((r, i) => ({
    ...r,
    cpf: i >= incM ? gpf + inc : gpf,
  }));
}

export function calcSlabs(income: number, slabs: Array<[number, number]>): {
  total: number;
  lines: SlabLine[];
} {
  let total = 0;
  let prev = 0;
  const lines: SlabLine[] = slabs.map(([lim, rate]) => {
    const amount = Math.max(0, Math.min(income, lim) - prev);
    const tax = (amount * rate) / 100;
    total += tax;
    const line: SlabLine = { from: prev, to: lim, rate, amount, tax };
    prev = lim;
    return line;
  });
  return { total, lines };
}

export function computeTaxFor(reg: TaxRegime, taxable: number): TaxResult {
  const s = calcSlabs(taxable, reg === 'new' ? NEW_SLABS : OLD_SLABS);
  let rebate = 0;
  if (reg === 'new') {
    if (taxable <= 1200000) {
      rebate = s.total;
    } else {
      // Marginal relief u/s 87A for FY 2026/27
      rebate = Math.max(0, s.total - (taxable - 1200000));
    }
  } else if (taxable <= 500000) {
    rebate = Math.min(s.total, 12500);
  }
  const netAfterRebate = Math.max(0, s.total - rebate);
  const cess = Math.round(netAfterRebate * 0.04);
  return {
    taxBeforeRebate: s.total,
    slabs: s.lines,
    rebate,
    netAfterRebate,
    cess,
    total: Math.round(netAfterRebate + cess),
  };
}

export function computeCurrent(profile: TaxProfile): CurrentComputation {
  const isNPS = profile.pen.startsWith('NPS');

  let pay = 0;
  let daSum = 0;
  let hraSum = 0;
  let tot = 0;
  let cpfSum = 0;
  let licSum = 0;
  let gisSum = 0;
  let ptSum = 0;
  let itPre = 0;

  const months: ComputedMonth[] = profile.rows.map((r, i) => {
    const d = Math.round((r.b * r.da) / 100);
    const t = r.b + d + r.hra;
    const effectiveCpf = isNPS && !r.cm ? Math.round((r.b + d) * 0.1) : r.cpf;

    pay += r.b;
    daSum += d;
    hraSum += r.hra;
    tot += t;
    cpfSum += effectiveCpf;
    licSum += r.lic;
    gisSum += r.gis;
    ptSum += r.pt;
    if (i < 11) itPre += r.it;

    return {
      label: monthLabel(i, profile.fy),
      pay: r.b,
      pp: 0,
      daPct: r.da,
      da: d,
      hra: r.hra,
      oa: 0,
      total: t,
      cpf: effectiveCpf,
      lic: r.lic,
      gis: r.gis,
      it: r.it,
      pt: r.pt,
    };
  });

  let arrGross = 0;
  const arrears: ComputedArrear[] = profile.arrears.map((a) => {
    const g = getArrearEffectiveGross(a);
    const c = getArrearCpf(a, isNPS);
    arrGross += g;
    daSum += a.daAmount;
    tot += g;
    cpfSum += c;
    return {
      id: a.id,
      label: a.label,
      daAmount: a.daAmount,
      gross: g,
      cpf: c,
    };
  });

  const nav = Math.max(0, profile.hpR - profile.hpM);
  const hpNet = nav - nav * 0.3 - profile.hpI;
  const gross = tot + profile.vrs + profile.perq + profile.med + hpNet + profile.oth;

  const newTaxable = Math.max(0, gross - 75000 - profile.nps);
  const newTax = computeTaxFor('new', newTaxable);

  const c80 = Math.min(150000, cpfSum + licSum + gisSum);
  const hraEx =
    profile.rent === 'YES'
      ? Math.max(0, Math.min(hraSum, profile.rentAmt - 0.1 * (pay + daSum)))
      : 0;
  const oldTaxable = Math.max(0, gross - 50000 - hraEx - c80 - ptSum - profile.nps);
  const oldTax = computeTaxFor('old', oldTaxable);

  const activeRegime = profile.reg;
  const activeTax = activeRegime === 'new' ? newTax : oldTax;
  const activeTaxable = activeRegime === 'new' ? newTaxable : oldTaxable;
  const activeStd = activeRegime === 'new' ? 75000 : 50000;

  const taxAfterRelief = Math.max(0, activeTax.total - profile.relief);
  const febIt = Math.max(0, taxAfterRelief - itPre);
  const refund = Math.max(0, itPre - taxAfterRelief);
  const totalItPaid = itPre + febIt;
  if (months[11]) {
    months[11].it = febIt;
  }

  const betterRegime: TaxRegime = newTax.total <= oldTax.total ? 'new' : 'old';
  const savingsAmount = Math.abs(newTax.total - oldTax.total);

  return {
    months,
    arrears,
    totals: {
      pay,
      da: daSum,
      hra: hraSum,
      tot,
      cpf: cpfSum,
      lic: licSum,
      gis: gisSum,
      pt: ptSum,
      it: totalItPaid,
      itPre,
      febIt,
      refund,
      arrGross,
    },
    nav,
    hpNet,
    gross,
    c80,
    hraEx,
    newTaxable,
    newTax,
    oldTaxable,
    oldTax,
    activeRegime,
    activeTaxable,
    activeStd,
    activeTax,
    balanceToPay: febIt,
    refund,
    isNPS,
    savingsAmount,
    betterRegime,
  };
}

export function computeNextYear(profile: TaxProfile): NextYearComputation {
  const fy0 = parseInt(profile.fy, 10) || 2026;
  const fyN = `${fy0 + 1}/${String(fy0 + 2).slice(2)}`;
  const ayN = `${fy0 + 2}/${String(fy0 + 3).slice(2)}`;

  const febRow = profile.rows[11];
  const novRow = profile.rows[10]; // Jan row (index 10) used as regular monthly IT & PT in reference HTML
  const isNPS = profile.pen.startsWith('NPS');

  const pb0 = profile.nb.trim() === '' ? febRow.b : Number(profile.nb) || 0;
  const pd = profile.nd.trim() === '' ? febRow.da : Number(profile.nd) || 0;
  const ia = Number(profile.ia) || 0;
  const hraOn = profile.hraYes === 'YES' && !profile.hraNo[11];

  let pay = 0;
  let daSum = 0;
  let hraSum = 0;
  let tot = 0;
  let cpfSum = 0;
  let ptSum = 0;
  const licSum = febRow.lic * 12;
  const gisSum = febRow.gis * 12;
  const itPre = novRow.it * 11;

  const months: ComputedMonth[] = MONTHS.map((m, i) => {
    const pb = i >= profile.im ? pb0 + ia : pb0;
    const d = Math.round((pb * pd) / 100);
    const h = hraOn ? Math.round((pb * profile.hraPct) / 100) : 0;
    const cp = isNPS ? Math.round((pb + d) * 0.1) : febRow.cpf;
    const t = pb + d + h;
    const pt = i === 11 ? febRow.pt : novRow.pt;

    pay += pb;
    daSum += d;
    hraSum += h;
    tot += t;
    cpfSum += cp;
    ptSum += pt;

    return {
      label: `${m}-${String((i < 10 ? fy0 + 1 : fy0 + 2) % 100).padStart(2, '0')}`,
      pay: pb,
      pp: 0,
      daPct: pd,
      da: d,
      hra: h,
      oa: 0,
      total: t,
      cpf: cp,
      lic: febRow.lic,
      gis: febRow.gis,
      it: novRow.it,
      pt,
    };
  });

  const nav = Math.max(0, profile.hpR - profile.hpM);
  const hpNet = nav - nav * 0.3 - profile.hpI;
  const gross = tot + profile.perq + profile.med + hpNet + profile.oth;

  const newTaxable = Math.max(0, gross - 75000 - profile.nps);
  const newTax = computeTaxFor('new', newTaxable);

  const c80 = Math.min(150000, cpfSum + licSum + gisSum);
  const hraEx =
    profile.rent === 'YES'
      ? Math.max(0, Math.min(hraSum, profile.rentAmt - 0.1 * (pay + daSum)))
      : 0;
  const oldTaxable = Math.max(0, gross - 50000 - hraEx - c80 - ptSum - profile.nps);
  const oldTax = computeTaxFor('old', oldTaxable);

  const activeRegime = profile.reg;
  const activeTax = activeRegime === 'new' ? newTax : oldTax;
  const activeTaxable = activeRegime === 'new' ? newTaxable : oldTaxable;
  const activeStd = activeRegime === 'new' ? 75000 : 50000;

  const febIt = Math.max(0, activeTax.total - itPre);
  const refund = Math.max(0, itPre - activeTax.total);
  const paid = itPre + febIt;
  if (months[11]) {
    months[11].it = febIt;
  }

  return {
    fyN,
    ayN,
    months,
    totals: {
      pay,
      da: daSum,
      hra: hraSum,
      tot,
      cpf: cpfSum,
      lic: licSum,
      gis: gisSum,
      pt: ptSum,
      it: paid,
      itPre,
      febIt,
      refund,
      arrGross: 0,
    },
    nav,
    hpNet,
    gross,
    c80,
    hraEx,
    newTaxable,
    newTax,
    oldTaxable,
    oldTax,
    activeRegime,
    activeTaxable,
    activeStd,
    activeTax,
  };
}
