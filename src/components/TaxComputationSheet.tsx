import type { ReactNode } from 'react';
import {
  AnnualTotals,
  fmt,
  PrintDesign,
  TaxProfile,
  TaxRegime,
  TaxResult,
} from '../tax';

interface TaxComputationSheetProps {
  profile: TaxProfile;
  design: PrintDesign;
  totals: AnnualTotals;
  gross: number;
  hpNet: number;
  c80: number;
  hraEx: number;
  activeRegime: TaxRegime;
  activeStd: number;
  activeTaxable: number;
  activeTax: TaxResult;
  relief: number;
  isNextYear?: boolean;
  nextYearLabel?: string;
}

interface XRowProps {
  label: ReactNode;
  value: number;
  negative?: boolean;
  nilIfZero?: boolean;
  small?: boolean;
  underline?: boolean;
  isClassic: boolean;
  className?: string;
}

function XRow({
  label,
  value,
  negative,
  nilIfZero,
  small,
  underline = true,
  isClassic,
  className,
}: XRowProps) {
  const formatted =
    nilIfZero && value <= 0
      ? 'NIL'
      : isClassic
        ? String(Math.round(value || 0))
        : fmt(value);

  return (
    <div className={`xr${small ? ' sm' : ''}${underline ? '' : ' nu'}${className ? ` ${className}` : ''}`}>
      <div>{label}</div>
      <div className="xn">{negative ? '(-)' : ''}</div>
      <div className="xu">
        <span className="xc-prefix">
          <span>:</span>
          <span>₹</span>
        </span>
        <span className="xc-val">{formatted} /-</span>
      </div>
    </div>
  );
}

export function TaxComputationSheet({
  profile,
  design,
  totals,
  gross,
  hpNet,
  c80,
  hraEx,
  activeRegime,
  activeStd,
  activeTaxable,
  activeTax,
  relief,
  isNextYear = false,
  nextYearLabel,
}: TaxComputationSheetProps) {
  const isClassic = design === 'classic';
  const regimeLabel = activeRegime === 'new' ? 'NEW' : 'OLD';
  const vrsValue = isNextYear ? 0 : profile.vrs;

  return (
    <div className="paper cal">
      <h3>
        {isClassic ? (
          <>
            CALCULATION OF INCOME TAX OF SRI/SMT:-{profile.name},{profile.desig} FOR THE FINANCIAL
            YEAR OF {profile.fy} AND AY-{profile.ay},PAN:-{profile.pan}({regimeLabel} REGIME)
            {isNextYear && nextYearLabel ? ` ASSESSMENT SHEET FOR ${nextYearLabel} YEARS` : ''}
          </>
        ) : (
          <>
            <div className="hd1">CALCULATION OF INCOME TAX</div>
            <div className="hd2">
              OF SRI/SMT: <u>{profile.name}</u>, {profile.desig}
            </div>
            <div className="hs">
              <div className="hc">
                <small>Financial Year</small>
                <b>{profile.fy}</b>
              </div>
              <div className="hc">
                <small>Assessment Year</small>
                <b>{profile.ay}</b>
              </div>
              <div className="hc">
                <small>PAN</small>
                <b>{profile.pan}</b>
              </div>
              <div className="hc">
                <small>Regime</small>
                <b>{regimeLabel}</b>
              </div>
            </div>
            {isNextYear && nextYearLabel && (
              <div className="hb">ASSESSMENT SHEET FOR {nextYearLabel} YEARS</div>
            )}
          </>
        )}
      </h3>

      <h4>Income Particulars</h4>
      <div className="cal-ip">
        <XRow
          small
          underline={false}
          isClassic={isClassic}
          label="1. Income from salary (Pay+G.P+D.A+H.R.A+O.A+Govt.Contribution to NPS)"
          value={totals.tot}
        />
        <XRow
          small
          underline={false}
          isClassic={isClassic}
          label="2. Amount received on voluntary retirement/termination"
          value={vrsValue}
        />
        <XRow
          small
          underline={false}
          isClassic={isClassic}
          label="3. Valuation on perquisite (Licence fee for free accommodation.etc)"
          value={profile.perq}
        />
        <XRow
          small
          underline={false}
          isClassic={isClassic}
          label="4. Medical reimbursement by the employer"
          value={profile.med}
        />
        <XRow
          small
          underline={false}
          isClassic={isClassic}
          label="5. Income from House properties"
          value={hpNet}
        />
        <XRow
          small
          underline
          isClassic={isClassic}
          label="6. Other income"
          value={profile.oth}
        />
      </div>

      <h4 className="sub-heading">Computation of total income and tax payable thereon</h4>
      <div className="cal-cp">
        <XRow underline={false} isClassic={isClassic} label="Gross Income" value={gross} />
        <XRow
          underline={false}
          isClassic={isClassic}
          label="Less: Standard Deduction under Section 16 {i(a)}"
          value={activeStd}
          negative
        />
        {activeRegime === 'old' && (
          <>
            <XRow
              underline={!isClassic}
              isClassic={isClassic}
              label="Less: HRA exemption u/s 10(13A)"
              value={hraEx}
              negative
            />
            <XRow
              underline={!isClassic}
              isClassic={isClassic}
              label="Less: Deduction u/s 80C (GPF/LIC/GIS)"
              value={c80}
              negative
            />
            <XRow
              underline={!isClassic}
              isClassic={isClassic}
              label="Less: Professional Tax"
              value={totals.pt}
              negative
            />
          </>
        )}
        <div className="xd">Deduction</div>
        <XRow
          underline
          isClassic={isClassic}
          label="Deduction u/s 80CCD(2) (Employer Contribution toward NPS)"
          value={profile.nps}
          negative
        />
        <XRow underline isClassic={isClassic} label={<b>Total Taxable Income</b>} value={activeTaxable} />
        <XRow
          underline
          isClassic={isClassic}
          label="Total Tax before Rebate on Taxable Income"
          value={activeTax.taxBeforeRebate}
        />
        <XRow
          underline
          isClassic={isClassic}
          label="Less:Tax Rebate under Section 87A(Lower Income bracket)"
          value={activeTax.rebate}
          negative
        />
        <XRow
          underline
          isClassic={isClassic}
          label="Net tax after Rebate Payable"
          value={activeTax.netAfterRebate}
          nilIfZero
        />
        <XRow
          underline
          isClassic={isClassic}
          label="Add:Health &Education cess@4% of tax"
          value={activeTax.cess}
          nilIfZero
        />
        <XRow
          underline
          isClassic={isClassic}
          label={<b>Total Income Tax payable</b>}
          value={activeTax.total}
          nilIfZero
        />
        <XRow
          underline
          isClassic={isClassic}
          label="Relief Under Section 89(1)as per Form 10E"
          value={relief}
          negative
          nilIfZero
        />
        <XRow
          underline
          isClassic={isClassic}
          label="Income tax already paid"
          value={totals.itPre}
          negative
          nilIfZero
        />
        <XRow
          underline
          isClassic={isClassic}
          label={<b>Balance income tax to be paid</b>}
          value={totals.febIt}
          nilIfZero
        />
        {totals.refund > 0 && (
          <XRow
            underline
            isClassic={isClassic}
            className="xr-refund"
            label={<b>Refundable / Income tax refund due</b>}
            value={totals.refund}
          />
        )}
      </div>

      <p
        className="checked-label"
        style={{
          textAlign: 'center',
          fontWeight: 800,
          textDecoration: 'underline',
          marginTop: '30px',
          color: '#000',
        }}
      >
        CHECKED
      </p>
    </div>
  );
}
