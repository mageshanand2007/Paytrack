import React, { useState } from 'react';
import { Copy, Check, CheckCircle2, XCircle } from 'lucide-react';
import { KeyValue, cx } from './ui';
import { StatusBadge } from './StatusBadge';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export const CopyValue = ({ value, onCopied }) => {
  const [copied, setCopied] = useState(false);
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="font-mono text-xs">{value}</span>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          navigator.clipboard?.writeText(value);
          setCopied(true);
          onCopied?.();
          setTimeout(() => setCopied(false), 1600);
        }}
        className="w-5 h-5 inline-flex items-center justify-center rounded text-ink-400 hover:text-ink-800 hover:bg-ink-100"
        aria-label="Copy"
        title="Copy"
      >
        {copied ? <Check className="w-3 h-3 text-positive-600" /> : <Copy className="w-3 h-3" />}
      </button>
    </span>
  );
};

/** Outcome header: icon, title, amount. */
export const TransactionOutcome = ({ transaction, compact }) => {
  const ok = transaction.status === 'SUCCESS';
  const Icon = ok ? CheckCircle2 : XCircle;
  return (
    <div className={cx('flex flex-col items-center text-center', compact ? 'py-2' : 'py-4')}>
      <Icon className={cx('w-9 h-9', ok ? 'text-positive-600' : 'text-negative-600')} strokeWidth={1.5} />
      <p className="mt-3 text-sm font-medium text-ink-900">{ok ? 'Payment succeeded' : 'Payment failed'}</p>
      <p className={cx('num mt-1 text-[28px] leading-9 font-semibold tracking-[-0.015em]', ok ? 'text-ink-900' : 'text-ink-400 line-through')}>
        {formatCurrency(transaction.amount)}
      </p>
      {!ok && transaction.failure_reason && (
        <p className="mt-2 text-13 text-negative-600 max-w-xs">{transaction.failure_reason}</p>
      )}
    </div>
  );
};

/** Key/value details for a transaction. `invoice` is the optional updated invoice returned by the API. */
export const TransactionDetails = ({ transaction, invoice, onCopied }) => (
  <div className="divide-y divide-ink-150">
    <KeyValue label="Status">
      <StatusBadge status={transaction.status} />
    </KeyValue>
    <KeyValue label="Transaction ID">
      <CopyValue value={transaction.transaction_id} onCopied={onCopied} />
    </KeyValue>
    <KeyValue label="UTR">
      <CopyValue value={transaction.utr_number} onCopied={onCopied} />
    </KeyValue>
    {transaction.created_at && <KeyValue label="Date">{formatDateTime(transaction.created_at)}</KeyValue>}
    <KeyValue label="Method">UPI · {transaction.payment_app || 'UPI'}</KeyValue>
    <KeyValue label="From" mono>
      {transaction.payer_upi_id}
    </KeyValue>
    <KeyValue label="To" mono>
      {transaction.payee_upi_id}
    </KeyValue>
    <KeyValue label="Invoice">
      {transaction.invoice_id && transaction.invoice_number ? <span className="font-mono text-xs">{transaction.invoice_number}</span> : 'Direct payment'}
    </KeyValue>
    {invoice && (
      <KeyValue label="Invoice balance">
        <span className="num">{formatCurrency(invoice.balance_due)}</span>
        <span className="text-ink-500"> · {invoice.status}</span>
      </KeyValue>
    )}
  </div>
);
