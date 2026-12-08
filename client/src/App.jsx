import { Header } from './components/Header.jsx';
import { LoanForm } from './components/LoanForm.jsx';
import { EMIResult } from './components/EMIResult.jsx';
import { useEmiCalculator } from './hooks/useEmiCalculator.js';

export default function App() {
  const {
    inputs,
    fieldErrors,
    results,
    isLoading,
    apiError,
    handleInputChange,
    submitCalculation,
    resetCalculator,
  } = useEmiCalculator();

  return (
    <div className="app-shell">
      <Header />

      <main className="app-main">
        <div className="container">
          <div className="calculator-grid">
            <LoanForm
              inputs={inputs}
              fieldErrors={fieldErrors}
              isLoading={isLoading}
              onInputChange={handleInputChange}
              onSubmit={submitCalculation}
              onReset={resetCalculator}
            />

            <EMIResult results={results} isLoading={isLoading} apiError={apiError} />
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <div className="container">
          Credit Samadhaan &mdash; Loan EMI Calculator (Backend Reducing-Balance Engine)
        </div>
      </footer>
    </div>
  );
}
