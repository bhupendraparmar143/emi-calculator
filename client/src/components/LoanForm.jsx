import { AlertCircle, Calculator, Loader2, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { formatCurrency, formatNumber } from '../utils/currencyFormatter.js';

export function LoanForm({
  inputs,
  fieldErrors,
  isLoading,
  onInputChange,
  onSubmit,
  onReset,
}) {
  const hasErrors = Boolean(
    fieldErrors.loanAmount || fieldErrors.interestRate || fieldErrors.tenure,
  );

  const numericAmount = Number(inputs.loanAmount);
  const amountHint =
    !fieldErrors.loanAmount &&
    inputs.loanAmount !== '' &&
    Number.isFinite(numericAmount) &&
    numericAmount > 0
      ? formatCurrency(numericAmount)
      : '';

  const numericTenure = Number(inputs.tenure);
  const monthsHint =
    !fieldErrors.tenure &&
    inputs.tenure !== '' &&
    Number.isFinite(numericTenure) &&
    numericTenure > 0
      ? `${formatNumber(Number((numericTenure * 12).toFixed(2)))} months`
      : '';

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <section className="card" aria-labelledby="loan-form-heading">
      <div className="card-header">
        <div className="card-title-group">
          <SlidersHorizontal size={20} className="card-title-icon" aria-hidden="true" />
          <div>
            <h2 id="loan-form-heading" className="card-title">
              Loan Parameters
            </h2>
            <p className="card-subtitle">Enter amount, interest rate, and repayment tenure.</p>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-ghost"
          onClick={onReset}
          disabled={isLoading}
          aria-label="Reset loan calculator inputs"
        >
          <RotateCcw size={15} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <div className="input-field-group">
          <div className="input-label-row">
            <label htmlFor="loan-amount" className="input-label">
              Loan Amount
            </label>
            {amountHint ? (
              <span className="input-hint tabular-nums">{amountHint}</span>
            ) : null}
          </div>
          <div className="input-control-wrapper">
            <span className="input-affix input-affix-prefix" aria-hidden="true">
              ₹
            </span>
            <input
              id="loan-amount"
              name="loanAmount"
              type="number"
              inputMode="decimal"
              min="1"
              max="100000000"
              step="any"
              value={inputs.loanAmount}
              onChange={(e) => onInputChange('loanAmount', e.target.value)}
              placeholder="e.g. 1000000"
              aria-invalid={Boolean(fieldErrors.loanAmount)}
              aria-describedby={fieldErrors.loanAmount ? 'loan-amount-error' : undefined}
              className={`number-input has-prefix tabular-nums ${
                fieldErrors.loanAmount ? 'is-invalid' : ''
              }`}
            />
          </div>
          {fieldErrors.loanAmount ? (
            <p id="loan-amount-error" className="field-error" role="alert">
              <AlertCircle size={15} aria-hidden="true" />
              <span>{fieldErrors.loanAmount}</span>
            </p>
          ) : null}
        </div>

        <div className="input-field-group">
          <div className="input-label-row">
            <label htmlFor="interest-rate" className="input-label">
              Annual Interest Rate
            </label>
            <span className="input-hint">0% – 100% p.a.</span>
          </div>
          <div className="input-control-wrapper">
            <input
              id="interest-rate"
              name="interestRate"
              type="number"
              inputMode="decimal"
              min="0"
              max="100"
              step="0.01"
              value={inputs.interestRate}
              onChange={(e) => onInputChange('interestRate', e.target.value)}
              placeholder="e.g. 8.5"
              aria-invalid={Boolean(fieldErrors.interestRate)}
              aria-describedby={fieldErrors.interestRate ? 'interest-rate-error' : undefined}
              className={`number-input has-suffix tabular-nums ${
                fieldErrors.interestRate ? 'is-invalid' : ''
              }`}
            />
            <span className="input-affix input-affix-suffix" aria-hidden="true">
              %
            </span>
          </div>
          {fieldErrors.interestRate ? (
            <p id="interest-rate-error" className="field-error" role="alert">
              <AlertCircle size={15} aria-hidden="true" />
              <span>{fieldErrors.interestRate}</span>
            </p>
          ) : null}
        </div>

        <div className="input-field-group">
          <div className="input-label-row">
            <label htmlFor="loan-tenure" className="input-label">
              Loan Tenure
            </label>
            {monthsHint ? (
              <span className="input-hint tabular-nums">{monthsHint}</span>
            ) : null}
          </div>
          <div className="input-control-wrapper">
            <input
              id="loan-tenure"
              name="tenure"
              type="number"
              inputMode="decimal"
              min="0.01"
              max="50"
              step="0.1"
              value={inputs.tenure}
              onChange={(e) => onInputChange('tenure', e.target.value)}
              placeholder="e.g. 5"
              aria-invalid={Boolean(fieldErrors.tenure)}
              aria-describedby={fieldErrors.tenure ? 'loan-tenure-error' : undefined}
              className={`number-input has-suffix tabular-nums ${
                fieldErrors.tenure ? 'is-invalid' : ''
              }`}
            />
            <span className="input-affix input-affix-suffix" aria-hidden="true">
              Years
            </span>
          </div>
          {fieldErrors.tenure ? (
            <p id="loan-tenure-error" className="field-error" role="alert">
              <AlertCircle size={15} aria-hidden="true" />
              <span>{fieldErrors.tenure}</span>
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-submit"
          disabled={isLoading || hasErrors}
        >
          {isLoading ? (
            <>
              <Loader2 size={18} className="spin" aria-hidden="true" />
              <span>Calculating...</span>
            </>
          ) : (
            <>
              <Calculator size={18} aria-hidden="true" />
              <span>Calculate EMI</span>
            </>
          )}
        </button>
      </form>
    </section>
  );
}
