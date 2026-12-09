// Shared options for the sandbox UPI payment flow (used by the Payments page and the payment modal).

export const DEFAULT_PAYEE_VPA = 'paytrack.business@okhdfcbank';

export const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm', 'BHIM', 'CRED'];

export const SAMPLE_PAYER_VPAS = [
  'demo.customer@okhdfcbank',
  'priya.sharma@okaxis',
  'rahul.tech@icici',
  'finance.corp@paytm',
];

export const FAILURE_REASONS = [
  { value: 'Declined by customer bank (Insufficient balance - NPCI: ZM)', label: 'Insufficient balance (ZM)' },
  { value: 'Bank server timeout while authorizing payment (NPCI: U19)', label: 'Bank server timeout (U19)' },
  { value: 'Incorrect UPI MPIN entered 3 times (NPCI: Z6)', label: 'Incorrect MPIN (Z6)' },
  { value: 'Daily UPI transaction limit exceeded for this account', label: 'Daily limit exceeded' },
];

export const simulateUpiPayment = async (payload) => {
  const res = await fetch('/api/payments/simulate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Payment simulation failed');
  return data.data;
};
