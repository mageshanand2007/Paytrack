import React, { useState, useEffect } from 'react';
import { Plus, X } from 'lucide-react';
import { Button, Field, Input, Modal, Select, Textarea, SectionLabel, cx } from './ui';
import { formatCurrency } from '../utils/formatters';

const DEFAULT_UPI = 'paytrack.business@okhdfcbank';
const today = () => new Date().toISOString().split('T')[0];
const inDays = (n) => new Date(Date.now() + n * 86400000).toISOString().split('T')[0];
const emptyItem = () => ({ description: '', quantity: 1, unit_price: '' });

const GST_SLABS = [
  { value: 0, label: '0%' },
  { value: 5, label: '5%' },
  { value: 12, label: '12%' },
  { value: 18, label: '18%' },
  { value: 28, label: '28%' },
];

// Next sequential number for the current year (INV-YYYY-NNN), skipping any already in use.
export const nextInvoiceNumber = (existing = []) => {
  const year = new Date().getFullYear();
  const prefix = `INV-${year}-`;
  const max = existing.reduce((m, num) => {
    if (typeof num !== 'string' || !num.startsWith(prefix)) return m;
    const n = parseInt(num.slice(prefix.length), 10);
    return Number.isFinite(n) && n > m ? n : m;
  }, 0);
  return `${prefix}${String(max + 1).padStart(3, '0')}`;
};

const buildInitialState = (invoice, existingNumbers = []) => {
  if (invoice) {
    return {
      invoice_number: invoice.invoice_number || '',
      client_name: invoice.client_name || '',
      client_email: invoice.client_email || '',
      client_phone: invoice.client_phone || '',
      client_address: invoice.client_address || '',
      client_gstin: invoice.client_gstin || '',
      issue_date: invoice.issue_date || today(),
      due_date: invoice.due_date || inDays(15),
      status: invoice.status || 'Unpaid',
      gst_rate: invoice.gst_rate ?? 18,
      discount: invoice.discount ?? 0,
      notes: invoice.notes || '',
      upi_id: invoice.upi_id || DEFAULT_UPI,
      items:
        invoice.items && invoice.items.length > 0
          ? invoice.items.map((item) => ({
              description: item.description,
              quantity: item.quantity,
              unit_price: item.unit_price,
            }))
          : [emptyItem()],
    };
  }
  return {
    invoice_number: nextInvoiceNumber(existingNumbers),
    client_name: '',
    client_email: '',
    client_phone: '',
    client_address: '',
    client_gstin: '',
    issue_date: today(),
    due_date: inDays(15),
    status: 'Unpaid',
    gst_rate: 18,
    discount: 0,
    notes: 'Payment required via UPI or Bank Transfer within due date.',
    upi_id: DEFAULT_UPI,
    items: [emptyItem()],
  };
};

