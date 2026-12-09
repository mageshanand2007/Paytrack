import { storage } from '../db/storage.js';

export const getDashboardData = async (req, res, next) => {
  try {
    const summary = await storage.getDashboardSummary();
    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    next(error);
  }
};
