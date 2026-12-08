import { useState, useCallback, useEffect, useRef } from 'react';
import { calculateEmi } from '../services/emiApi.js';

export const DEFAULT_INPUTS = {
  loanAmount: '1000000',
  interestRate: '8.5',
  tenure: '5',
};

export const INPUT_LIMITS = {
  MAX_LOAN_AMOUNT: 100000000,
  MIN_INTEREST_RATE: 0,
  MAX_INTEREST_RATE: 100,
  MAX_TENURE_YEARS: 50,
};

function parseField(rawValue) {
  const trimmed = String(rawValue ?? '').trim();
  if (trimmed === '') {
    return { empty: true, value: Number.NaN };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num)) {
    return { empty: false, value: Number.NaN };
  }
  return { empty: false, value: num };
}

export function validateClientInputs(inputs) {
  const errors = {
    loanAmount: '',
    interestRate: '',
    tenure: '',
  };

  const amount = parseField(inputs.loanAmount);
  if (amount.empty) {
    errors.loanAmount = 'Loan amount is required';
  } else if (Number.isNaN(amount.value)) {
    errors.loanAmount = 'Enter a valid numeric loan amount';
  } else if (amount.value <= 0) {
    errors.loanAmount = 'Loan amount must be greater than zero';
  } else if (amount.value < 1) {
    errors.loanAmount = 'Minimum loan amount is ₹1';
  } else if (amount.value > INPUT_LIMITS.MAX_LOAN_AMOUNT) {
    errors.loanAmount = 'Loan amount cannot exceed ₹10,00,00,000';
  }

  const rate = parseField(inputs.interestRate);
  if (rate.empty) {
    errors.interestRate = 'Interest rate is required';
  } else if (Number.isNaN(rate.value)) {
    errors.interestRate = 'Enter a valid numeric interest rate';
  } else if (rate.value < INPUT_LIMITS.MIN_INTEREST_RATE) {
    errors.interestRate = 'Interest rate cannot be negative';
  } else if (rate.value > INPUT_LIMITS.MAX_INTEREST_RATE) {
    errors.interestRate = 'Interest rate cannot exceed 100%';
  }

  const tenure = parseField(inputs.tenure);
  if (tenure.empty) {
    errors.tenure = 'Loan tenure is required';
  } else if (Number.isNaN(tenure.value)) {
    errors.tenure = 'Enter a valid numeric loan tenure';
  } else if (tenure.value <= 0) {
    errors.tenure = 'Loan tenure must be greater than zero';
  } else if (tenure.value > INPUT_LIMITS.MAX_TENURE_YEARS) {
    errors.tenure = 'Loan tenure cannot exceed 50 years';
  }

  const isValid = !errors.loanAmount && !errors.interestRate && !errors.tenure;

  return {
    isValid,
    errors,
    parsed: {
      loanAmount: amount.value,
      interestRate: rate.value,
      tenure: tenure.value,
    },
  };
}

/**
 * Custom hook managing form inputs, client-side validation, loading state,
 * duplicate-request prevention, and backend EMI API communication.
 */
export function useEmiCalculator() {
  const [inputs, setInputs] = useState(DEFAULT_INPUTS);
  const [fieldErrors, setFieldErrors] = useState({
    loanAmount: '',
    interestRate: '',
    tenure: '',
  });
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const inFlightRef = useRef(false);

  const executeCalculation = useCallback(async (targetInputs, signal) => {
    if (inFlightRef.current) {
      return false;
    }

    const validation = validateClientInputs(targetInputs);
    setFieldErrors(validation.errors);

    if (!validation.isValid) {
      setApiError('');
      return false;
    }

    inFlightRef.current = true;
    setIsLoading(true);
    setApiError('');

    try {
      const response = await calculateEmi(validation.parsed, signal);
      setResults(response.data);
      return true;
    } catch (error) {
      if (error.cancelled) {
        return false;
      }

      setResults(null);
      if (error.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
        setFieldErrors((prev) => ({
          ...prev,
          ...error.fieldErrors,
        }));
      }
      setApiError(error.message || 'Failed to calculate EMI. Please try again.');
      return false;
    } finally {
      inFlightRef.current = false;
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  // Calculate initial default loan EMI from backend on mount
  useEffect(() => {
    const controller = new AbortController();
    executeCalculation(DEFAULT_INPUTS, controller.signal);
    return () => {
      controller.abort();
      inFlightRef.current = false;
    };
  }, [executeCalculation]);

  const handleInputChange = useCallback((field, value) => {
    setInputs((prev) => {
      const nextInputs = { ...prev, [field]: value };
      const validation = validateClientInputs(nextInputs);
      setFieldErrors((prevErrors) => ({
        ...prevErrors,
        [field]: validation.errors[field],
      }));
      return nextInputs;
    });
    setApiError('');
  }, []);

  const submitCalculation = useCallback(async () => {
    return executeCalculation(inputs);
  }, [executeCalculation, inputs]);

  const resetCalculator = useCallback(() => {
    setInputs(DEFAULT_INPUTS);
    setFieldErrors({ loanAmount: '', interestRate: '', tenure: '' });
    setApiError('');
    executeCalculation(DEFAULT_INPUTS);
  }, [executeCalculation]);

  return {
    inputs,
    fieldErrors,
    results,
    isLoading,
    apiError,
    handleInputChange,
    submitCalculation,
    resetCalculator,
  };
}
