import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { supabase, isSupabaseConfigured, checkSupabase } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');

// Initial seed data for Indian fintech business context
const initialInvoices = [
  {
    id: "inv-001",
    invoice_number: "INV-2026-001",
    client_name: "Zerodha Broking Technologies",
    client_email: "billing@zerodha.tech",
    client_phone: "+91 98450 12345",
    client_address: "153/154, 4th Cross, Dollars Colony, JP Nagar 4th Phase, Bengaluru, Karnataka 560078",
    client_gstin: "29AABCU9603R1Z7",
    issue_date: "2026-11-01",
    due_date: "2026-11-20",
    status: "Paid",
    subtotal: 125000.00,
    gst_rate: 18.00,
    gst_amount: 22500.00,
    discount: 0.00,
    total_amount: 147500.00,
    paid_amount: 147500.00,
    balance_due: 0.00,
    notes: "Monthly enterprise financial dashboard and UPI reconciliation pipeline architecture.",
    upi_id: "paytrack.business@okhdfcbank",
    created_at: "2026-11-01T10:00:00.000Z",
    updated_at: "2026-11-15T14:30:00.000Z",
    items: [
      {
        id: "item-001",
        invoice_id: "inv-001",
        description: "Enterprise Financial Dashboard Architecture",
        quantity: 1,
        unit_price: 75000.00,
        amount: 75000.00
      },
      {
        id: "item-002",
        invoice_id: "inv-001",
        description: "UPI Real-time Settlement Pipeline Integration",
        quantity: 1,
        unit_price: 50000.00,
        amount: 50000.00
      }
    ]
  },
  {
    id: "inv-002",
    invoice_number: "INV-2026-002",
    client_name: "Swiggy Tech Operations",
    client_email: "vendor.finance@swiggy.in",
    client_phone: "+91 97410 88992",
    client_address: "Embassy TechVillage, Outer Ring Road, Devarabisanahalli, Bengaluru 560103",
    client_gstin: "29AADCS8572Q1ZE",
    issue_date: "2026-11-10",
    due_date: "2026-11-30",
    status: "Partially Paid",
    subtotal: 80000.00,
    gst_rate: 18.00,
    gst_amount: 14400.00,
    discount: 2000.00,
    total_amount: 92400.00,
    paid_amount: 50000.00,
    balance_due: 42400.00,
    notes: "Payment due within 20 days. Advance received via UPI.",
    upi_id: "paytrack.business@okhdfcbank",
    created_at: "2026-11-10T09:15:00.000Z",
    updated_at: "2026-11-12T11:45:00.000Z",
    items: [
      {
        id: "item-003",
        invoice_id: "inv-002",
        description: "Merchant Billing & Payout Microservice API",
        quantity: 1,
        unit_price: 80000.00,
        amount: 80000.00
      }
    ]
  },
  {
    id: "inv-003",
    invoice_number: "INV-2026-003",
    client_name: "Cred Financial Technologies",
    client_email: "accounts@cred.club",
    client_phone: "+91 99002 44331",
    client_address: "Indiqube Gamma, Old Airport Road, Domlur, Bengaluru 560071",
    client_gstin: "29AAGCC4412K1ZT",
    issue_date: "2026-11-18",
    due_date: "2026-12-05",
    status: "Unpaid",
    subtotal: 45000.00,
    gst_rate: 18.00,
    gst_amount: 8100.00,
    discount: 0.00,
    total_amount: 53100.00,
    paid_amount: 0.00,
    balance_due: 53100.00,
    notes: "Security audit and penetration testing for UPI SDK.",
    upi_id: "paytrack.business@okhdfcbank",
    created_at: "2026-11-18T16:20:00.000Z",
    updated_at: "2026-11-18T16:20:00.000Z",
    items: [
      {
        id: "item-004",
        invoice_id: "inv-003",
        description: "Fintech Security Vulnerability Assessment",
        quantity: 1,
        unit_price: 30000.00,
        amount: 30000.00
      },
      {
        id: "item-005",
        invoice_id: "inv-003",
        description: "NPCI Compliance Verification Report",
        quantity: 1,
        unit_price: 15000.00,
        amount: 15000.00
      }
    ]
  },
  {
    id: "inv-004",
    invoice_number: "INV-2026-004",
    client_name: "Razorpay Labs India",
    client_email: "partner-pay@razorpay.com",
    client_phone: "+91 98860 55443",
    client_address: "SJR Cyber, Laskar Hosur Road, Adugodi, Bengaluru 560030",
    client_gstin: "29AABCR8091M1ZU",
    issue_date: "2026-10-15",
    due_date: "2026-11-05",
    status: "Paid",
    subtotal: 160000.00,
    gst_rate: 18.00,
    gst_amount: 28800.00,
    discount: 5000.00,
    total_amount: 183800.00,
    paid_amount: 183800.00,
    balance_due: 0.00,
    notes: "Full payment settled via HDFC Corporate UPI.",
    upi_id: "paytrack.business@okhdfcbank",
    created_at: "2026-10-15T11:00:00.000Z",
    updated_at: "2026-11-02T16:10:00.000Z",
    items: [
      {
        id: "item-006",
        invoice_id: "inv-004",
        description: "High-Throughput Payment Orchestration Engine",
        quantity: 2,
        unit_price: 80000.00,
        amount: 160000.00
      }
    ]
  },
  {
    id: "inv-005",
    invoice_number: "INV-2026-005",
    client_name: "Tata Digital Solutions",
    client_email: "invoicing@tatadigital.com",
    client_phone: "+91 98200 99112",
    client_address: "Bombay House, 24 Homi Mody Street, Fort, Mumbai 400001",
    client_gstin: "27AAACT2727Q1ZW",
    issue_date: "2026-11-20",
    due_date: "2026-12-10",
    status: "Unpaid",
    subtotal: 62000.00,
    gst_rate: 18.00,
    gst_amount: 11160.00,
    discount: 0.00,
    total_amount: 73160.00,
    paid_amount: 0.00,
    balance_due: 73160.00,
    notes: "Design system components for PayTrack payment flows.",
    upi_id: "paytrack.business@okhdfcbank",
    created_at: "2026-11-20T14:00:00.000Z",
    updated_at: "2026-11-20T14:00:00.000Z",
    items: [
      {
        id: "item-007",
        invoice_id: "inv-005",
        description: "Mobile UPI Payment Sheet Component Library",
        quantity: 1,
        unit_price: 38000.00,
        amount: 38000.00
      },
      {
        id: "item-008",
        invoice_id: "inv-005",
        description: "Automated GST Tax Invoicing Templates",
        quantity: 1,
        unit_price: 24000.00,
        amount: 24000.00
      }
    ]
  }
];

