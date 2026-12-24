import type { ReactNode } from 'react';
import {
  AnnualTotals,
  ComputedArrear,
  ComputedMonth,
  fmt,
  MONTHS,
  PrintDesign,
  TaxProfile,
} from '../tax';

interface DetailParticularsSheetProps {
  profile: TaxProfile;
  design?: PrintDesign;
  months: ComputedMonth[];
  arrears: ComputedArrear[];
  totals: AnnualTotals;
  nav: number;
  hpNet: number;
  isNextYear?: boolean;
  fyLabel: string;
  onProjectionChange?: (patch: Partial<Pick<TaxProfile, 'nb' | 'nd' | 'im' | 'ia'>>) => void;
}

interface PaperLineProps {
  label: ReactNode;
  value: number;
  negative?: boolean;
  isClassic: boolean;
  blankIfZero?: boolean;
  centerLabel?: boolean;
}

function formatNum(value: number, isClassic: boolean): string {
  return isClassic ? String(Math.round(value || 0)) : fmt(value);
}

function PaperLine({
  label,
  value,
  negative,
  isClassic,
  blankIfZero,
  centerLabel,
}: PaperLineProps) {
  if (isClassic) {
    const showValue = !(blankIfZero && value === 0);
    return (
      <div className={`classic-dp-row${centerLabel ? ' center-label' : ''}`}>
        <div className="classic-dp-label">{label}</div>
        <div className="classic-dp-neg">{negative ? '(-)' : ''}</div>
        <div className="classic-dp-val">
          {showValue ? `${formatNum(value, true)} /-` : ''}
        </div>
      </div>
    );
  }

  return (
    <div className="paper-ln">
      <span className="l">{label}</span>
      <span className="d" />
      {negative && <span>(-)</span>}
      <span className="v">{fmt(value)} /-</span>
    </div>
  );
}

