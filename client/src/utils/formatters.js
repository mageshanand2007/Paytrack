// Format amount in Indian Rupee format (e.g. ₹1,47,500.00)
export const formatCurrency = (amount, includeDecimals = true) => {
  const num = parseFloat(amount);
  if (isNaN(num)) return '₹0.00';
  
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: includeDecimals ? 2 : 0,
    maximumFractionDigits: includeDecimals ? 2 : 0,
  }).format(num);
};

// Compact Indian format (e.g. ₹1.47L or ₹25K)
export const formatCompactCurrency = (amount) => {
  const num = parseFloat(amount);
  if (isNaN(num)) return '₹0';
  if (num >= 10000000) {
    return `₹${(num / 10000000).toFixed(2)} Cr`;
  }
  if (num >= 100000) {
    return `₹${(num / 100000).toFixed(2)} L`;
  }
  if (num >= 1000) {
    return `₹${(num / 1000).toFixed(1)}k`;
  }
  return formatCurrency(num, false);
};

// Format standard date
export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(d);
  } catch (e) {
    return dateStr;
  }
};

// Format date with timestamp
export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(d);
  } catch (e) {
    return dateStr;
  }
};

// Generate standard NPCI UPI URI scheme for QR codes and deep links
export const generateUpiUri = ({ payeeVpa, payeeName, amount, transactionNote, transactionRef }) => {
  const vpa = encodeURIComponent(payeeVpa || 'paytrack.business@okhdfcbank');
  const name = encodeURIComponent(payeeName || 'PayTrack Merchant');
  const am = parseFloat(amount || 0).toFixed(2);
  const tn = encodeURIComponent(transactionNote || 'Invoice Settlement');
  const tr = encodeURIComponent(transactionRef || Date.now());

  return `upi://pay?pa=${vpa}&pn=${name}&am=${am}&cu=INR&tn=${tn}&tr=${tr}`;
};

// Status presentation: maps backend status values to badge tone + label
export const STATUS_CONFIG = {
  Paid: { label: 'Paid', tone: 'positive' },
  'Partially Paid': { label: 'Partially paid', tone: 'caution' },
  Unpaid: { label: 'Unpaid', tone: 'neutral' },
  Overdue: { label: 'Overdue', tone: 'negative' },
  SUCCESS: { label: 'Succeeded', tone: 'positive' },
  FAILED: { label: 'Failed', tone: 'negative' },
  PENDING: { label: 'Pending', tone: 'caution' },
};

// Initials for avatar chips (e.g. "Zerodha Broking" -> "ZB")
export const getInitials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || '—';