const initialTransactions = [
  {
    id: "txn-001",
    transaction_id: "TXN_20261115_92819",
    utr_number: "432019482910",
    invoice_id: "inv-001",
    invoice_number: "INV-2026-001",
    payer_upi_id: "zerodha.treasury@okaxis",
    payee_upi_id: "paytrack.business@okhdfcbank",
    amount: 147500.00,
    status: "SUCCESS",
    failure_reason: null,
    payment_method: "UPI",
    payment_app: "Google Pay",
    created_at: "2026-11-15T14:30:00.000Z"
  },
  {
    id: "txn-002",
    transaction_id: "TXN_20261112_74812",
    utr_number: "431718293847",
    invoice_id: "inv-002",
    invoice_number: "INV-2026-002",
    payer_upi_id: "swiggy.ops@hdfcbank",
    payee_upi_id: "paytrack.business@okhdfcbank",
    amount: 50000.00,
    status: "SUCCESS",
    failure_reason: null,
    payment_method: "UPI",
    payment_app: "PhonePe",
    created_at: "2026-11-12T11:45:00.000Z"
  },
  {
    id: "txn-003",
    transaction_id: "TXN_20261102_55219",
    utr_number: "430728194012",
    invoice_id: "inv-004",
    invoice_number: "INV-2026-004",
    payer_upi_id: "razorpay.settle@icici",
    payee_upi_id: "paytrack.business@okhdfcbank",
    amount: 183800.00,
    status: "SUCCESS",
    failure_reason: null,
    payment_method: "UPI",
    payment_app: "BHIM",
    created_at: "2026-11-02T16:10:00.000Z"
  },
  {
    id: "txn-004",
    transaction_id: "TXN_20261119_33190",
    utr_number: "432490182741",
    invoice_id: "inv-003",
    invoice_number: "INV-2026-003",
    payer_upi_id: "client.test@okhdfcbank",
    payee_upi_id: "paytrack.business@okhdfcbank",
    amount: 53100.00,
    status: "FAILED",
    failure_reason: "Bank server response timeout (NPCI error code: U19)",
    payment_method: "UPI",
    payment_app: "Paytm",
    created_at: "2026-11-19T18:05:00.000Z"
  }
];

