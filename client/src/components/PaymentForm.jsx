import { useEffect, useState, useCallback } from 'react';
import React from 'react';
import QRCode from 'qrcode';
import { Field, Input, Select, Segmented, cx } from './ui';
import { formatCurrency, generateUpiUri } from '../utils/formatters';
import { DEFAULT_PAYEE_VPA, FAILURE_REASONS, SAMPLE_PAYER_VPAS, UPI_APPS } from '../utils/upi';

const balanceOf = (inv) => inv.balance_due ?? inv.total_amount;

/**
 * Holds the state of a UPI payment (invoice, amount, VPAs, app, sandbox outcome)
 * and keeps a live UPI QR code in sync with it.
 */
export const usePaymentForm = ({ invoices, defaultPayer = SAMPLE_PAYER_VPAS[0], active = true }) => {
  const [selectedInvoiceId, setSelectedInvoiceId] = useState('');
  const [amount, setAmount] = useState('');
  const [payerUpiId, setPayerUpiId] = useState(defaultPayer);
  const [payeeUpiId, setPayeeUpiId] = useState(DEFAULT_PAYEE_VPA);
  const [paymentApp, setPaymentApp] = useState(UPI_APPS[0]);
  const [simulateOutcome, setSimulateOutcome] = useState('SUCCESS');
  const [failureReason, setFailureReason] = useState(FAILURE_REASONS[0].value);
  const [qrDataUrl, setQrDataUrl] = useState('');

  const selectInvoice = useCallback(
    (invId, list = invoices) => {
      setSelectedInvoiceId(invId);
      const target = list.find((inv) => inv.id === invId);
      if (target) {
        setAmount(String(balanceOf(target)));
        setPayeeUpiId(target.upi_id || DEFAULT_PAYEE_VPA);
      }
    },
    [invoices]
  );

  /** Pick the given invoice, or the first unpaid one, or none. */
  const reset = useCallback(
    (initialInvoice) => {
      const target = initialInvoice || invoices.find((inv) => inv.status !== 'Paid') || invoices[0];
      if (target) {
        selectInvoice(target.id, initialInvoice ? [initialInvoice, ...invoices] : invoices);
      } else {
        setSelectedInvoiceId('');
        setAmount('1000');
        setPayeeUpiId(DEFAULT_PAYEE_VPA);
      }
    },
    [invoices, selectInvoice]
  );

  const currentInvoice = invoices.find((i) => i.id === selectedInvoiceId) || null;

  useEffect(() => {
    if (!active) return;
    const uri = generateUpiUri({
      payeeVpa: payeeUpiId,
      payeeName: 'PayTrack Business',
      amount: parseFloat(amount) || 0,
      transactionNote: currentInvoice ? `Invoice ${currentInvoice.invoice_number}` : 'PayTrack Settlement',
      transactionRef: Date.now(),
    });
    QRCode.toDataURL(uri, { width: 320, margin: 1, color: { dark: '#0F1E36', light: '#ffffff' } })
      .then(setQrDataUrl)
      .catch((err) => console.error('QR generation error:', err));
  }, [active, payeeUpiId, amount, currentInvoice?.invoice_number]); // eslint-disable-line react-hooks/exhaustive-deps

  const validate = () => {
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) return { title: 'Invalid amount', message: 'Enter a payment amount greater than zero.' };
    if (!payerUpiId || !payerUpiId.includes('@')) {
      return { title: 'Invalid UPI ID', message: 'Enter a valid payer VPA, e.g. name@bank.' };
    }
    return null;
  };

  const buildPayload = () => ({
    invoiceId: selectedInvoiceId || null,
    amount: parseFloat(amount),
    payerUpiId,
    payeeUpiId,
    paymentApp,
    simulateOutcome,
    failureReason: simulateOutcome === 'FAILED' ? failureReason : null,
  });

  return {
    selectedInvoiceId,
    selectInvoice,
    reset,
    currentInvoice,
    amount,
    setAmount,
    payerUpiId,
    setPayerUpiId,
    payeeUpiId,
    setPayeeUpiId,
    paymentApp,
    setPaymentApp,
    simulateOutcome,
    setSimulateOutcome,
    failureReason,
    setFailureReason,
    qrDataUrl,
    validate,
    buildPayload,
  };
};

