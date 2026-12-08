import { formatCurrency, formatPercentage } from '../utils/currencyFormatter.js';

export function ResultBreakdown({ loanAmount, totalInterest, totalPayment }) {
  const principalPercentage = totalPayment > 0 ? (loanAmount / totalPayment) * 100 : 100;
  const interestPercentage = totalPayment > 0 ? (totalInterest / totalPayment) * 100 : 0;

  const safePrincipal = Math.min(100, Math.max(0, principalPercentage));
  const safeInterest = Math.min(100, Math.max(0, interestPercentage));

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const principalStroke = (safePrincipal / 100) * circumference;

  return (
    <div className="breakdown-card">
      <h3 className="breakdown-title">Payment Breakdown</h3>

      <div className="breakdown-visual">
        <div className="donut-wrapper" aria-hidden="true">
          <svg width="112" height="112" viewBox="0 0 112 112">
            <circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke="var(--accent-interest)"
              strokeWidth="14"
            />
            <circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth="14"
              strokeDasharray={`${principalStroke} ${circumference}`}
              transform="rotate(-90 56 56)"
            />
          </svg>
          <div className="donut-center">
            <span className="donut-center-label">Principal</span>
            <span className="donut-center-value tabular-nums">
              {formatPercentage(safePrincipal, 1)}
            </span>
          </div>
        </div>

        <div className="breakdown-details">
          <div
            className="progress-track"
            role="img"
            aria-label={`Principal ${formatPercentage(safePrincipal)}, Interest ${formatPercentage(
              safeInterest,
            )}`}
          >
            <div className="progress-fill-principal" style={{ width: `${safePrincipal}%` }} />
            <div className="progress-fill-interest" style={{ width: `${safeInterest}%` }} />
          </div>

          <div className="legend-list">
            <div className="legend-item">
              <span className="legend-label-group">
                <span className="legend-dot legend-dot-principal" aria-hidden="true" />
                <span>Principal ({formatPercentage(safePrincipal)})</span>
              </span>
              <span className="legend-value tabular-nums">{formatCurrency(loanAmount)}</span>
            </div>

            <div className="legend-item">
              <span className="legend-label-group">
                <span className="legend-dot legend-dot-interest" aria-hidden="true" />
                <span>Interest ({formatPercentage(safeInterest)})</span>
              </span>
              <span className="legend-value tabular-nums">{formatCurrency(totalInterest)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
