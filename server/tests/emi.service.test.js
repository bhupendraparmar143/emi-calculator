import { describe, expect, it } from 'vitest';
import { calculateLoanEmi } from '../src/services/emi.service.js';

describe('EMI Calculation Service', () => {
  it('calculates standard reducing-balance EMI for ₹10,00,000 at 8.5% for 5 years', () => {
    const result = calculateLoanEmi({
      loanAmount: 1000000,
      interestRate: 8.5,
      tenure: 5,
    });

    expect(result.loanAmount).toBe(1000000);
    expect(result.interestRate).toBe(8.5);
    expect(result.tenure).toBe(5);
    expect(result.totalMonths).toBe(60);
    expect(result.monthlyEmi).toBeCloseTo(20516.53, 2);
    expect(result.totalPayment).toBeCloseTo(1230991.88, 2);
    expect(result.totalInterest).toBeCloseTo(230991.88, 2);
  });

  it('calculates zero-interest loan for ₹1,20,000 at 0% for 1 year without division by zero', () => {
    const result = calculateLoanEmi({
      loanAmount: 120000,
      interestRate: 0,
      tenure: 1,
    });

    expect(result).toEqual({
      loanAmount: 120000,
      interestRate: 0,
      tenure: 1,
      totalMonths: 12,
      monthlyEmi: 10000,
      totalInterest: 0,
      totalPayment: 120000,
    });
  });

  it('calculates EMI for ₹5,00,000 at 10% for 3 years accurately against formula', () => {
    const P = 500000;
    const annualRate = 10;
    const tenure = 3;
    const r = annualRate / (12 * 100);
    const n = tenure * 12;
    const factor = Math.pow(1 + r, n);
    const expectedRawEmi = (P * r * factor) / (factor - 1);
    const expectedTotalPayment = Math.round((expectedRawEmi * n + Number.EPSILON) * 100) / 100;
    const expectedTotalInterest =
      Math.round((expectedTotalPayment - P + Number.EPSILON) * 100) / 100;

    const result = calculateLoanEmi({
      loanAmount: P,
      interestRate: annualRate,
      tenure,
    });

    expect(result.totalMonths).toBe(36);
    expect(result.monthlyEmi).toBeCloseTo(16133.59, 2);
    expect(result.totalPayment).toBe(expectedTotalPayment);
    expect(result.totalInterest).toBe(expectedTotalInterest);
  });

  it('supports decimal interest rates and decimal tenures', () => {
    const P = 1000000;
    const annualRate = 9.25;
    const tenure = 2.5;
    const r = annualRate / (12 * 100);
    const n = tenure * 12;
    const factor = Math.pow(1 + r, n);
    const expectedEmi = Math.round(((P * r * factor) / (factor - 1) + Number.EPSILON) * 100) / 100;

    const result = calculateLoanEmi({
      loanAmount: P,
      interestRate: annualRate,
      tenure,
    });

    expect(result.totalMonths).toBe(30);
    expect(result.monthlyEmi).toBe(expectedEmi);
    expect(result.monthlyEmi).toBeCloseTo(37463.65, 2);
    expect(result.totalPayment).toBeCloseTo(result.loanAmount + result.totalInterest, 2);
  });

  it('throws errors for invalid, NaN, or Infinity inputs when called directly', () => {
    expect(() =>
      calculateLoanEmi({ loanAmount: 0, interestRate: 8.5, tenure: 5 }),
    ).toThrow();
    expect(() =>
      calculateLoanEmi({ loanAmount: -50000, interestRate: 8.5, tenure: 5 }),
    ).toThrow();
    expect(() =>
      calculateLoanEmi({ loanAmount: 1000000, interestRate: -1, tenure: 5 }),
    ).toThrow();
    expect(() =>
      calculateLoanEmi({ loanAmount: 1000000, interestRate: 101, tenure: 5 }),
    ).toThrow();
    expect(() =>
      calculateLoanEmi({ loanAmount: 1000000, interestRate: 8.5, tenure: 0 }),
    ).toThrow();
    expect(() =>
      calculateLoanEmi({ loanAmount: 1000000, interestRate: 8.5, tenure: 51 }),
    ).toThrow();
    expect(() =>
      calculateLoanEmi({ loanAmount: Number.NaN, interestRate: 8.5, tenure: 5 }),
    ).toThrow();
    expect(() =>
      calculateLoanEmi({ loanAmount: Number.POSITIVE_INFINITY, interestRate: 8.5, tenure: 5 }),
    ).toThrow();
  });
});
