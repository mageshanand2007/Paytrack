import express from 'express';
import {
  getInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  deleteInvoice
} from '../controllers/invoicesController.js';
import { validateInvoice } from '../middleware/validation.js';

const router = express.Router();

router.get('/', getInvoices);
router.get('/:id', getInvoiceById);
router.post('/', validateInvoice, createInvoice);
router.put('/:id', validateInvoice, updateInvoice);
router.delete('/:id', deleteInvoice);

export default router;