export const InvoiceModal = ({ isOpen, onClose, onSubmit, initialData = null, existingNumbers = [] }) => {
  const isEditing = Boolean(initialData);
  const [formData, setFormData] = useState(() => buildInitialState(initialData));
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData(buildInitialState(initialData, existingNumbers));
      setErrors({});
    }
    // Only re-initialise when the modal opens or the target changes, not on every data refresh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialData, isOpen]);

  const set = (field) => (e) => setFormData((f) => ({ ...f, [field]: e.target.value }));

  const handleItemChange = (index, field, value) => {
    setFormData((f) => {
      const items = [...f.items];
      items[index] = { ...items[index], [field]: value };
      return { ...f, items };
    });
  };

  const handleAddItem = () => setFormData((f) => ({ ...f, items: [...f.items, emptyItem()] }));

  const handleRemoveItem = (index) =>
    setFormData((f) => (f.items.length <= 1 ? f : { ...f, items: f.items.filter((_, i) => i !== index) }));

  // Live calculations (unchanged business logic)
  const subtotal = formData.items.reduce(
    (sum, item) => sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0),
    0
  );
  const discountVal = parseFloat(formData.discount) || 0;
  const taxableAmount = Math.max(0, subtotal - discountVal);
  const gstRateVal = parseFloat(formData.gst_rate) || 0;
  const gstAmount = (taxableAmount * gstRateVal) / 100;
  const totalAmount = taxableAmount + gstAmount;

  const validate = () => {
    const e = {};
    if (!formData.invoice_number.trim()) e.invoice_number = 'Invoice number is required';
    if (!formData.client_name.trim()) e.client_name = 'Customer name is required';
    if (!formData.client_email.trim() || !formData.client_email.includes('@')) {
      e.client_email = 'Enter a valid email address';
    }
    if (!formData.due_date) e.due_date = 'Due date is required';
    formData.items.forEach((item, idx) => {
      if (!String(item.description).trim()) e[`item_${idx}_desc`] = 'Required';
      const p = parseFloat(item.unit_price);
      if (isNaN(p) || p <= 0) e[`item_${idx}_price`] = 'Must be > 0';
    });
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!validate()) return;
    try {
      setIsSubmitting(true);
      await onSubmit({
        ...formData,
        subtotal: parseFloat(subtotal.toFixed(2)),
        gst_amount: parseFloat(gstAmount.toFixed(2)),
        total_amount: parseFloat(totalAmount.toFixed(2)),
      });
    } catch (err) {
      // Parent shows the error toast; keep the form open so the user can retry.
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const itemErrors = formData.items.some((_, i) => errors[`item_${i}_desc`] || errors[`item_${i}_price`]);

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      size="xl"
      title={isEditing ? `Edit ${formData.invoice_number}` : 'New invoice'}
      description={isEditing ? 'Changes recalculate tax and balance due.' : 'Bill a customer and collect via UPI.'}
      footer={
        <>
          <div className="mr-auto hidden sm:block text-13 text-ink-500">
            Total <span className="num font-semibold text-ink-900 ml-1">{formatCurrency(totalAmount)}</span>
          </div>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit} loading={isSubmitting}>
            {isEditing ? 'Save changes' : 'Create invoice'}
          </Button>
        </>
      }
      bodyClassName="px-6 py-6"
    >
      <form onSubmit={handleSubmit} className="space-y-8" noValidate>
        {/* Details */}
        <section>
          <SectionLabel className="mb-3">Details</SectionLabel>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Invoice number" required error={errors.invoice_number}>
              <Input
                value={formData.invoice_number}
                onChange={set('invoice_number')}
                className="font-mono text-xs"
                invalid={!!errors.invoice_number}
              />
            </Field>
            <Field label="Issue date" required>
              <Input type="date" value={formData.issue_date} onChange={set('issue_date')} />
            </Field>
            <Field label="Due date" required error={errors.due_date}>
              <Input type="date" value={formData.due_date} onChange={set('due_date')} invalid={!!errors.due_date} />
            </Field>
          </div>
        </section>

        {/* Customer */}
        <section>
          <SectionLabel className="mb-3">Customer</SectionLabel>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Business name" required error={errors.client_name}>
              <Input
                placeholder="Acme Technologies Pvt Ltd"
                value={formData.client_name}
                onChange={set('client_name')}
                invalid={!!errors.client_name}
              />
            </Field>
            <Field label="Billing email" required error={errors.client_email}>
              <Input
                type="email"
                placeholder="accounts@company.com"
                value={formData.client_email}
                onChange={set('client_email')}
                invalid={!!errors.client_email}
              />
            </Field>
            <Field label="Phone">
              <Input placeholder="+91 98450 12345" value={formData.client_phone} onChange={set('client_phone')} />
            </Field>
            <Field label="GSTIN">
              <Input
                placeholder="29AABCU9603R1Z7"
                value={formData.client_gstin}
                onChange={(e) => setFormData((f) => ({ ...f, client_gstin: e.target.value.toUpperCase() }))}
                className="font-mono text-xs uppercase"
              />
            </Field>
            <Field label="Billing address" className="sm:col-span-2">
              <Input
                placeholder="Street, city, state, PIN"
                value={formData.client_address}
                onChange={set('client_address')}
              />
            </Field>
          </div>
        </section>

        {/* Line items */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <SectionLabel>Line items</SectionLabel>
            {itemErrors && <span className="text-xs text-negative-600">Each item needs a description and price</span>}
          </div>
          <div className="border border-ink-200 rounded-lg overflow-hidden">
            <div className="hidden sm:grid grid-cols-[minmax(0,1fr)_72px_128px_120px_36px] gap-2 px-3 h-8 items-center bg-ink-50 border-b border-ink-200 text-2xs font-semibold uppercase tracking-[0.06em] text-ink-500">
              <span>Description</span>
              <span className="text-right">Qty</span>
              <span className="text-right">Rate</span>
              <span className="text-right">Amount</span>
              <span />
            </div>
            {formData.items.map((item, index) => {
              const lineTotal = (parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0);
              return (
                <div
                  key={index}
                  className="grid grid-cols-[72px_minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_72px_128px_120px_36px] gap-2 px-3 py-2.5 items-center border-b border-ink-150 last:border-0"
                >
                  <Input
                    placeholder="Item or service"
                    value={item.description}
                    onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                    invalid={!!errors[`item_${index}_desc`]}
                    className="col-span-3 sm:col-span-1"
                  />
                  <Input
                    type="number"
                    min="1"
                    step="any"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                    className="text-right num"
                    aria-label="Quantity"
                  />
                  <Input
                    type="number"
                    min="0"
                    step="any"
                    placeholder="0.00"
                    leading="₹"
                    value={item.unit_price}
                    onChange={(e) => handleItemChange(index, 'unit_price', e.target.value)}
                    invalid={!!errors[`item_${index}_price`]}
                    className="text-right num"
                    aria-label="Rate"
                  />
                  <span className="hidden sm:block num text-13 text-right text-ink-900 font-medium">{formatCurrency(lineTotal)}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(index)}
                    disabled={formData.items.length <= 1}
                    aria-label="Remove item"
                    className="justify-self-end w-7 h-7 inline-flex items-center justify-center rounded-md text-ink-400 hover:text-negative-600 hover:bg-negative-50 disabled:opacity-30 disabled:pointer-events-none"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
            <button
              type="button"
              onClick={handleAddItem}
              className="w-full flex items-center gap-1.5 px-3 h-9 text-13 font-medium text-accent-600 hover:bg-ink-50 border-t border-ink-150 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add line item
            </button>
          </div>
        </section>

        {/* Payment & totals */}
        <section className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_300px] gap-6">
          <div className="space-y-4">
            <Field label="Collect to UPI ID" hint="Customers pay this VPA via the invoice QR code.">
              <Input value={formData.upi_id} onChange={set('upi_id')} className="font-mono text-xs" />
            </Field>
            <Field label="Notes & payment terms">
              <Textarea rows={3} value={formData.notes} onChange={set('notes')} placeholder="Shown on the invoice PDF" />
            </Field>
          </div>

          <div className="rounded-lg border border-ink-200 bg-ink-50 p-4 self-start">
            <div className="flex justify-between text-13 py-1">
              <span className="text-ink-500">Subtotal</span>
              <span className="num text-ink-900">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-13 py-1">
              <span className="text-ink-500">Discount</span>
              <div className="w-[120px]">
                <Input
                  type="number"
                  min="0"
                  step="any"
                  leading="₹"
                  value={formData.discount}
                  onChange={set('discount')}
                  className="h-8 text-right num bg-white"
                  aria-label="Discount"
                />
              </div>
            </div>
            <div className="flex items-center justify-between text-13 py-1">
              <span className="text-ink-500">GST rate</span>
              <div className="w-[120px]">
                <Select
                  value={formData.gst_rate}
                  onChange={(e) => setFormData((f) => ({ ...f, gst_rate: parseFloat(e.target.value) }))}
                  className="h-8 text-xs"
                  aria-label="GST rate"
                >
                  {GST_SLABS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="flex justify-between text-13 py-1">
              <span className="text-ink-500">GST ({formData.gst_rate}%)</span>
              <span className="num text-ink-900">{formatCurrency(gstAmount)}</span>
            </div>
            <div className={cx('flex justify-between items-baseline pt-3 mt-2 border-t border-ink-200')}>
              <span className="text-13 font-medium text-ink-900">Total</span>
              <span className="num text-lg font-semibold text-ink-900">{formatCurrency(totalAmount)}</span>
            </div>
          </div>
        </section>
        <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
      </form>
    </Modal>
  );
};