// ---------------------------------------------------------------------------
// Persistence backends. Both expose the same async interface so the business
// logic in StorageManager is identical whichever database is active.
// ---------------------------------------------------------------------------

const INVOICE_COLUMNS = [
  'id', 'invoice_number', 'client_name', 'client_email', 'client_phone', 'client_address',
  'client_gstin', 'issue_date', 'due_date', 'status', 'subtotal', 'gst_rate', 'gst_amount',
  'discount', 'total_amount', 'paid_amount', 'balance_due', 'notes', 'upi_id', 'created_at', 'updated_at'
];
const ITEM_COLUMNS = ['id', 'invoice_id', 'description', 'quantity', 'unit_price', 'amount'];
const NUMERIC_INVOICE_FIELDS = ['subtotal', 'gst_rate', 'gst_amount', 'discount', 'total_amount', 'paid_amount', 'balance_due'];

const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));

const httpError = (message, status = 500) => Object.assign(new Error(message), { status });

// Translate PostgREST / Postgres errors into readable API errors.
const supabaseError = (error, action) => {
  if (error.code === '23505') {
    const field = /invoice_number/.test(error.message + error.details) ? 'invoice number' : 'value';
    return httpError(`That ${field} is already in use. Please choose another.`, 409);
  }
  return httpError(`Database error while ${action}: ${error.message}`, 502);
};

// Normalise numeric columns (Postgres NUMERIC can arrive as strings) and sort items.
const normaliseInvoice = (inv) => {
  if (!inv) return inv;
  const out = { ...inv };
  NUMERIC_INVOICE_FIELDS.forEach((f) => { if (out[f] !== undefined && out[f] !== null) out[f] = Number(out[f]); });
  if (Array.isArray(out.items)) {
    out.items = out.items
      .map((it) => ({ ...it, quantity: Number(it.quantity), unit_price: Number(it.unit_price), amount: Number(it.amount) }))
      .sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')));
  }
  if (Array.isArray(out.transactions)) out.transactions = out.transactions.map(normaliseTransaction)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  return out;
};
const normaliseTransaction = (t) => (t ? { ...t, amount: Number(t.amount) } : t);

class LocalBackend {
  name = 'local';

  constructor() {
    this.invoices = [];
    this.transactions = [];
    try {
      if (fs.existsSync(DATA_FILE)) {
        const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
        this.invoices = parsed.invoices || initialInvoices;
        this.transactions = parsed.transactions || initialTransactions;
      } else {
        this.invoices = initialInvoices;
        this.transactions = initialTransactions;
        this.persist();
      }
    } catch (e) {
      console.warn('Storage init warning, falling back to memory:', e.message);
      this.invoices = initialInvoices;
      this.transactions = initialTransactions;
    }
  }

