export const validateInvoice = (req, res, next) => {
  const { client_name, client_email, items } = req.body;

  if (!client_name || typeof client_name !== 'string' || client_name.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Client name is required and must be a valid string.'
    });
  }

  if (!client_email || !client_email.includes('@')) {
    return res.status(400).json({
      success: false,
      message: 'A valid client email address is required.'
    });
  }

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Invoice must have at least one line item.'
    });
  }

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item.description || item.description.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: `Line item #${i + 1} is missing a description.`
      });
    }
    const q = parseFloat(item.quantity);
    const p = parseFloat(item.unit_price);
    if (isNaN(q) || q <= 0) {
      return res.status(400).json({
        success: false,
        message: `Line item #${i + 1} must have a quantity greater than zero.`
      });
    }
    if (isNaN(p) || p < 0) {
      return res.status(400).json({
        success: false,
        message: `Line item #${i + 1} unit price cannot be negative.`
      });
    }
  }

  next();
};

export const validateUpiPayment = (req, res, next) => {
  const { amount, payerUpiId } = req.body;

  const num = parseFloat(amount);
  if (isNaN(num) || num <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Payment amount must be a positive number.'
    });
  }

  if (!payerUpiId || typeof payerUpiId !== 'string' || !payerUpiId.includes('@')) {
    return res.status(400).json({
      success: false,
      message: 'Valid Payer UPI ID is required (e.g., user@okhdfcbank).'
    });
  }

  next();
};
