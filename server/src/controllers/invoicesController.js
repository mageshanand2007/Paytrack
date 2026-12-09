import { storage } from '../db/storage.js';

export const getInvoices = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const invoices = await storage.getInvoices({ status, search });
    res.json({
      success: true,
      data: invoices,
      count: invoices.length
    });
  } catch (error) {
    next(error);
  }
};

export const getInvoiceById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const invoice = await storage.getInvoiceById(id);
    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: `Invoice with ID "${id}" was not found.`
      });
    }
    res.json({
      success: true,
      data: invoice
    });
  } catch (error) {
    next(error);
  }
};

export const createInvoice = async (req, res, next) => {
  try {
    const newInvoice = await storage.createInvoice(req.body);
    res.status(201).json({
      success: true,
      message: 'Invoice created successfully',
      data: newInvoice
    });
  } catch (error) {
    next(error);
  }
};

export const updateInvoice = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updated = await storage.updateInvoice(id, req.body);
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: `Invoice with ID "${id}" was not found.`
      });
    }
    res.json({
      success: true,
      message: 'Invoice updated successfully',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

export const deleteInvoice = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await storage.deleteInvoice(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: `Invoice with ID "${id}" was not found.`
      });
    }
    res.json({
      success: true,
      message: 'Invoice deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
