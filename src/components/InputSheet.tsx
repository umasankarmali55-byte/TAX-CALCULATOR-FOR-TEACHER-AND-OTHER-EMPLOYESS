import React from 'react';
import {
  Building2,
  CalendarOff,
  Landmark,
  Layers,
  Lock,
  Plus,
  Scale,
  Trash2,
  User,
} from 'lucide-react';
import {
  CurrentComputation,
  fmtRupee,
  getArrearCpf,
  getArrearEffectiveGross,
  InsuranceLabel,
  monthLabel,
  MONTHS,
  PensionType,
  SalaryRow,
  TaxProfile,
  TaxRegime,
} from '../tax';

interface InputSheetProps {
  profile: TaxProfile;
  comp: CurrentComputation;
  onFieldChange: <K extends keyof TaxProfile>(key: K, value: TaxProfile[K]) => void;
  onSalaryChange: (index: number, field: keyof SalaryRow, value: number | string) => void;
  onHraMonthToggle: (index: number, checked: boolean) => void;
  onHraCollectChange: (monthIndex: number) => void;
  onArrearChange: (
    id: string,
    patch: { label?: string; daAmount?: number; gross?: number; cpfOverride?: number | null }
  ) => void;
  onAddArrear: () => void;
  onRemoveArrear: (id: string) => void;
  defaultDaEnabled?: boolean;
  defaultDaLocked?: boolean;
  onOpenDefaultDa?: () => void;
}

const inputCls =
  'w-full rounded-lg border border-slate-300/90 dark:border-slate-700 bg-white dark:bg-slate-950/90 px-2.5 py-1.5 text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/35 focus:border-indigo-500 dark:focus:border-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors';

const textInputCls =
  'w-full rounded-lg border border-slate-300/90 dark:border-slate-700 bg-white dark:bg-slate-950/90 px-2.5 py-1.5 text-sm font-bold text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/35 focus:border-indigo-500 dark:focus:border-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors';

const selectCls =
  'w-full rounded-lg border border-slate-300/90 dark:border-slate-700 bg-white dark:bg-slate-950/90 px-2.5 py-1.5 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/35 focus:border-indigo-500 dark:focus:border-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors';

const cellInputCls =
  'w-full min-w-[74px] rounded-md border border-slate-300/90 dark:border-slate-700 bg-white dark:bg-slate-950/90 px-2 py-1 text-right text-xs font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/35 focus:border-indigo-500 dark:focus:border-indigo-400 disabled:bg-slate-100 dark:disabled:bg-slate-800/80 disabled:text-slate-500 dark:disabled:text-slate-400 disabled:cursor-not-allowed transition-colors';

interface FormRowProps {
  label: string;
  children: React.ReactNode;
}

function FormRow({ label, children }: FormRowProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] items-center gap-3 py-2 border-b border-slate-900/10 dark:border-white/10 last:border-b-0">
      <label className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-snug">
        {label}
      </label>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  headerBg: string;
  right?: React.ReactNode;
}