  persist() {
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify({ invoices: this.invoices, transactions: this.transactions }, null, 2));
    } catch (e) {
      console.error('Failed to persist data:', e.message);
    }
  }

  async listInvoices() {
    return [...this.invoices];
  }

  async getInvoice(id) {
    const invoice = this.invoices.find((inv) => inv.id === id);
    if (!invoice) return null;
    return { ...invoice, transactions: this.transactions.filter((t) => t.invoice_id === id) };
  }

  async insertInvoice(invoice) {
    if (this.invoices.some((i) => i.invoice_number === invoice.invoice_number)) {
      throw httpError('That invoice number is already in use. Please choose another.', 409);
    }
    this.invoices.unshift(invoice);
    this.persist();
    return invoice;
  }

  async updateInvoice(id, invoice, { replaceItems } = {}) {
    const index = this.invoices.findIndex((inv) => inv.id === id);
    if (index === -1) return null;
    const { transactions, ...clean } = invoice;
    this.invoices[index] = replaceItems ? clean : { ...clean, items: this.invoices[index].items };
    this.persist();
    return this.invoices[index];
  }

  async deleteInvoice(id) {
    const index = this.invoices.findIndex((inv) => inv.id === id);
    if (index === -1) return false;
    this.invoices.splice(index, 1);
    this.persist();
    return true;
  }

  async listTransactions() {
    return [...this.transactions];
  }

  async insertTransaction(txn) {
    this.transactions.unshift(txn);
    this.persist();
    return txn;
  }
}

class SupabaseBackend {
  name = 'supabase';

  async listInvoices() {
    const { data, error } = await supabase
      .from('invoices')
      .select('*, items:invoice_items(*)')
      .order('created_at', { ascending: false });
    if (error) throw supabaseError(error, 'loading invoices');
    return data.map(normaliseInvoice);
  }

  async getInvoice(id) {
    const { data, error } = await supabase
      .from('invoices')
      .select('*, items:invoice_items(*), transactions(*)')
      .eq('id', id)
      .maybeSingle();
    if (error) {
      if (error.code === '22P02') return null; // malformed UUID -> treat as not found
      throw supabaseError(error, 'loading the invoice');
    }
    return normaliseInvoice(data);
  }

  async insertItems(invoiceId, items) {
    if (!items.length) return;
    const rows = items.map((it) => pick({ ...it, invoice_id: invoiceId }, ITEM_COLUMNS));
    const { error } = await supabase.from('invoice_items').insert(rows);
    if (error) throw supabaseError(error, 'saving line items');
  }

  async insertInvoice(invoice) {
    const { error } = await supabase.from('invoices').insert([pick(invoice, INVOICE_COLUMNS)]);
    if (error) throw supabaseError(error, 'creating the invoice');
    try {
      await this.insertItems(invoice.id, invoice.items || []);
    } catch (err) {
      // Don't leave a half-written invoice behind.
      await supabase.from('invoices').delete().eq('id', invoice.id);
      throw err;
    }
    return this.getInvoice(invoice.id);
  }

  async updateInvoice(id, invoice, { replaceItems } = {}) {
    const { id: _ignored, created_at, ...fields } = pick(invoice, INVOICE_COLUMNS);
    const { data, error } = await supabase.from('invoices').update(fields).eq('id', id).select('id');
    if (error) throw supabaseError(error, 'updating the invoice');
    if (!data.length) return null;
    if (replaceItems) {
      const { error: delError } = await supabase.from('invoice_items').delete().eq('invoice_id', id);
      if (delError) throw supabaseError(delError, 'updating line items');
      await this.insertItems(id, invoice.items || []);
    }
    return this.getInvoice(id);
  }

  async deleteInvoice(id) {
    const { data, error } = await supabase.from('invoices').delete().eq('id', id).select('id');
    if (error) {
      if (error.code === '22P02') return false;
      throw supabaseError(error, 'deleting the invoice');
    }
    return data.length > 0;
  }

  async listTransactions() {
    const { data, error } = await supabase.from('transactions').select('*').order('created_at', { ascending: false });
    if (error) throw supabaseError(error, 'loading transactions');
    return data.map(normaliseTransaction);
  }

  async insertTransaction(txn) {
    const { data, error } = await supabase.from('transactions').insert([txn]).select().single();
    if (error) throw supabaseError(error, 'recording the transaction');
    return normaliseTransaction(data);
  }
}

const buildItems = (items = []) =>
  items.map((item) => {
    const quantity = parseFloat(item.quantity) || 1;
    const unit_price = parseFloat(item.unit_price) || 0;
    return {
      id: uuidv4(),
      description: item.description,
      quantity,
      unit_price,
      amount: parseFloat((quantity * unit_price).toFixed(2)),
    };
  });