export function DetailParticularsSheet({
  profile,
  design = 'modern',
  months,
  arrears,
  totals,
  nav,
  hpNet,
  isNextYear = false,
  fyLabel,
  onProjectionChange,
}: DetailParticularsSheetProps) {
  const isClassic = design === 'classic';
  const title = isNextYear
    ? `DETAIL PARTICULARS OF ${profile.name} - ASSESSMENT SHEET FOR ${fyLabel} YEARS`
    : `DETAIL PARTICULARS OF ${profile.name}`;

  const vrsValue = isNextYear ? 0 : profile.vrs;

  return (
    <div className="paper">
      {isNextYear && onProjectionChange && (
        <div className="no-print mb-4 rounded-md border border-dashed border-slate-400 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-800 font-sans">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="font-semibold">
              Projection for next FY <span className="font-mono">{fyLabel}</span>
            </span>
            <span className="text-slate-600">
              Uses February's Basic, DA %, and deductions for all 12 months.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2.5">
            <label className="inline-flex items-center gap-1.5">
              <span>Override Basic:</span>
              <input
                type="number"
                value={profile.nb}
                onChange={(e) => onProjectionChange({ nb: e.target.value })}
                placeholder="Feb basic"
                className="w-24 rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono tabular-nums text-slate-900"
              />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span>Override DA %:</span>
              <input
                type="number"
                value={profile.nd}
                onChange={(e) => onProjectionChange({ nd: e.target.value })}
                placeholder="Feb DA"
                className="w-20 rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono tabular-nums text-slate-900"
              />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span>Increment from:</span>
              <select
                value={profile.im}
                onChange={(e) => onProjectionChange({ im: Number(e.target.value) })}
                className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900"
              >
                {MONTHS.map((m, i) => (
                  <option key={m} value={i}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span>Add to Basic ₹:</span>
              <input
                type="number"
                value={profile.ia}
                onChange={(e) => onProjectionChange({ ia: e.target.value })}
                placeholder="0"
                className="w-24 rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono tabular-nums text-slate-900"
              />
            </label>
          </div>
        </div>
      )}

      <h2>{title}</h2>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <h4>Pay & Allowance (Salary) :-</h4>
        <small
          className="sheet-meta"
          style={{ fontSize: '11.5px', fontWeight: 700, paddingBottom: '4px' }}
        >
          FY: {fyLabel} | PAN: {profile.pan}
        </small>
      </div>

      <table className="dp">
        <thead>
          <tr>
            <th>Month</th>
            <th>Pay</th>
            <th>P. P</th>
            <th>D. A</th>
            <th>H. R. A</th>
            <th>O. A</th>
            <th>Total</th>
            <th>C.P.F/GPF</th>
            <th>L. I C</th>
            <th>{profile.gl}</th>
            <th>I T</th>
            <th>P T</th>
          </tr>
          <tr className="cn">
            <th>1</th>
            <th>2</th>
            <th>3</th>
            <th>4</th>
            <th>5</th>
            <th>6</th>
            <th>7</th>
            <th>8</th>
            <th>9</th>
            <th>10</th>
            <th>12</th>
            <th>13</th>
          </tr>
        </thead>
        <tbody>
          {months.map((m, idx) => {
            const isFeb = idx === 11;
            const itDisplay =
              isClassic && isFeb && m.it === 0
                ? 'NIL'
                : m.it
                  ? formatNum(m.it, isClassic)
                  : '0';
            return (
              <tr key={m.label}>
                <td>{m.label}</td>
                <td>{formatNum(m.pay, isClassic)}</td>
                <td>0</td>
                <td>{formatNum(m.da, isClassic)}</td>
                <td>{formatNum(m.hra, isClassic)}</td>
                <td>0</td>
                <td>{formatNum(m.total, isClassic)}</td>
                <td>{formatNum(m.cpf, isClassic)}</td>
                <td>{formatNum(m.lic, isClassic)}</td>
                <td>{formatNum(m.gis, isClassic)}</td>
                <td>{itDisplay}</td>
                <td>{formatNum(m.pt, isClassic)}</td>
              </tr>
            );
          })}
          {arrears.map((a) =>
            isClassic ? (
              <tr key={a.id} className="ar-classic">
                <td className="ar-label">{a.label}</td>
                <td>{a.daAmount === 0 && a.gross === 0 ? '0' : ''}</td>
                <td />
                <td>{a.daAmount > 0 ? formatNum(a.daAmount, true) : ''}</td>
                <td />
                <td />
                <td>{formatNum(a.gross, true)}</td>
                <td>{formatNum(a.cpf, true)}</td>
                <td />
                <td />
                <td />
                <td />
              </tr>
            ) : (
              <tr key={a.id}>
                <td colSpan={2} style={{ fontSize: '0.85em', whiteSpace: 'nowrap' }}>
                  {a.label}
                </td>
                <td />
                <td>{fmt(a.daAmount)}</td>
                <td />
                <td />
                <td>{fmt(a.gross)}</td>
                <td>{fmt(a.cpf)}</td>
                <td />
                <td />
                <td />
                <td />
              </tr>
            )
          )}
          <tr className="t">
            <td>TOTAL</td>
            <td>{formatNum(totals.pay, isClassic)}</td>
            <td>0</td>
            <td>{formatNum(totals.da, isClassic)}</td>
            <td>{formatNum(totals.hra, isClassic)}</td>
            <td>0</td>
            <td>{formatNum(totals.tot, isClassic)}</td>
            <td>{formatNum(totals.cpf, isClassic)}</td>
            <td>{formatNum(totals.lic, isClassic)}</td>
            <td>{formatNum(totals.gis, isClassic)}</td>
            <td>{formatNum(totals.it, isClassic)}</td>
            <td>{formatNum(totals.pt, isClassic)}</td>
          </tr>
        </tbody>
      </table>

      <div className="dpx-block">
        <h4>{isClassic ? 'Perquisites as per form 12BA' : 'Perquisites as per Form 12BA'}</h4>
        <PaperLine
          label="Medical reimbursement by the employer"
          value={profile.med}
          isClassic={isClassic}
        />
        <PaperLine
          label="Amount received on voluntary retirement / Termination"
          value={vrsValue}
          isClassic={isClassic}
        />

        <h4>Income from House properties</h4>
        <PaperLine
          label="Higher : rent received during the year or municipal valuation"
          value={profile.hpR}
          isClassic={isClassic}
        />
        <PaperLine
          label={
            isClassic
              ? 'Less :- Standard deduction for repairs and maintenance'
              : 'Less: Standard deduction for repairs and maintenance (30%)'
          }
          value={nav * 0.3}
          isClassic={isClassic}
        />
        <PaperLine label="Municipal or NAC tax" value={profile.hpM} isClassic={isClassic} />
        <PaperLine
          label="Less: Municipal / NAC tax etc."
          value={profile.hpM}
          negative
          isClassic={isClassic}
        />
        <PaperLine
          label="Less: Interest paid on House Building loan"
          value={profile.hpI}
          negative
          isClassic={isClassic}
        />
        <PaperLine
          label={
            isClassic ? <b>Net Income from House properties</b> : <b>NET INCOME FROM HOUSE PROPERTIES</b>
          }
          value={hpNet}
          isClassic={isClassic}
          blankIfZero={isClassic}
          centerLabel={isClassic}
        />

        {isClassic ? (
          <>
            <PaperLine
              label="Income earned from other sources (Interest earned etc.)"
              value={profile.oth}
              isClassic
            />
            <h4 className="classic-nps-head">Deduction u/s 80CCD(2)</h4>
            <PaperLine
              label="(Employer contribution toward NPS)"
              value={profile.nps}
              isClassic
              blankIfZero
            />
          </>
        ) : (
          <>
            <h4>Income earned from other sources (Interest earned etc.)</h4>
            <PaperLine label="" value={profile.oth} isClassic={false} />
            <h4>Deduction u/s 80CCD(2)</h4>
            <PaperLine label="(Employer contribution toward NPS)" value={profile.nps} isClassic={false} />
          </>
        )}
      </div>
    </div>
  );
}