/** Form fields for a payment. Pass `showPayee` to expose the merchant VPA. */
export const PaymentFields = ({ form, invoices, showPayee = false }) => {
  const { currentInvoice } = form;
  return (
    <div className="space-y-4">
      <Field label="Invoice">
        <Select value={form.selectedInvoiceId} onChange={(e) => form.selectInvoice(e.target.value)}>
          <option value="">No invoice · direct payment</option>
          {invoices.map((inv) => (
            <option key={inv.id} value={inv.id}>
              {inv.invoice_number} — {inv.client_name} · {formatCurrency(balanceOf(inv))} due
              {inv.status === 'Paid' ? ' (paid)' : ''}
            </option>
          ))}
        </Select>
        {currentInvoice && (
          <div className="mt-2 flex items-center justify-between rounded-md bg-ink-50 border border-ink-150 px-3 py-2 text-xs">
            <span className="text-ink-500">
              Total <span className="num text-ink-800 ml-1">{formatCurrency(currentInvoice.total_amount)}</span>
            </span>
            <span className="text-ink-500">
              Balance due{' '}
              <span className="num font-medium text-ink-900 ml-1">{formatCurrency(balanceOf(currentInvoice))}</span>
            </span>
          </div>
        )}
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Amount" required hint="Partial payments are supported.">
          <Input
            type="number"
            step="any"
            min="1"
            leading="₹"
            value={form.amount}
            onChange={(e) => form.setAmount(e.target.value)}
            className="num font-medium"
          />
        </Field>
        <Field label="UPI app">
          <Select value={form.paymentApp} onChange={(e) => form.setPaymentApp(e.target.value)}>
            {UPI_APPS.map((app) => (
              <option key={app} value={app}>
                {app}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label="Payer UPI ID" required>
        <Input
          placeholder="customer@bank"
          value={form.payerUpiId}
          onChange={(e) => form.setPayerUpiId(e.target.value)}
          className="font-mono text-xs"
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {SAMPLE_PAYER_VPAS.map((vpa) => (
            <button
              key={vpa}
              type="button"
              onClick={() => form.setPayerUpiId(vpa)}
              className={cx(
                'h-6 px-2 rounded font-mono text-2xs border transition-colors',
                form.payerUpiId === vpa
                  ? 'bg-ink-900 text-white border-ink-900'
                  : 'bg-white text-ink-600 border-ink-200 hover:border-ink-300 hover:text-ink-900'
              )}
            >
              {vpa}
            </button>
          ))}
        </div>
      </Field>

      {showPayee && (
        <Field label="Collect to (merchant VPA)">
          <Input value={form.payeeUpiId} onChange={(e) => form.setPayeeUpiId(e.target.value)} className="font-mono text-xs" />
        </Field>
      )}
    </div>
  );
};

/** Sandbox-only control that chooses the simulated bank response. */
export const SandboxOutcome = ({ form }) => (
  <div className="rounded-lg border border-dashed border-ink-300 bg-ink-50/60 p-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-13 font-medium text-ink-900">Sandbox response</p>
        <p className="text-xs text-ink-500">Choose how the simulated bank responds.</p>
      </div>
      <Segmented
        value={form.simulateOutcome}
        onChange={form.setSimulateOutcome}
        options={[
          { value: 'SUCCESS', label: 'Approve' },
          { value: 'FAILED', label: 'Decline' },
        ]}
      />
    </div>
    {form.simulateOutcome === 'FAILED' && (
      <div className="mt-3">
        <Select value={form.failureReason} onChange={(e) => form.setFailureReason(e.target.value)} aria-label="Decline reason">
          {FAILURE_REASONS.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </Select>
      </div>
    )}
  </div>
);

/** Rendered UPI QR with payee + amount caption. */
export const UpiQr = ({ form, size = 'md' }) => (
  <div className="flex flex-col items-center text-center">
    <div className="p-2.5 bg-white border border-ink-200 rounded-lg">
      {form.qrDataUrl ? (
        <img
          src={form.qrDataUrl}
          alt="UPI payment QR code"
          className={size === 'lg' ? 'w-48 h-48' : 'w-36 h-36'}
        />
      ) : (
        <div className={cx('bg-ink-50', size === 'lg' ? 'w-48 h-48' : 'w-36 h-36')} />
      )}
    </div>
    <p className="num mt-3 text-lg font-semibold text-ink-900">{formatCurrency(form.amount || 0)}</p>
    <p className="mt-0.5 text-xs text-ink-500 font-mono break-all">{form.payeeUpiId}</p>
    <p className="mt-2 text-2xs text-ink-400">Scan with any UPI app</p>
  </div>
);
