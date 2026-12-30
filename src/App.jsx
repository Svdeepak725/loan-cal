import { useMemo, useState } from 'react';
import { Calculator, CircleAlert, IndianRupee, RotateCcw, Wallet, ShieldCheck } from 'lucide-react';

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 2,
});

const LIMITS = {
  amount: 1000000000, // ₹100 crore
  rate: 100,          // annual percentage
  months: 360,        // 30 years
};

function parseNumericInput(raw) {
  const value = String(raw).trim();
  if (!value) return { empty: true, valid: false, number: NaN };

  // Allow plain digits or correctly grouped Indian/international comma formats.
  const validFormat = /^(?:\d+|\d{1,2}(?:,\d{2})*,\d{3}|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(value);
  if (!validFormat) return { empty: false, valid: false, number: NaN };
  const number = Number(value.replace(/,/g, ''));
  return { empty: false, valid: Number.isFinite(number), number };
}

function validateAmount(raw) {
  const parsed = parseNumericInput(raw);
  if (parsed.empty) return 'Please enter a loan amount.';
  if (/^-\s*\d/.test(String(raw).trim())) return 'Loan amount cannot be negative.';
  if (!parsed.valid) return 'Use numbers only; commas and a decimal point are allowed.';
  if (parsed.number <= 0) return 'Loan amount must be greater than ₹0.';
  if (parsed.number > LIMITS.amount) return 'Loan amount cannot exceed ₹100 crore.';
  if ((String(raw).trim().replace(/,/g, '').split('.')[1] || '').length > 2) return 'Use no more than 2 decimal places.';
  return '';
}

function validateRate(raw) {
  const value = String(raw).trim();
  if (!value) return 'Please enter the annual interest rate.';
  if (/^-\s*\d/.test(value)) return 'Interest rate cannot be negative.';
  if (!/^\d+(?:\.\d+)?$/.test(value)) return 'Use digits and a single decimal point, such as 8.5.';
  const parsed = parseNumericInput(raw);
  if (!parsed.valid) return 'Use a valid number, such as 8.5.';
  if (parsed.number > LIMITS.rate) return 'Annual interest rate cannot exceed 100%.';
  if ((String(raw).trim().replace(/,/g, '').split('.')[1] || '').length > 2) return 'Use no more than 2 decimal places.';
  return '';
}

function validateTenure(raw, unit) {
  const parsed = parseNumericInput(raw);
  if (parsed.empty) return 'Please enter the repayment tenure.';
  if (/^-\s*\d/.test(String(raw).trim())) return 'Tenure must be a positive whole number.';
  if (!parsed.valid || !/^\d+$/.test(String(raw).trim())) return 'Tenure must be a whole number.';
  if (parsed.number <= 0) return 'Tenure must be at least 1.';
  const months = unit === 'years' ? parsed.number * 12 : parsed.number;
  if (months > LIMITS.months) return 'Maximum repayment tenure is 30 years (360 months).';
  return '';
}

function calculateEmi(principal, annualRate, months) {
  const monthlyRate = annualRate / 1200;
  if (monthlyRate === 0) return principal / months;
  const factor = (1 + monthlyRate) ** months;
  return principal * monthlyRate * factor / (factor - 1);
}

export default function App() {
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('');
  const [tenure, setTenure] = useState('');
  const [tenureUnit, setTenureUnit] = useState('years');
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({ loanAmount: false, interestRate: false, tenure: false });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [calculated, setCalculated] = useState(false);

  const principal = Number(String(amount).replace(/,/g, ''));
  const annualRate = Number(String(rate).replace(/,/g, ''));
  const tenureValue = Number(tenure);
  const months = tenureUnit === 'years' ? tenureValue * 12 : tenureValue;

  const result = useMemo(() => {
    if (!calculated) return null;
    const emi = calculateEmi(principal, annualRate, months);
    const totalPayment = emi * months;
    if (![emi, totalPayment, principal].every(Number.isFinite) || emi <= 0 || totalPayment <= 0) return null;
    return { emi, totalInterest: Math.max(0, totalPayment - principal), totalPayment };
  }, [calculated, principal, annualRate, months]);

  const validateField = (field, value, unit = tenureUnit) => {
    if (field === 'loanAmount') return validateAmount(value);
    if (field === 'interestRate') return validateRate(value);
    return validateTenure(value, unit);
  };
  const setFieldError = (field, error) => {
    setErrors(current => {
      const next = { ...current };
      if (error) next[field] = error;
      else delete next[field];
      return next;
    });
  };
  const update = (setter, field, value) => {
    setter(value);
    setCalculated(false);
    setFieldError(field, !String(value).trim() && !isSubmitted ? '' : validateField(field, value));
  };
  const focus = (field, value) => {
    if (!isSubmitted && !String(value).trim()) setFieldError(field, '');
  };
  const blur = (field, value) => {
    setTouched(current => ({ ...current, [field]: true }));
    setFieldError(field, validateField(field, value));
  };

  function handleCalculate(event) {
    event.preventDefault();
    const validation = {
      loanAmount: validateAmount(amount),
      interestRate: validateRate(rate),
      tenure: validateTenure(tenure, tenureUnit),
    };
    const nextErrors = {};
    Object.entries(validation).forEach(([field, error]) => {
      if (error) nextErrors[field] = error;
    });
    setErrors(nextErrors);
    setTouched({ loanAmount: true, interestRate: true, tenure: true });
    setIsSubmitted(true);
    setCalculated(Object.keys(nextErrors).length === 0);
  }

  function preventInputSubmit(event) {
    if (event.key === 'Enter' && event.target.tagName === 'INPUT') event.preventDefault();
  }

  function reset() {
    setAmount(''); setRate(''); setTenure(''); setTenureUnit('years');
    setErrors({});
    setTouched({ loanAmount: false, interestRate: false, tenure: false });
    setIsSubmitted(false);
    setCalculated(false);
  }

  return <main className="page-shell">
    <header className="topbar">
      <a className="brand" href="#home" aria-label="EMI calculator home"><span className="brand-mark"><Calculator size={20} /></span><span>clear<span className="brand-accent">calc</span></span></a>
      <span className="topbar-note">GENERAL LOAN EMI PREDICTOR</span>
    </header>

    <section className="intro" id="home">
      <div className="eyebrow"><span /> SIMPLE LOAN PLANNER</div>
      <h1>Know your EMI.<br /><span>Plan with confidence.</span></h1>
      <p>Enter your own loan amount, annual interest rate and repayment tenure to estimate your monthly instalment.</p>
    </section>

    <section className="calculator-card" aria-label="General loan EMI calculator">
      <form className="form-panel" onSubmit={handleCalculate} onKeyDown={preventInputSubmit} noValidate>
        <div className="panel-heading">
          <div><span className="section-kicker">ENTER YOUR VALUES</span><h2>Loan details</h2></div>
          <button className="reset-button" type="button" onClick={reset}><RotateCcw size={15} /> Clear</button>
        </div>

        <div className="field-group">
          <label htmlFor="amount">Loan amount</label>
          <div className={`input-wrap ${errors.loanAmount ? 'has-error' : touched.loanAmount && String(amount).trim() && !errors.loanAmount ? 'is-valid' : ''}`}>
            <span className="input-prefix"><IndianRupee size={17} /></span>
            <input id="amount" name="amount" type="text" inputMode="decimal" autoComplete="off" spellCheck="false" placeholder="e.g. 5,00,000.50" value={amount} onChange={e => update(setAmount, 'loanAmount', e.target.value)} onFocus={() => focus('loanAmount', amount)} onBlur={() => blur('loanAmount', amount)} aria-invalid={!!errors.loanAmount} aria-describedby="amount-hint amount-error" />
          </div>
          <small className="field-hint" id="amount-hint">Commas and up to 2 decimal places are supported (e.g. 5,00,000.50).</small>
          <small className={`error ${errors.loanAmount ? '' : 'error-hidden'}`} id="amount-error" role="alert"><CircleAlert size={15} aria-hidden="true" /><span>{errors.loanAmount || '\u00a0'}</span></small>
        </div>

        <div className="field-group">
          <label htmlFor="rate">Annual interest rate</label>
          <div className={`input-wrap ${errors.interestRate ? 'has-error' : touched.interestRate && String(rate).trim() && !errors.interestRate ? 'is-valid' : ''}`}>
            <input id="rate" name="rate" className="no-prefix" type="text" inputMode="decimal" autoComplete="off" spellCheck="false" placeholder="e.g. 8.75" value={rate} onChange={e => update(setRate, 'interestRate', e.target.value)} onFocus={() => focus('interestRate', rate)} onBlur={() => blur('interestRate', rate)} aria-invalid={!!errors.interestRate} aria-describedby="rate-hint rate-error" />
            <span className="input-suffix">% per year</span>
          </div>
          <small className="field-hint" id="rate-hint">Decimals up to 2 places are supported (e.g. 8.75%). 0% is also valid.</small>
          <small className={`error ${errors.interestRate ? '' : 'error-hidden'}`} id="rate-error" role="alert"><CircleAlert size={15} aria-hidden="true" /><span>{errors.interestRate || '\u00a0'}</span></small>
        </div>

        <div className="field-group">
          <label htmlFor="tenure">Repayment tenure</label>
          <div className={`input-wrap ${errors.tenure ? 'has-error' : touched.tenure && String(tenure).trim() && !errors.tenure ? 'is-valid' : ''}`}>
            <input id="tenure" name="tenure" className="no-prefix" type="text" inputMode="numeric" autoComplete="off" spellCheck="false" placeholder={tenureUnit === 'years' ? 'e.g. 5' : 'e.g. 60'} value={tenure} onChange={e => update(setTenure, 'tenure', e.target.value)} onFocus={() => focus('tenure', tenure)} onBlur={() => blur('tenure', tenure)} aria-invalid={!!errors.tenure} aria-describedby="tenure-hint tenure-error" />
            <select aria-label="Tenure unit" value={tenureUnit} onFocus={() => focus('tenure', tenure)} onBlur={() => blur('tenure', tenure)} onChange={e => { const unit = e.target.value; setTenureUnit(unit); setCalculated(false); setFieldError('tenure', !String(tenure).trim() && !isSubmitted ? '' : validateTenure(tenure, unit)); }}>
              <option value="years">Years</option><option value="months">Months</option>
            </select>
          </div>
          <small className="field-hint" id="tenure-hint">Whole numbers only; maximum 30 years or 360 months.</small>
          <small className={`error ${errors.tenure ? '' : 'error-hidden'}`} id="tenure-error" role="alert"><CircleAlert size={15} aria-hidden="true" /><span>{errors.tenure || '\u00a0'}</span></small>
        </div>

        <button className="calculate-button" type="submit">Calculate EMI <span>→</span></button>
        <p className="helper-text"><ShieldCheck size={14} /> Your entries are used only to calculate this estimate.</p>
      </form>

      <div className="result-panel" aria-live="polite">
        <div className="result-topline"><span className="section-kicker">YOUR ESTIMATE</span><span className="live-dot">EMI SUMMARY</span></div>
        {result ? <>
          <div className="emi-block"><span className="result-label">Your monthly EMI</span><div className="emi-value">{currency.format(result.emi)}</div><span className="result-subtext">for {months} monthly payments</span></div>
          <div className="result-divider" />
          <div className="summary-row"><span><span className="summary-icon interest-icon">↗</span>Total interest</span><strong>{currency.format(result.totalInterest)}</strong></div>
          <div className="summary-row"><span><span className="summary-icon payment-icon"><Wallet size={14} /></span>Total repayment</span><strong>{currency.format(result.totalPayment)}</strong></div>
          <div className="breakdown"><div className="breakdown-labels"><span>Principal</span><strong>Interest</strong></div>          <div className="breakdown-bar"><span style={{ width: `${Math.min(100, Math.max(0, principal / result.totalPayment * 100))}%` }} /></div><div className="breakdown-values"><span>{currency.format(principal)}</span><span>{currency.format(result.totalInterest)}</span></div></div>
        </> : <div className="invalid-state"><span className="invalid-icon">₹</span><h3>Your EMI estimate appears here</h3><p>Enter all three values and select Calculate EMI. Any invalid field will show a helpful message.</p></div>}
        <p className="disclaimer">This is an estimate for planning purposes. Actual lender offers may differ due to fees, rate changes, and rounding.</p>
      </div>
    </section>
    <footer>Made for clearer money decisions <span>·</span> EMI = Equated Monthly Instalment</footer>
  </main>;
}
