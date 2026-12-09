const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  try {
    const res = await fetch(url, { ...options, headers });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || data.error?.message || `Request failed with status ${res.status}`);
    }
    return data;
  } catch (error) {
    console.error(`API Error on ${endpoint}:`, error);
    throw error;
  }
}

export const api = {
  // Dashboard
  getDashboard: () => request('/dashboard'),

  // Invoices
  getInvoices: (params = {}) => {
    const query = new URLSearchParams();
    if (params.status && params.status !== 'all') query.append('status', params.status);
    if (params.search) query.append('search', params.search);
    const queryString = query.toString();
    return request(`/invoices${queryString ? `?${queryString}` : ''}`);
  },

  getInvoiceById: (id) => request(`/invoices/${id}`),

  createInvoice: (invoiceData) => request('/invoices', {
    method: 'POST',
    body: JSON.stringify(invoiceData)
  }),

  updateInvoice: (id, invoiceData) => request(`/invoices/${id}`, {
    method: 'PUT',
    body: JSON.stringify(invoiceData)
  }),

  deleteInvoice: (id) => request(`/invoices/${id}`, {
    method: 'DELETE'
  }),

  // Payments / UPI Transactions
  getTransactions: (params = {}) => {
    const query = new URLSearchParams();
    if (params.invoice_id) query.append('invoice_id', params.invoice_id);
    if (params.status && params.status !== 'all') query.append('status', params.status);
    const queryString = query.toString();
    return request(`/payments/transactions${queryString ? `?${queryString}` : ''}`);
  },

  simulatePayment: (paymentData) => request('/payments/simulate', {
    method: 'POST',
    body: JSON.stringify(paymentData)
  })
};
