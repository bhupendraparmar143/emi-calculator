import { AlertTriangle, Loader2, TrendingUp } from 'lucide-react';
import { formatCurrency, formatNumber } from '../utils/currencyFormatter.js';
import { ResultBreakdown } from './ResultBreakdown.jsx';

export function EMIResult({ results, isLoading, apiError }) {
  return (
    <section
      className="card"
      aria-labelledby="emi-results-heading"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="card-header">
        <div className="card-title-group">
          <TrendingUp size={20} className="card-title-icon" aria-hidden="true" />
          <div>
            <h2 id="emi-results-heading" className="card-title">
              EMI Summary
            </h2>
            <p className="card-subtitle">Calculated by the backend reducing-balance engine.</p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="status-box loading-box" role="status">
          <Loader2 size={24} className="spin" aria-hidden="true" />
          <div>
            <p className="status-title">Calculating EMI...</p>
            <p className="status-text">Fetching accurate figures from the calculation API.</p>
          </div>
        </div>
      ) : apiError ? (
        <div className="status-box error-box" role="alert">
          <AlertTriangle size={22} aria-hidden="true" />
          <div>
            <p className="status-title">Calculation failed</p>
            <p className="status-text">{apiError}</p>
          </div>
        </div>
      ) : !results ? (
        <div className="status-box neutral-box" role="status">
          <div>
            <p className="status-title">Ready to calculate</p>
            <p className="status-text">
              Enter valid loan parameters and click <strong>Calculate EMI</strong> to view your
              repayment summary.
            </p>
          </div>
        </div>
      ) : (
        <div className="results-panel">
          <div className="emi-hero">
            <div className="emi-hero-label">Monthly EMI</div>
            <div className="emi-hero-value-row">
              <span className="emi-hero-value tabular-nums">
                {formatCurrency(results.monthlyEmi)}
              </span>
              <span className="emi-hero-suffix">/ month</span>
            </div>
            <div className="emi-hero-meta tabular-nums">
              {formatNumber(results.totalMonths)}{' '}
              {results.totalMonths === 1 ? 'monthly instalment' : 'monthly instalments'} at{' '}
              {results.interestRate}% p.a.
            </div>
          </div>

          <div className="metrics-grid">
            <div className="metric-card accent-principal">
              <span className="metric-label">Principal Amount</span>
              <span className="metric-value tabular-nums">
                {formatCurrency(results.loanAmount)}
              </span>
            </div>

            <div className="metric-card accent-interest">
              <span className="metric-label">Total Interest</span>
              <span className="metric-value tabular-nums">
                {formatCurrency(results.totalInterest)}
              </span>
            </div>

            <div className="metric-card accent-total">
              <span className="metric-label">Total Payment</span>
              <span className="metric-value tabular-nums">
                {formatCurrency(results.totalPayment)}
              </span>
            </div>
          </div>

          <ResultBreakdown
            loanAmount={results.loanAmount}
            totalInterest={results.totalInterest}
            totalPayment={results.totalPayment}
          />
        </div>
      )}
    </section>
  );
}
