export const EMI_LIMITS = {
  MIN_LOAN_AMOUNT: 1,
  MAX_LOAN_AMOUNT: Number(process.env.MAX_LOAN_AMOUNT) || 100000000, // ₹10 Crore default configurable limit
  MIN_INTEREST_RATE: 0,
  MAX_INTEREST_RATE: 100,
  MIN_TENURE_YEARS: 0,
  MAX_TENURE_YEARS: 50,
};

/**
 * Rounds a monetary amount to two decimal places using half-up precision.
 */
export function roundToTwoDecimals(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Validates numeric inputs inside the domain service so it remains safe
 * even if called directly outside Express middleware.
 */
function assertValidInputs(loanAmount, interestRate, tenure) {
  if (
    typeof loanAmount !== 'number' ||
    !Number.isFinite(loanAmount) ||
    loanAmount <= 0 ||
    loanAmount > EMI_LIMITS.MAX_LOAN_AMOUNT
  ) {
    throw new Error('Invalid loanAmount provided to EMI calculation service');
  }

  if (
    typeof interestRate !== 'number' ||
    !Number.isFinite(interestRate) ||
    interestRate < EMI_LIMITS.MIN_INTEREST_RATE ||
    interestRate > EMI_LIMITS.MAX_INTEREST_RATE
  ) {
    throw new Error('Invalid interestRate provided to EMI calculation service');
  }

  if (
    typeof tenure !== 'number' ||
    !Number.isFinite(tenure) ||
    tenure <= EMI_LIMITS.MIN_TENURE_YEARS ||
    tenure > EMI_LIMITS.MAX_TENURE_YEARS
  ) {
    throw new Error('Invalid tenure provided to EMI calculation service');
  }
}

/**
 * Calculates monthly EMI, total interest payable, and total payment using the
 * standard reducing-balance EMI formula with full internal precision.
 */
export function calculateLoanEmi({ loanAmount, interestRate, tenure }) {
  assertValidInputs(loanAmount, interestRate, tenure);

  const totalMonths = Number((tenure * 12).toFixed(6));
  const monthlyRate = interestRate / (12 * 100);

  let rawMonthlyEmi;
  let totalPayment;
  let totalInterest;

  if (interestRate === 0) {
    rawMonthlyEmi = loanAmount / totalMonths;
    totalPayment = roundToTwoDecimals(loanAmount);
    totalInterest = 0;
  } else {
    const compoundFactor = Math.pow(1 + monthlyRate, totalMonths);
    if (!Number.isFinite(compoundFactor) || compoundFactor <= 1) {
      throw new Error('Unable to compute EMI for the provided parameters');
    }

    rawMonthlyEmi = (loanAmount * monthlyRate * compoundFactor) / (compoundFactor - 1);
    totalPayment = roundToTwoDecimals(rawMonthlyEmi * totalMonths);
    totalInterest = roundToTwoDecimals(Math.max(0, totalPayment - loanAmount));
  }

  if (!Number.isFinite(rawMonthlyEmi) || !Number.isFinite(totalPayment) || !Number.isFinite(totalInterest)) {
    throw new Error('Calculation resulted in a non-finite value');
  }

  return {
    loanAmount: roundToTwoDecimals(loanAmount),
    interestRate,
    tenure,
    totalMonths,
    monthlyEmi: roundToTwoDecimals(rawMonthlyEmi),
    totalInterest,
    totalPayment,
  };
}
