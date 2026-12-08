import { z } from 'zod';
import { EMI_LIMITS } from '../services/emi.service.js';

/**
 * Strict Zod schema for EMI calculation requests.
 * Rejects non-numeric strings, null, NaN, Infinity, and out-of-range values.
 */
export const calculateEmiSchema = z.object({
  loanAmount: z
    .number({
      required_error: 'Loan amount is required',
      invalid_type_error: 'Loan amount must be a valid number',
    })
    .finite('Loan amount must be a finite number')
    .gt(0, 'Loan amount must be greater than zero')
    .max(
      EMI_LIMITS.MAX_LOAN_AMOUNT,
      `Loan amount cannot exceed ${EMI_LIMITS.MAX_LOAN_AMOUNT.toLocaleString('en-IN')}`,
    ),

  interestRate: z
    .number({
      required_error: 'Interest rate is required',
      invalid_type_error: 'Interest rate must be a valid number',
    })
    .finite('Interest rate must be a finite number')
    .min(
      EMI_LIMITS.MIN_INTEREST_RATE,
      `Interest rate must be at least ${EMI_LIMITS.MIN_INTEREST_RATE}%`,
    )
    .max(
      EMI_LIMITS.MAX_INTEREST_RATE,
      `Interest rate cannot exceed ${EMI_LIMITS.MAX_INTEREST_RATE}%`,
    ),

  tenure: z
    .number({
      required_error: 'Loan tenure is required',
      invalid_type_error: 'Loan tenure must be a valid number',
    })
    .finite('Loan tenure must be a finite number')
    .gt(EMI_LIMITS.MIN_TENURE_YEARS, 'Loan tenure must be greater than zero')
    .max(
      EMI_LIMITS.MAX_TENURE_YEARS,
      `Loan tenure cannot exceed ${EMI_LIMITS.MAX_TENURE_YEARS} years`,
    ),
});
