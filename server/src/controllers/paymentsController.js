import { storage } from '../db/storage.js';

export const getTransactions = async (req, res, next) => {
  try {
    const { invoice_id, status } = req.query;
    const transactions = await storage.getTransactions({ invoice_id, status });
    res.json({
      success: true,
      data: transactions,
      count: transactions.length
    });
  } catch (error) {
    next(error);
  }
};

export const simulatePayment = async (req, res, next) => {
  try {
    const {
      invoiceId,
      amount,
      payerUpiId,
      payeeUpiId,
      paymentApp,
      simulateOutcome,
      failureReason
    } = req.body;

    const result = await storage.simulateUpiPayment({
      invoiceId,
      amount,
      payerUpiId,
      payeeUpiId,
      paymentApp,
      simulateOutcome,
      failureReason
    });

    res.status(200).json({
      success: true,
      message: result.transaction.status === 'SUCCESS'
        ? 'Payment processed and invoice updated successfully'
        : 'Payment simulation recorded as failed',
      data: result
    });
  } catch (error) {
    next(error);
  }
};
