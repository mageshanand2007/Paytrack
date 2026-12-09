// Copies the local PayTrack data (server/src/db/data.json) into Supabase.
// Usage (from the server folder):  npm run db:migrate
// Safe to re-run: rows are upserted by id, so nothing is duplicated.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { supabase, checkSupabase } from '../src/config/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '../src/db/data.json');
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const INVOICE_COLUMNS = [
  'id', 'invoice_number', 'client_name', 'client_email', 'client_phone', 'client_address',
  'client_gstin', 'issue_date', 'due_date', 'status', 'subtotal', 'gst_rate', 'gst_amount',
  'discount', 'total_amount', 'paid_amount', 'balance_due', 'notes', 'upi_id', 'created_at', 'updated_at',
];
const TXN_COLUMNS = [
  'id', 'transaction_id', 'utr_number', 'invoice_id', 'invoice_number', 'payer_upi_id', 'payee_upi_id',
  'amount', 'status', 'failure_reason', 'payment_method', 'payment_app', 'created_at',
];
const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));

const fail = (msg) => {
  console.error(`✖ ${msg}`);
  process.exit(1);
};

const main = async () => {
  if (!supabase) fail('SUPABASE_URL / SUPABASE_KEY are not set in server/.env');
  const status = await checkSupabase();
  if (!status.ok) fail(`Supabase is not ready: ${status.reason}`);
  if (!fs.existsSync(DATA_FILE)) fail(`No local data found at ${DATA_FILE}`);

  const { invoices = [], transactions = [] } = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));

  // Older local records may use non-UUID ids; remap them consistently.
  const idMap = new Map();
  const toUuid = (id) => {
    if (id && UUID_RE.test(id)) return id;
    if (!idMap.has(id)) idMap.set(id, uuidv4());
    return idMap.get(id);
  };

  const invoiceRows = invoices.map((inv) => pick({ ...inv, id: toUuid(inv.id) }, INVOICE_COLUMNS));
  const { error: invError } = await supabase.from('invoices').upsert(invoiceRows, { onConflict: 'id' });
  if (invError) fail(`Invoices: ${invError.message}`);
  console.log(`✔ ${invoiceRows.length} invoices`);

  const invoiceIds = invoiceRows.map((r) => r.id);
  if (invoiceIds.length) {
    const { error } = await supabase.from('invoice_items').delete().in('invoice_id', invoiceIds);
    if (error) fail(`Clearing line items: ${error.message}`);
  }
  const itemRows = invoices.flatMap((inv) =>
    (inv.items || []).map((it) => ({
      id: UUID_RE.test(it.id || '') ? it.id : uuidv4(),
      invoice_id: toUuid(inv.id),
      description: it.description,
      quantity: Number(it.quantity) || 1,
      unit_price: Number(it.unit_price) || 0,
      amount: Number(it.amount ?? (Number(it.quantity) || 1) * (Number(it.unit_price) || 0)),
    }))
  );
  if (itemRows.length) {
    const { error } = await supabase.from('invoice_items').insert(itemRows);
    if (error) fail(`Line items: ${error.message}`);
  }
  console.log(`✔ ${itemRows.length} line items`);

  const txnRows = transactions.map((t) =>
    pick({ ...t, id: toUuid(t.id), invoice_id: t.invoice_id && invoiceIds.includes(toUuid(t.invoice_id)) ? toUuid(t.invoice_id) : null }, TXN_COLUMNS)
  );
  if (txnRows.length) {
    const { error } = await supabase.from('transactions').upsert(txnRows, { onConflict: 'id' });
    if (error) fail(`Transactions: ${error.message}`);
  }
  console.log(`✔ ${txnRows.length} transactions`);
  console.log('Done. Restart the PayTrack server to use Supabase.');
};

main().catch((err) => fail(err.message));
