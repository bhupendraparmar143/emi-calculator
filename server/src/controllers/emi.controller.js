import { calculateLoanEmi } from '../services/emi.service.js';

/**
 * Handles POST /api/emi/calculate requests.
 */
export async function calculateEmiController(req, res, next) {
  try {
    const result = calculateLoanEmi(req.body);

    return res.status(200).json({
      success: true,
      message: 'EMI calculated successfully',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}