class StorageManager {
  constructor() {
    this.local = new LocalBackend();
    this.db = this.local;
    this.ready = this.selectBackend();
  }

  // Use Supabase when it's configured AND the schema exists; otherwise fall back to the local store.
  async selectBackend() {
    if (!isSupabaseConfigured()) return;
    try {
      const status = await checkSupabase();
      if (status.ok) {
        this.db = new SupabaseBackend();
        console.log('✅ Connected to Supabase PostgreSQL');
      } else {
        console.warn(`⚠️ Supabase not ready (${status.reason}). Using local storage for now.`);
      }
    } catch (err) {
      console.warn(`⚠️ Could not reach Supabase (${err.message}). Using local storage for now.`);
    }
  }

  get usingSupabase() {
    return this.db.name === 'supabase';
  }

  // Invoice calculations helper
  calculateTotals(items = [], gstRate = 18.0, discount = 0, paidAmount = 0) {
    const subtotal = items.reduce((sum, item) => {
      const q = parseFloat(item.quantity) || 0;
      const p = parseFloat(item.unit_price) || 0;
      return sum + (q * p);
    }, 0);

    const discountVal = parseFloat(discount) || 0;
    const taxableAmount = Math.max(0, subtotal - discountVal);
    const gstRateVal = parseFloat(gstRate) || 0;
    const gstAmount = parseFloat(((taxableAmount * gstRateVal) / 100).toFixed(2));
    const totalAmount = parseFloat((taxableAmount + gstAmount).toFixed(2));
    const paidVal = parseFloat(paidAmount) || 0;
    const balanceDue = Math.max(0, parseFloat((totalAmount - paidVal).toFixed(2)));

    let status = 'Unpaid';
    if (paidVal >= totalAmount && totalAmount > 0) {
      status = 'Paid';
    } else if (paidVal > 0 && paidVal < totalAmount) {
      status = 'Partially Paid';
    }

    return {
      subtotal: parseFloat(subtotal.toFixed(2)),
      gst_rate: gstRateVal,
      gst_amount: gstAmount,
      discount: discountVal,
      total_amount: totalAmount,
      paid_amount: paidVal,
      balance_due: balanceDue,
      status
    };
  }

