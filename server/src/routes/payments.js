import express from 'express';
import { getTransactions, simulatePayment } from '../controllers/paymentsController.js';
import { validateUpiPayment } from '../middleware/validation.js';

const router = express.Router();

router.get('/transactions', getTransactions);
router.post('/simulate', validateUpiPayment, simulatePayment);

export default router;