function SectionHeader({
  title,
  subtitle,
  icon,
  headerBg,
  right,
}: SectionHeaderProps) {
  return (
    <div className={`flex items-center justify-between gap-3 px-5 py-3.5 text-white shadow-xs ${headerBg}`}>
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/20 border border-white/25 text-white">
          {icon}
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-bold leading-tight truncate text-white">{title}</h3>
          {subtitle && (
            <p className="text-[11px] text-white/85 truncate mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}

export function InputSheet({
  profile,
  comp,
  onFieldChange,
  onSalaryChange,
  onHraMonthToggle,
  onHraCollectChange,
  onArrearChange,
  onAddArrear,
  onRemoveArrear,
  defaultDaEnabled = false,
  defaultDaLocked = false,
  onOpenDefaultDa,
}: InputSheetProps) {
  const numVal = (v: string) => (v === '' ? 0 : Number(v) || 0);
  const maxSlabTax = Math.max(1, ...comp.activeTax.slabs.map((s) => s.tax));
  const maxCompareTax = Math.max(1, comp.newTax.total, comp.oldTax.total);

  return (
    <div className="input-tab-root space-y-6">
      {/* Vibrant Gradient Sheet Banner */}
      <div className="rounded-xl bg-gradient-to-r from-indigo-700 via-blue-600 to-teal-600 p-5 sm:px-6 text-white shadow-md shadow-indigo-900/15">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
              Income Tax Calculation Sheet — {profile.fy}
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100 mt-1">
              {profile.name} <span aria-hidden="true" className="mx-1.5 opacity-60">·</span>
              {profile.addr} <span aria-hidden="true" className="mx-1.5 opacity-60">·</span>
              <span className="font-mono">PAN {profile.pan}</span>
            </p>
          </div>

          <div className="rounded-lg bg-white/15 backdrop-blur-xs border border-white/25 px-4 py-2.5 text-xs font-mono tabular-nums">
            <div className="flex items-center gap-3 text-indigo-50">
              <span>New: <strong className="text-white">{fmtRupee(comp.newTax.total)}</strong></span>
              <span aria-hidden="true" className="opacity-50">|</span>
              <span>Old: <strong className="text-white">{fmtRupee(comp.oldTax.total)}</strong></span>
            </div>
            <div className="mt-1 text-amber-200 font-sans font-semibold">
              {comp.savingsAmount > 0
                ? `${comp.betterRegime === 'new' ? 'New' : 'Old'} regime saves ${fmtRupee(comp.savingsAmount)}`
                : 'Both regimes give equal tax'}
            </div>
          </div>
        </div>
      </div>

      {/* Colorful Form Sections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
        {/* 1. Employee Particulars (Indigo / Blue) */}
        <section className="rounded-xl border border-indigo-300/80 dark:border-indigo-800/70 bg-gradient-to-br from-indigo-50 via-blue-50/70 to-indigo-100/60 dark:from-indigo-950/70 dark:via-slate-900 dark:to-blue-950/50 shadow-sm overflow-hidden">
          <SectionHeader
            title="Employee Particulars"
            subtitle="Identity, FY/AY & pension scheme"
            icon={<User className="h-4 w-4" />}
            headerBg="bg-gradient-to-r from-indigo-600 to-blue-600"
          />
          <div className="px-5 py-2.5">
            <FormRow label="Financial Year">
              <input
                type="text"
                value={profile.fy}
                onChange={(e) => onFieldChange('fy', e.target.value)}
                className={textInputCls}
                placeholder="2026/27"
              />
            </FormRow>
            <FormRow label="Assessment Year">
              <input
                type="text"
                value={profile.ay}
                onChange={(e) => onFieldChange('ay', e.target.value)}
                className={textInputCls}
                placeholder="2027/28"
              />
            </FormRow>
            <FormRow label="Name of Employee">
              <input
                type="text"
                value={profile.name}
                onChange={(e) => onFieldChange('name', e.target.value)}
                className={textInputCls}
              />
            </FormRow>
            <FormRow label="Designation">
              <input
                type="text"
                value={profile.desig}
                onChange={(e) => onFieldChange('desig', e.target.value)}
                className={textInputCls}
              />
            </FormRow>
            <FormRow label="PAN Number">
              <input
                type="text"
                value={profile.pan}
                onChange={(e) => onFieldChange('pan', e.target.value.toUpperCase())}
                className={`${textInputCls} font-mono uppercase`}
              />
            </FormRow>
            <FormRow label="Type of Pension">
              <select
                value={profile.pen}
                onChange={(e) => onFieldChange('pen', e.target.value as PensionType)}
                className={selectCls}
              >
                <option value="OPS (Old Pension Scheme - GPF)">OPS (Old Pension Scheme - GPF)</option>
                <option value="NPS (PRAN)">NPS (PRAN)</option>
              </select>
            </FormRow>
            <FormRow label="PRAN / GPF Number">
              <input
                type="text"
                value={profile.gpfno}
                onChange={(e) => onFieldChange('gpfno', e.target.value)}
                className={`${textInputCls} font-mono`}
              />
            </FormRow>
            <FormRow label="School / Office Address">
              <input
                type="text"
                value={profile.addr}
                onChange={(e) => onFieldChange('addr', e.target.value)}
                className={textInputCls}
              />
            </FormRow>
          </div>
        </section>

        {/* 2. GPF (OPS) & Housing Details (Teal / Cyan) */}
        <section className="rounded-xl border border-teal-300/80 dark:border-teal-800/70 bg-gradient-to-br from-teal-50 via-cyan-50/70 to-teal-100/60 dark:from-teal-950/70 dark:via-slate-900 dark:to-cyan-950/50 shadow-sm overflow-hidden">
          <SectionHeader
            title="GPF (OPS) & Housing"
            subtitle="Subscriptions, rent & arrears"
            icon={<Landmark className="h-4 w-4" />}
            headerBg="bg-gradient-to-r from-teal-600 to-cyan-600"
          />
          <div className="px-5 py-2.5">
            <FormRow label="Monthly GPF Subscription">
              <input
                type="number"
                value={profile.gpf}
                disabled={comp.isNPS}
                onChange={(e) => onFieldChange('gpf', numVal(e.target.value))}
                className={inputCls}
              />
            </FormRow>
            <FormRow label="GPF Increment Month">
              <select
                value={profile.incM}
                disabled={comp.isNPS}
                onChange={(e) => onFieldChange('incM', Number(e.target.value))}
                className={selectCls}
              >
                {MONTHS.map((m, i) => (
                  <option key={m} value={i}>
                    {m.toUpperCase()}
                  </option>
                ))}
              </select>
            </FormRow>
            <FormRow label="GPF Increment Amount">
              <input
                type="number"
                value={profile.inc}
                disabled={comp.isNPS}
                onChange={(e) => onFieldChange('inc', numVal(e.target.value))}
                className={inputCls}
              />
            </FormRow>
            <FormRow label="Did you pay house rent?">
              <select
                value={profile.rent}
                onChange={(e) => onFieldChange('rent', e.target.value as 'NO' | 'YES')}
                className={selectCls}
              >
                <option value="NO">NO</option>
                <option value="YES">YES</option>
              </select>
            </FormRow>
            <FormRow label="Actual Rent Paid (Annual)">
              <input
                type="number"
                value={profile.rentAmt}
                onChange={(e) => onFieldChange('rentAmt', numVal(e.target.value))}
                className={inputCls}
              />
            </FormRow>
            <FormRow label="HRA received whole 12 months?">
              <select
                value={profile.hraYes}
                onChange={(e) => onFieldChange('hraYes', e.target.value as 'YES' | 'NO')}
                className={selectCls}
              >
                <option value="YES">YES</option>
                <option value="NO">NO</option>
              </select>
            </FormRow>
            <FormRow label="Percentage of HRA">
              <select
                value={profile.hraPct}
                onChange={(e) => onFieldChange('hraPct', Number(e.target.value))}
                className={selectCls}
              >
                <option value={4}>4%</option>
                <option value={8}>8%</option>
                <option value={16}>16%</option>
                <option value={24}>24%</option>
              </select>
            </FormRow>
            <FormRow label="Monthly IT Instalment (Mar–Jan)">
              <input
                type="number"
                value={profile.itInst}
                onChange={(e) => onFieldChange('itInst', numVal(e.target.value))}
                className={inputCls}
              />
            </FormRow>
            <FormRow label="Arrear received this year?">
              <select
                value={profile.arrYes}
                onChange={(e) => onFieldChange('arrYes', e.target.value as 'YES' | 'NO')}
                className={selectCls}
              >
                <option value="YES">YES</option>
                <option value="NO">NO</option>
              </select>
            </FormRow>
            <FormRow label="Gross Amount of Arrear">
              <div className="text-right font-mono tabular-nums text-sm font-bold text-teal-700 dark:text-teal-300 py-1">
                {fmtRupee(comp.totals.arrGross)}
              </div>
            </FormRow>
          </div>
        </section>

        {/* 3. Tax Regime & Deductions (Violet / Purple) */}
        <section className="rounded-xl border border-violet-300/80 dark:border-violet-800/70 bg-gradient-to-br from-violet-50 via-purple-50/70 to-fuchsia-50/60 dark:from-violet-950/70 dark:via-slate-900 dark:to-purple-950/50 shadow-sm overflow-hidden flex flex-col">
          <SectionHeader
            title="Tax Regime & Deductions"
            subtitle="New vs Old regime comparison"
            icon={<Scale className="h-4 w-4" />}
            headerBg="bg-gradient-to-r from-violet-600 to-purple-600"
          />
          <div className="px-5 py-2.5 flex-1 flex flex-col">
            <FormRow label="Tax Regime">
              <select
                value={profile.reg}
                onChange={(e) => onFieldChange('reg', e.target.value as TaxRegime)}
                className={selectCls}
              >
                <option value="new">New Regime (Default)</option>
                <option value="old">Old Regime</option>
              </select>
            </FormRow>
            <FormRow label="Standard Deduction u/s 16(ia)">
              <select
                value={profile.std}
                onChange={(e) => onFieldChange('std', Number(e.target.value))}
                className={selectCls}
              >
                <option value={75000}>₹75,000 (New Regime FY26)</option>
                <option value={50000}>₹50,000 (Old Regime)</option>
              </select>
            </FormRow>
            <FormRow label="Tax Slabs Formula">
              <div className="text-xs font-medium text-violet-800 dark:text-violet-200 py-1.5 px-2.5 rounded-lg bg-violet-50 dark:bg-violet-950/50 border border-violet-200 dark:border-violet-800/70">
                Union Budget 2025 (FY26 Slabs)
              </div>
            </FormRow>
            <FormRow label="Relief u/s 89(1) (Form 10E)">
              <input
                type="number"
                value={profile.relief}
                onChange={(e) => onFieldChange('relief', numVal(e.target.value))}
                className={inputCls}
              />
            </FormRow>
            <FormRow label="Employer NPS u/s 80CCD(2)">
              <input
                type="number"
                value={profile.nps}
                onChange={(e) => onFieldChange('nps', numVal(e.target.value))}
                className={inputCls}
              />
            </FormRow>

            <div className="mt-auto pt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm font-mono tabular-nums">
                <div
                  className={`py-2.5 px-3 rounded-lg border transition-colors ${
                    comp.betterRegime === 'new'
                      ? 'bg-emerald-50/90 border-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-700'
                      : 'bg-slate-50 border-slate-200 dark:bg-slate-800/50 dark:border-slate-700'
                  }`}
                >
                  <div className="text-[11px] font-sans font-semibold text-slate-600 dark:text-slate-300">
                    New Regime
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                    {comp.newTax.total ? fmtRupee(comp.newTax.total) : 'NIL'}
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-blue-500 transition-all duration-200"
                      style={{
                        width: `${comp.newTax.total ? Math.max(8, (comp.newTax.total / maxCompareTax) * 100) : 0}%`,
                      }}
                    />
                  </div>
                </div>
                <div
                  className={`py-2.5 px-3 rounded-lg border transition-colors ${
                    comp.betterRegime === 'old'
                      ? 'bg-emerald-50/90 border-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-700'
                      : 'bg-slate-50 border-slate-200 dark:bg-slate-800/50 dark:border-slate-700'
                  }`}
                >
                  <div className="text-[11px] font-sans font-semibold text-slate-600 dark:text-slate-300">
                    Old Regime
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                    {comp.oldTax.total ? fmtRupee(comp.oldTax.total) : 'NIL'}
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-500 transition-all duration-200"
                      style={{
                        width: `${comp.oldTax.total ? Math.max(8, (comp.oldTax.total / maxCompareTax) * 100) : 0}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 text-center pb-2">
                {comp.savingsAmount > 0
                  ? `${comp.betterRegime === 'new' ? 'New' : 'Old'} regime saves ${fmtRupee(comp.savingsAmount)}`
                  : 'Both regimes result in identical tax payable'}
              </p>
            </div>
          </div>
        </section>

        {/* 4. HRA Adjustment (Sky / Blue) */}
        <section className="rounded-xl border border-sky-300/80 dark:border-sky-800/70 bg-gradient-to-br from-sky-50 via-blue-50/70 to-cyan-50/60 dark:from-sky-950/70 dark:via-slate-900 dark:to-blue-950/50 shadow-sm overflow-hidden">
          <SectionHeader
            title="HRA Adjustment"
            subtitle="Withheld months & payout month"
            icon={<CalendarOff className="h-4 w-4" />}
            headerBg="bg-gradient-to-r from-sky-600 to-blue-600"
          />
          <div className="p-5">
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
              Tick months where HRA was not paid on time. Withheld HRA totals are added to the chosen payout month.
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-4">
              {MONTHS.map((m, i) => {
                const checked = profile.hraNo[i] ?? false;
                return (
                  <label
                    key={m}
                    className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-mono cursor-pointer select-none transition-all ${
                      checked
                        ? 'border-sky-500 bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-xs'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:border-sky-400 dark:hover:border-sky-600'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => onHraMonthToggle(i, e.target.checked)}
                      className="h-3.5 w-3.5 accent-white rounded"
                    />
                    <span>{monthLabel(i, profile.fy)}</span>
                  </label>
                );
              })}
            </div>
            <FormRow label="Withheld HRA paid in">
              <select
                value={profile.hraC}
                onChange={(e) => onHraCollectChange(Number(e.target.value))}
                className={selectCls}
              >
                <option value={-1}>Not paid in this year</option>
                {MONTHS.map((m, i) => (
                  <option key={m} value={i}>
                    {monthLabel(i, profile.fy)}
                  </option>
                ))}
              </select>
            </FormRow>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              You can also edit any month's HRA directly in the table below.
            </p>
          </div>
        </section>

        {/* 5. Slab Breakdown Applied (Emerald / Teal) */}
        <section className="rounded-xl border border-emerald-300/80 dark:border-emerald-800/70 bg-gradient-to-br from-emerald-50 via-teal-50/70 to-green-50/60 dark:from-emerald-950/70 dark:via-slate-900 dark:to-teal-950/50 shadow-sm overflow-hidden flex flex-col">
          <SectionHeader
            title="Slab Breakdown Applied"
            subtitle="Tax calculated per income bracket"
            icon={<Layers className="h-4 w-4" />}
            headerBg="bg-gradient-to-r from-emerald-600 to-teal-600"
            right={
              <span className="text-xs font-semibold text-white bg-white/20 border border-white/25 px-2.5 py-0.5 rounded-md">
                {comp.activeRegime === 'new' ? 'New Regime' : 'Old Regime'}
              </span>
            }
          />
          <div className="p-5 flex-1 flex flex-col">
            <div className="flex-1 space-y-2.5 text-xs font-mono tabular-nums">
              {comp.activeTax.slabs.map((s) => {
                const pct = s.tax > 0 ? Math.max(4, (s.tax / maxSlabTax) * 100) : 0;
                return (
                  <div key={s.from}>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-slate-700 dark:text-slate-300">
                        {s.to > 1e11
                          ? `Above ${fmtRupee(s.from)}`
                          : `${fmtRupee(s.from + 1)} – ${fmtRupee(s.to)}`}{' '}
                        <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                          @ {s.rate}%
                        </span>
                      </span>
                      <span className="text-slate-900 dark:text-white font-bold whitespace-nowrap">
                        {fmtRupee(s.tax)}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-200"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 space-y-1.5 text-xs font-mono tabular-nums">
              <div className="flex justify-between text-sm font-semibold text-slate-900 dark:text-slate-100">
                <span className="font-sans">Tax before Rebate</span>
                <span>{fmtRupee(comp.activeTax.taxBeforeRebate)}</span>
              </div>
              <div className="flex justify-between text-rose-600 dark:text-rose-400">
                <span className="font-sans">Less: Rebate u/s 87A</span>
                <span>- {fmtRupee(comp.activeTax.rebate)}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span className="font-sans">Add: Health & Ed. Cess (4%)</span>
                <span>+ {fmtRupee(comp.activeTax.cess)}</span>
              </div>
              <div className="flex justify-between items-center text-sm font-bold rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-3 py-2 mt-2">
                <span className="font-sans">Net Tax Payable</span>
                <span>{comp.activeTax.total ? fmtRupee(comp.activeTax.total) : 'NIL'}</span>
              </div>
              {(profile.relief > 0 || comp.totals.itPre > 0 || comp.refund > 0) && (
                <div className="pt-2 space-y-1">
                  {profile.relief > 0 && (
                    <div className="flex justify-between text-rose-600 dark:text-rose-400">
                      <span className="font-sans">Less: Relief u/s 89(1)</span>
                      <span>- {fmtRupee(profile.relief)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-700 dark:text-slate-300">
                    <span className="font-sans">Tax Already Paid (Mar–Jan)</span>
                    <span>- {fmtRupee(comp.totals.itPre)}</span>
                  </div>
                  {comp.refund > 0 ? (
                    <div className="flex justify-between items-center text-sm font-bold rounded-lg bg-sky-100 dark:bg-sky-950/60 border border-sky-300 dark:border-sky-800 text-sky-900 dark:text-sky-200 px-3 py-1.5 mt-1">
                      <span className="font-sans">Refund Due</span>
                      <span>{fmtRupee(comp.refund)}</span>
                    </div>
                  ) : (
                    <div className="flex justify-between items-center text-sm font-bold rounded-lg bg-amber-100 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 px-3 py-1.5 mt-1">
                      <span className="font-sans">Balance Tax (Feb)</span>
                      <span>{comp.totals.febIt ? fmtRupee(comp.totals.febIt) : 'NIL'}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 6. Additional Incomes & House Property (Amber / Orange) */}
        <section className="rounded-xl border border-amber-300/80 dark:border-amber-800/70 bg-gradient-to-br from-amber-50 via-orange-50/70 to-yellow-50/60 dark:from-amber-950/65 dark:via-slate-900 dark:to-orange-950/45 shadow-sm overflow-hidden">
          <SectionHeader
            title="Additional Incomes & HP"
            subtitle="Perquisites, house property & other sources"
            icon={<Building2 className="h-4 w-4" />}
            headerBg="bg-gradient-to-r from-amber-500 to-orange-600"
          />
          <div className="px-5 py-2.5">
            <FormRow label="Medical Reimbursement">
              <input
                type="number"
                value={profile.med}
                onChange={(e) => onFieldChange('med', numVal(e.target.value))}
                className={inputCls}
              />
            </FormRow>
            <FormRow label="Voluntary Retirement / Termination">
              <input
                type="number"
                value={profile.vrs}
                onChange={(e) => onFieldChange('vrs', numVal(e.target.value))}
                className={inputCls}
              />
            </FormRow>
            <FormRow label="Perquisite Valuation">
              <input
                type="number"
                value={profile.perq}
                onChange={(e) => onFieldChange('perq', numVal(e.target.value))}
                className={inputCls}
              />
            </FormRow>
            <FormRow label="HP: Rent / Municipal Valuation">
              <input
                type="number"
                value={profile.hpR}
                onChange={(e) => onFieldChange('hpR', numVal(e.target.value))}
                className={inputCls}
              />
            </FormRow>
            <FormRow label="HP: Municipal / NAC Tax Paid">
              <input
                type="number"
                value={profile.hpM}
                onChange={(e) => onFieldChange('hpM', numVal(e.target.value))}
                className={inputCls}
              />
            </FormRow>
            <FormRow label="HP: Interest on Housing Loan">
              <input
                type="number"
                value={profile.hpI}
                onChange={(e) => onFieldChange('hpI', numVal(e.target.value))}
                className={inputCls}
              />
            </FormRow>
            <FormRow label="Income from Other Sources">
              <input
                type="number"
                value={profile.oth}
                onChange={(e) => onFieldChange('oth', numVal(e.target.value))}
                className={inputCls}
              />
            </FormRow>
            <FormRow label="Net House Property Income">
              <div className="text-right font-mono tabular-nums text-sm font-bold text-amber-700 dark:text-amber-300 py-1">
                {fmtRupee(comp.hpNet)}
              </div>
            </FormRow>
          </div>
        </section>
      </div>

      {/* Vibrant Monthly Salary Breakdown Grid */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-gradient-to-r from-indigo-900 via-blue-800 to-teal-800 text-white">
          <div>
            <h3 className="text-sm font-bold text-white">Monthly Salary Breakdown</h3>
            <p className="text-xs text-blue-100 mt-0.5">
              Enter monthly pay, allowances, and arrears (DA and Gross are both-way editable). February IT auto-balances.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onOpenDefaultDa && (
              <button
                type="button"
                onClick={onOpenDefaultDa}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  defaultDaEnabled
                    ? 'border-amber-300/80 bg-amber-400/20 text-amber-100 hover:bg-amber-400/30'
                    : 'border-white/25 bg-white/15 text-white hover:bg-white/25'
                }`}
                title="Configure fixed month-to-month Default DA %"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>
                  {defaultDaEnabled
                    ? defaultDaLocked
                      ? 'Default DA % (Locked)'
                      : 'Default DA % (On)'
                    : 'Default DA %'}
                </span>
              </button>
            )}
            <label className="inline-flex items-center gap-2 rounded-lg bg-white/15 border border-white/25 px-3 py-1.5 text-xs font-medium text-white cursor-pointer select-none hover:bg-white/20 transition-colors">
              <input
                type="checkbox"
                checked={profile.cascade}
                onChange={(e) => onFieldChange('cascade', e.target.checked)}
                className="h-3.5 w-3.5 accent-amber-400 rounded"
              />
              <span>Auto-change remaining months</span>
            </label>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-xs">
            <thead>
              <tr className="bg-indigo-50/90 dark:bg-slate-800 border-b border-indigo-100 dark:border-slate-700 text-indigo-950 dark:text-slate-200">
                <th className="sticky left-0 z-10 bg-indigo-50 dark:bg-slate-800 px-3 py-2.5 text-left font-bold whitespace-nowrap">
                  Month
                </th>
                <th className="px-2 py-2.5 text-right font-bold whitespace-nowrap">Basic Salary</th>
                <th className="px-2 py-2.5 text-right font-bold whitespace-nowrap">LIC</th>
                <th className="px-2 py-2.5 text-right font-bold whitespace-nowrap">
                  <select
                    aria-label="Choose GIS or HBA"
                    value={profile.gl}
                    onChange={(e) => onFieldChange('gl', e.target.value as InsuranceLabel)}
                    className="rounded border border-indigo-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-1.5 py-0.5 text-xs font-bold text-indigo-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  >
                    <option value="GIS">GIS</option>
                    <option value="HBA">HBA</option>
                  </select>
                </th>
                <th className="px-2 py-2.5 text-right font-bold whitespace-nowrap">
                  <span className="inline-flex items-center justify-end gap-1">
                    {defaultDaEnabled && defaultDaLocked && (
                      <Lock className="h-3 w-3 text-amber-600 dark:text-amber-400" aria-label="Locked" />
                    )}
                    <span>DA %</span>
                  </span>
                </th>
                <th className="px-2 py-2.5 text-right font-bold whitespace-nowrap text-teal-800 dark:text-teal-300">
                  D.A (₹)
                </th>
                <th className="px-2 py-2.5 text-right font-bold whitespace-nowrap">H.R.A (₹)</th>
                <th className="px-2 py-2.5 text-right font-bold whitespace-nowrap text-blue-800 dark:text-blue-300">
                  Gross Total
                </th>
                <th className="px-2 py-2.5 text-right font-bold whitespace-nowrap">CPF / GPF</th>
                <th className="px-2 py-2.5 text-right font-bold whitespace-nowrap">P.T</th>
                <th className="px-3 py-2.5 text-right font-bold whitespace-nowrap text-emerald-800 dark:text-emerald-300">
                  I.T (Income Tax)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {profile.rows.map((r, i) => {
                const cm = comp.months[i];
                const isFeb = i === 11;
                return (
                  <tr
                    key={MONTHS[i]}
                    className={`${
                      i % 2 === 1
                        ? 'bg-indigo-50/60 dark:bg-indigo-950/25'
                        : 'bg-white dark:bg-slate-900'
                    } hover:bg-sky-50/80 dark:hover:bg-indigo-900/35 transition-colors`}
                  >
                    <td
                      className={`sticky left-0 z-10 px-3 py-1.5 font-mono font-bold text-indigo-900 dark:text-indigo-300 whitespace-nowrap ${
                        i % 2 === 1
                          ? 'bg-indigo-50 dark:bg-indigo-950'
                          : 'bg-white dark:bg-slate-900'
                      }`}
                    >
                      {cm.label}
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        value={r.b}
                        onChange={(e) => onSalaryChange(i, 'b', numVal(e.target.value))}
                        className={cellInputCls}
                        aria-label={`${cm.label} Basic Salary`}
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        value={r.lic}
                        onChange={(e) => onSalaryChange(i, 'lic', numVal(e.target.value))}
                        className={cellInputCls}
                        aria-label={`${cm.label} LIC`}
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        value={r.gis}
                        onChange={(e) => onSalaryChange(i, 'gis', numVal(e.target.value))}
                        className={cellInputCls}
                        aria-label={`${cm.label} ${profile.gl}`}
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        value={r.da}
                        disabled={defaultDaEnabled && defaultDaLocked}
                        title={
                          defaultDaEnabled && defaultDaLocked
                            ? 'Locked by Default DA % setting — click "Default DA %" above to change'
                            : undefined
                        }
                        onChange={(e) => onSalaryChange(i, 'da', numVal(e.target.value))}
                        className={`${cellInputCls} min-w-[54px]`}
                        aria-label={`${cm.label} DA percent`}
                      />
                    </td>
                    <td className="px-2 py-1.5 text-right font-mono tabular-nums font-semibold text-teal-700 dark:text-teal-300 whitespace-nowrap">
                      {fmtRupee(cm.da)}
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        value={r.hra}
                        onChange={(e) => onSalaryChange(i, 'hra', numVal(e.target.value))}
                        className={cellInputCls}
                        aria-label={`${cm.label} HRA`}
                      />
                    </td>
                    <td className="px-2 py-1.5 text-right font-mono tabular-nums font-bold text-blue-700 dark:text-blue-300 whitespace-nowrap">
                      {fmtRupee(cm.total)}
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        value={cm.cpf}
                        onChange={(e) => onSalaryChange(i, 'cpf', e.target.value)}
                        className={cellInputCls}
                        aria-label={`${cm.label} CPF or GPF`}
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        value={r.pt}
                        onChange={(e) => onSalaryChange(i, 'pt', numVal(e.target.value))}
                        className={`${cellInputCls} min-w-[58px]`}
                        aria-label={`${cm.label} PT`}
                      />
                    </td>
                    <td className="px-3 py-1.5">
                      <input
                        type="number"
                        value={isFeb ? cm.it : r.it}
                        disabled={isFeb}
                        title={
                          isFeb
                            ? comp.refund > 0
                              ? `No Feb tax — Refund due: ${fmtRupee(comp.refund)}`
                              : 'Auto-calculated balance tax after Mar–Jan instalments'
                            : undefined
                        }
                        onChange={(e) => onSalaryChange(i, 'it', numVal(e.target.value))}
                        className={cellInputCls}
                        aria-label={`${cm.label} Income Tax`}
                      />
                    </td>
                  </tr>
                );
              })}

              {/* Arrear Rows (Amber / Orange Tint) */}
              {profile.arrears.map((a) => {
                const arGross = getArrearEffectiveGross(a);
                const arCpf = getArrearCpf(a, comp.isNPS);
                return (
                  <tr
                    key={a.id}
                    className="bg-gradient-to-r from-amber-50 to-orange-50/70 dark:from-amber-950/30 dark:to-orange-950/20 hover:from-amber-100/70 hover:to-orange-100/60 dark:hover:from-amber-950/40 dark:hover:to-orange-950/30 transition-colors"
                  >
                    <td
                      className="sticky left-0 z-10 bg-amber-50 dark:bg-[#22190c] px-3 py-1.5"
                      colSpan={5}
                    >
                      <input
                        type="text"
                        value={a.label}
                        onChange={(e) => onArrearChange(a.id, { label: e.target.value })}
                        placeholder="Arrear description"
                        className="w-full max-w-[260px] rounded-md border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-bold italic text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/35"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        value={a.daAmount}
                        onChange={(e) => onArrearChange(a.id, { daAmount: numVal(e.target.value) })}
                        title="Enter the DA arrear amount (90%). Gross auto-calculates as DA × 100/90"
                        placeholder="DA amount"
                        className={cellInputCls}
                        aria-label={`${a.label} DA amount`}
                      />
                    </td>
                    <td className="px-2 py-1.5 text-center text-amber-500/70">—</td>
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        value={arGross}
                        onChange={(e) => onArrearChange(a.id, { gross: numVal(e.target.value) })}
                        title="Enter the Gross arrear amount. DA (90%) auto-calculates as Gross × 90/100"
                        placeholder="Gross total"
                        className="w-full min-w-[74px] rounded-md border border-amber-400/90 dark:border-amber-700 bg-white dark:bg-slate-950/90 px-2 py-1 text-right text-xs font-mono tabular-nums font-bold text-amber-800 dark:text-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-500/35 transition-colors"
                        aria-label={`${a.label} Gross total`}
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        value={arCpf}
                        onChange={(e) =>
                          onArrearChange(a.id, {
                            cpfOverride: e.target.value === '' ? null : numVal(e.target.value),
                          })
                        }
                        className={cellInputCls}
                        aria-label={`${a.label} CPF or NPS`}
                      />
                    </td>
                    <td className="px-3 py-1.5 text-right" colSpan={2}>
                      <button
                        type="button"
                        onClick={() => onRemoveArrear(a.id)}
                        title="Remove this arrear row"
                        aria-label={`Remove ${a.label}`}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/50 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    </td>
                  </tr>
                );
              })}

              {/* Add Arrear Row */}
              <tr className="bg-slate-50/70 dark:bg-slate-900">
                <td colSpan={11} className="px-3 py-2.5">
                  <button
                    type="button"
                    onClick={onAddArrear}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add arrear row</span>
                  </button>
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white font-mono tabular-nums font-bold">
                <td className="sticky left-0 z-10 bg-slate-900 px-3 py-3 text-left font-sans text-xs tracking-wide whitespace-nowrap">
                  Annual Total
                </td>
                <td className="px-2 py-3 text-right whitespace-nowrap">{fmtRupee(comp.totals.pay)}</td>
                <td className="px-2 py-3 text-right whitespace-nowrap">
                  {comp.totals.lic ? fmtRupee(comp.totals.lic) : '—'}
                </td>
                <td className="px-2 py-3 text-right whitespace-nowrap">
                  {comp.totals.gis ? fmtRupee(comp.totals.gis) : '—'}
                </td>
                <td className="px-2 py-3 text-right whitespace-nowrap"></td>
                <td className="px-2 py-3 text-right text-teal-300 whitespace-nowrap">
                  {fmtRupee(comp.totals.da)}
                </td>
                <td className="px-2 py-3 text-right whitespace-nowrap">{fmtRupee(comp.totals.hra)}</td>
                <td className="px-2 py-3 text-right text-amber-300 whitespace-nowrap">
                  {fmtRupee(comp.totals.tot)}
                </td>
                <td className="px-2 py-3 text-right whitespace-nowrap">{fmtRupee(comp.totals.cpf)}</td>
                <td className="px-2 py-3 text-right whitespace-nowrap">{fmtRupee(comp.totals.pt)}</td>
                <td className="px-3 py-3 text-right text-emerald-300 whitespace-nowrap">
                  {fmtRupee(comp.totals.it)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}