  // Invoices API
  async getInvoices(filters = {}) {
    await this.ready;
    let result = await this.db.listInvoices();
    if (filters.status && filters.status !== 'all') {
      result = result.filter(inv => inv.status.toLowerCase() === filters.status.toLowerCase());
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(inv =>
        inv.client_name.toLowerCase().includes(q) ||
        inv.invoice_number.toLowerCase().includes(q) ||
        (inv.client_email && inv.client_email.toLowerCase().includes(q))
      );
    }
    return result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  async getInvoiceById(id) {
    await this.ready;
    return this.db.getInvoice(id);
  }

  async createInvoice(payload) {
    await this.ready;
    const items = buildItems(payload.items);

    const totals = this.calculateTotals(
      items,
      payload.gst_rate ?? 18,
      payload.discount ?? 0,
      payload.paid_amount ?? 0
    );

    let invoiceNumber = payload.invoice_number?.trim();
    if (!invoiceNumber) {
      // Next free sequential number for this year (count-based numbering collides after deletes).
      const prefix = `INV-${new Date().getFullYear()}-`;
      const max = (await this.db.listInvoices()).reduce((m, inv) => {
        if (!inv.invoice_number?.startsWith(prefix)) return m;
        const n = parseInt(inv.invoice_number.slice(prefix.length), 10);
        return Number.isFinite(n) && n > m ? n : m;
      }, 0);
      invoiceNumber = `${prefix}${String(max + 1).padStart(3, '0')}`;
    }
    const now = new Date().toISOString();

    const newInvoice = {
      id: uuidv4(),
      invoice_number: invoiceNumber,
      client_name: payload.client_name,
      client_email: payload.client_email,
      client_phone: payload.client_phone || '',
      client_address: payload.client_address || '',
      client_gstin: payload.client_gstin || '',
      issue_date: payload.issue_date || now.split('T')[0],
      due_date: payload.due_date || new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
      status: payload.status || totals.status,
      subtotal: totals.subtotal,
      gst_rate: totals.gst_rate,
      gst_amount: totals.gst_amount,
      discount: totals.discount,
      total_amount: totals.total_amount,
      paid_amount: totals.paid_amount,
      balance_due: totals.balance_due,
      notes: payload.notes || '',
      upi_id: payload.upi_id || 'paytrack.business@okhdfcbank',
      created_at: now,
      updated_at: now,
      items
    };

    return this.db.insertInvoice(newInvoice);
  }

  async updateInvoice(id, payload) {
    await this.ready;
    const existing = await this.db.getInvoice(id);
    if (!existing) return null;

    const items = payload.items ? buildItems(payload.items) : existing.items;

    const totals = this.calculateTotals(
      items,
      payload.gst_rate !== undefined ? payload.gst_rate : existing.gst_rate,
      payload.discount !== undefined ? payload.discount : existing.discount,
      payload.paid_amount !== undefined ? payload.paid_amount : existing.paid_amount
    );

    const updated = {
      ...existing,
      ...payload,
      id,
      items,
      subtotal: totals.subtotal,
      gst_rate: totals.gst_rate,
      gst_amount: totals.gst_amount,
      discount: totals.discount,
      total_amount: totals.total_amount,
      paid_amount: totals.paid_amount,
      balance_due: totals.balance_due,
      status: payload.status || totals.status,
      updated_at: new Date().toISOString()
    };

    return this.db.updateInvoice(id, updated, { replaceItems: Boolean(payload.items) });
  }

  async deleteInvoice(id) {
    await this.ready;
    return this.db.deleteInvoice(id);
  }

  // Transactions API
  async getTransactions(filters = {}) {
    await this.ready;
    let list = await this.db.listTransactions();
    if (filters.invoice_id) {
      list = list.filter(t => t.invoice_id === filters.invoice_id);
    }
    if (filters.status && filters.status !== 'all') {
      list = list.filter(t => t.status.toUpperCase() === filters.status.toUpperCase());
    }
    return list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  // UPI Simulator Payment Processing
  async simulateUpiPayment(params) {
    await this.ready;
    const {
      invoiceId,
      amount,
      payerUpiId,
      payeeUpiId = 'paytrack.business@okhdfcbank',
      paymentApp = 'Google Pay',
      simulateOutcome = 'SUCCESS', // 'SUCCESS' or 'FAILED'
      failureReason = null
    } = params;

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      throw httpError('Valid positive amount is required for UPI payment', 400);
    }

    if (!payerUpiId || !payerUpiId.includes('@')) {
      throw httpError('Valid payer UPI ID (e.g., username@bank) is required', 400);
    }

    const invoice = invoiceId ? await this.db.getInvoice(invoiceId) : null;
    if (!invoice && invoiceId) {
      throw httpError('Referenced invoice not found', 404);
    }
    if (invoice) {
      const balance = Number(invoice.balance_due);
      if (balance <= 0) {
        throw httpError(`Invoice ${invoice.invoice_number} is already fully paid`, 400);
      }
      if (numAmount - balance > 0.005) {
        throw httpError(`Amount exceeds the outstanding balance of ₹${balance.toFixed(2)}`, 400);
      }
    }

    // Generate unique UPI reference numbers
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const transactionId = `TXN_${dateStr}_${randomSuffix}`;
    // 12-digit standard NPCI UTR number
    const utrNumber = `4${Math.floor(10000000000 + Math.random() * 90000000000)}`;

    const isSuccess = simulateOutcome === 'SUCCESS';
    const resolvedFailureReason = isSuccess
      ? null
      : (failureReason || 'Declined by customer bank / PIN verification failed (NPCI error: ZM)');

    const transaction = {
      id: uuidv4(),
      transaction_id: transactionId,
      utr_number: utrNumber,
      invoice_id: invoice ? invoice.id : null,
      invoice_number: invoice ? invoice.invoice_number : (params.invoiceNumber || 'DIRECT-UPI'),
      payer_upi_id: payerUpiId,
      payee_upi_id: payeeUpiId,
      amount: numAmount,
      status: isSuccess ? 'SUCCESS' : 'FAILED',
      failure_reason: resolvedFailureReason,
      payment_method: 'UPI',
      payment_app: paymentApp,
      created_at: now.toISOString()
    };

    let updatedInvoice = null;

    // If payment is SUCCESS and linked to an invoice, update invoice balance and status
    if (isSuccess && invoice) {
      const newPaid = parseFloat((Number(invoice.paid_amount) + numAmount).toFixed(2));
      const newBalance = Math.max(0, parseFloat((Number(invoice.total_amount) - newPaid).toFixed(2)));

      let newStatus = invoice.status;
      if (newPaid >= invoice.total_amount) {
        newStatus = 'Paid';
      } else if (newPaid > 0) {
        newStatus = 'Partially Paid';
      }

      updatedInvoice = await this.db.updateInvoice(invoice.id, {
        ...invoice,
        paid_amount: newPaid,
        balance_due: newBalance,
        status: newStatus,
        updated_at: now.toISOString()
      });
    }

    const savedTransaction = await this.db.insertTransaction(transaction);

    return {
      transaction: savedTransaction,
      invoice: updatedInvoice
    };
  }

  // Dashboard Summary & Analytics
  async getDashboardSummary() {
    const invoices = await this.getInvoices();
    const transactions = await this.getTransactions();

    let totalRevenue = 0;
    let outstandingBalance = 0;
    let paidCount = 0;
    let unpaidCount = 0;
    let partialCount = 0;
    let overdueCount = 0;

    const today = new Date().toISOString().split('T')[0];

    invoices.forEach(inv => {
      totalRevenue += parseFloat(inv.paid_amount) || 0;
      outstandingBalance += parseFloat(inv.balance_due) || 0;

      if (inv.status === 'Paid') paidCount++;
      else if (inv.status === 'Partially Paid') partialCount++;
      else if (inv.status === 'Unpaid') {
        if (inv.due_date && inv.due_date < today) {
          overdueCount++;
        } else {
          unpaidCount++;
        }
      }
    });

    // Recent 6 transactions
    const recentTransactions = transactions.slice(0, 6);

    // Monthly revenue aggregation (last 6 months)
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyMap = {};

    // Initialize past 6 months
    const d = new Date();
    for (let i = 5; i >= 0; i--) {
      const pastDate = new Date(d.getFullYear(), d.getMonth() - i, 1);
      const key = `${monthNames[pastDate.getMonth()]} ${pastDate.getFullYear()}`;
      monthlyMap[key] = { month: key, invoiced: 0, collected: 0, count: 0 };
    }

    invoices.forEach(inv => {
      const invDate = new Date(inv.issue_date || inv.created_at);
      const key = `${monthNames[invDate.getMonth()]} ${invDate.getFullYear()}`;
      if (monthlyMap[key]) {
        monthlyMap[key].invoiced += parseFloat(inv.total_amount) || 0;
        monthlyMap[key].count += 1;
      }
    });

    transactions.forEach(t => {
      if (t.status === 'SUCCESS') {
        const tDate = new Date(t.created_at);
        const key = `${monthNames[tDate.getMonth()]} ${tDate.getFullYear()}`;
        if (monthlyMap[key]) {
          monthlyMap[key].collected += parseFloat(t.amount) || 0;
        }
      }
    });

    const monthlyTrends = Object.values(monthlyMap);

    return {
      metrics: {
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        outstandingBalance: parseFloat(outstandingBalance.toFixed(2)),
        totalInvoiced: parseFloat((totalRevenue + outstandingBalance).toFixed(2)),
        invoiceCounts: {
          total: invoices.length,
          paid: paidCount,
          unpaid: unpaidCount,
          partial: partialCount,
          overdue: overdueCount
        },
        collectionRate: invoices.length > 0
          ? Math.round((totalRevenue / (totalRevenue + outstandingBalance || 1)) * 100)
          : 0
      },
      recentTransactions,
      monthlyTrends,
      recentInvoices: invoices.slice(0, 5)
    };
  }
}

export const storage = new StorageManager();
