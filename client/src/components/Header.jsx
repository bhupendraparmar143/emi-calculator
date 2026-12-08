import { Calculator, Server } from 'lucide-react';

export function Header() {
  return (
    <header className="app-header">
      <div className="container header-inner">
        <div className="brand-group">
          <div className="brand-icon" aria-hidden="true">
            <Calculator size={22} />
          </div>
          <div>
            <h1 className="brand-title">Loan EMI Calculator</h1>
            <p className="brand-subtitle">Calculate your monthly loan payments with ease.</p>
          </div>
        </div>

        <div className="header-badge" title="Calculated via REST API">
          <Server size={15} aria-hidden="true" />
          <span>API-Powered Engine</span>
        </div>
      </div>
    </header>
  );
}
