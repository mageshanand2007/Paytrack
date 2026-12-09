import React, { useState } from 'react';
import { X, Download, QrCode, Pencil, Trash2 } from 'lucide-react';
import { Button, Drawer, DropdownMenu, IconButton, KeyValue, SectionLabel, cx } from './ui';
import { StatusBadge } from './StatusBadge';
import { formatCurrency, formatDate, formatDateTime } from '../utils/formatters';
import { generateInvoicePDF } from '../utils/pdfGenerator';
import { useToast } from '../context/ToastContext';

export const InvoiceDrawer = ({ invoice, transactions = [], onClose, onEdit, onDelete, onPayUpi }) => {
  const toast = useToast();
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  if (!invoice) return null;

  // Prefer transactions attached to the invoice (detail endpoint), fall back to the global list.
  const history = invoice.transactions?.length ? invoice.transactions : transactions;
  const isPaid = invoice.status === 'Paid';
  const balance = invoice.balance_due ?? invoice.total_amount;
  const paid = invoice.paid_amount || 0;
  const paidPercent =
    invoice.total_amount > 0 ? Math.min(100, Math.round((paid / invoice.total_amount) * 100)) : 0;

  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      await generateInvoicePDF(invoice);
      toast.success('PDF downloaded', `Saved ${invoice.invoice_number}.pdf`);
    } catch (err) {
      console.error(err);
      toast.error('Download failed', 'Could not generate the PDF.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const header = (
    <div className="px-6 pt-5 pb-5 border-b border-ink-150">
      <div className="flex items-center justify-between">
        <p className="text-xs text-ink-500">
          Invoice <span className="font-mono text-ink-700 ml-1">{invoice.invoice_number}</span>
        </p>
        <IconButton icon={X} label="Close" onClick={onClose} className="-mr-2" />
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h2 className="num text-[26px] leading-8 font-semibold tracking-[-0.015em] text-ink-900">
          {formatCurrency(invoice.total_amount)}
        </h2>
        <StatusBadge status={invoice.status} />
      </div>
      <p className="mt-1 text-13 text-ink-500">
        Billed to <span className="text-ink-800 font-medium">{invoice.client_name}</span> · Due{' '}
        {formatDate(invoice.due_date)}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!isPaid && (
          <Button variant="primary" icon={QrCode} onClick={() => onPayUpi(invoice)}>
            Collect payment
          </Button>
        )}
        <Button icon={Download} onClick={handleDownloadPdf} loading={isGeneratingPdf}>
          Download PDF
        </Button>
        <Button icon={Pencil} onClick={() => onEdit(invoice)}>
          Edit
        </Button>
        <DropdownMenu
          label="More actions"
          items={[{ label: 'Delete invoice', icon: Trash2, danger: true, onClick: () => onDelete(invoice.id) }]}
        />
      </div>
    </div>
  );

  return (
    <Drawer open={Boolean(invoice)} onClose={onClose} header={header}>
      <div className="px-6 py-6 space-y-8">
        {/* Payment progress */}
        <section>
          <div className="flex items-baseline justify-between mb-2">
            <SectionLabel>Payment</SectionLabel>
            <span className="num text-xs text-ink-500">{paidPercent}% collected</span>
          </div>
          <div className="h-1.5 rounded-full bg-ink-100 overflow-hidden">
            <div
              className={cx('h-full rounded-full transition-[width] duration-500', isPaid ? 'bg-positive-500' : 'bg-accent-600')}
              style={{ width: `${paidPercent}%` }}
            />
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="rounded-lg border border-ink-200 px-4 py-3">
              <p className="text-xs text-ink-500">Amount paid</p>
              <p className="num mt-1 text-base font-semibold text-ink-900">{formatCurrency(paid)}</p>
            </div>
            <div className="rounded-lg border border-ink-200 px-4 py-3">
              <p className="text-xs text-ink-500">Balance due</p>
              <p className={cx('num mt-1 text-base font-semibold', balance > 0 ? 'text-ink-900' : 'text-ink-400')}>
                {formatCurrency(balance)}
              </p>
            </div>
          </div>
        </section>

        {/* Customer */}
        <section>
          <SectionLabel className="mb-1">Customer</SectionLabel>
          <div className="divide-y divide-ink-150">
            <KeyValue label="Name">{invoice.client_name}</KeyValue>
            <KeyValue label="Email">{invoice.client_email}</KeyValue>
            <KeyValue label="Phone">{invoice.client_phone || '—'}</KeyValue>
            <KeyValue label="GSTIN" mono={!!invoice.client_gstin}>
              {invoice.client_gstin || '—'}
            </KeyValue>
            {invoice.client_address && <KeyValue label="Address">{invoice.client_address}</KeyValue>}
            <KeyValue label="Issued">{formatDate(invoice.issue_date)}</KeyValue>
            <KeyValue label="Collect to" mono>
              {invoice.upi_id || 'paytrack.business@okhdfcbank'}
            </KeyValue>
          </div>
        </section>

        {/* Items */}
        <section>
          <SectionLabel className="mb-3">Line items</SectionLabel>
          <div className="border border-ink-200 rounded-lg overflow-hidden">
            <table className="w-full text-13">
              <thead>
                <tr className="bg-ink-50 border-b border-ink-200 text-2xs font-semibold uppercase tracking-[0.06em] text-ink-500">
                  <th className="text-left font-semibold px-3 h-8">Description</th>
                  <th className="text-right font-semibold px-3 h-8 w-14">Qty</th>
                  <th className="text-right font-semibold px-3 h-8 w-28 hidden sm:table-cell">Rate</th>
                  <th className="text-right font-semibold px-3 h-8 w-28">Amount</th>
                </tr>
              </thead>
              <tbody>
                {(invoice.items || []).map((item, idx) => (
                  <tr key={item.id || idx} className="border-b border-ink-150 last:border-0">
                    <td className="px-3 py-2.5 text-ink-900">{item.description}</td>
                    <td className="px-3 py-2.5 text-right num text-ink-600">{item.quantity}</td>
                    <td className="px-3 py-2.5 text-right num text-ink-600 hidden sm:table-cell">
                      {formatCurrency(item.unit_price)}
                    </td>
                    <td className="px-3 py-2.5 text-right num text-ink-900">
                      {formatCurrency((item.quantity || 1) * (item.unit_price || 0))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="border-t border-ink-200 bg-ink-50 px-3 py-2.5 text-13">
              <div className="flex justify-between py-0.5">
                <span className="text-ink-500">Subtotal</span>
                <span className="num text-ink-900">{formatCurrency(invoice.subtotal)}</span>
              </div>
              {invoice.discount > 0 && (
                <div className="flex justify-between py-0.5">
                  <span className="text-ink-500">Discount</span>
                  <span className="num text-ink-900">−{formatCurrency(invoice.discount)}</span>
                </div>
              )}
              <div className="flex justify-between py-0.5">
                <span className="text-ink-500">GST ({invoice.gst_rate}%)</span>
                <span className="num text-ink-900">{formatCurrency(invoice.gst_amount)}</span>
              </div>
              <div className="flex justify-between pt-2 mt-1.5 border-t border-ink-200 font-semibold text-ink-900">
                <span>Total</span>
                <span className="num">{formatCurrency(invoice.total_amount)}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Payment history */}
        <section>
          <SectionLabel className="mb-3">Payment history</SectionLabel>
          {history.length > 0 ? (
            <ol className="relative border-l border-ink-200 ml-1.5 space-y-5">
              {history.map((tx) => {
                const ok = tx.status === 'SUCCESS';
                return (
                  <li key={tx.id} className="pl-5 relative">
                    <span
                      className={cx(
                        'absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full ring-4 ring-white',
                        ok ? 'bg-positive-500' : 'bg-negative-500'
                      )}
                    />
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-13 text-ink-900">
                          {ok ? 'Payment received' : 'Payment failed'}
                          <span className="text-ink-500"> via {tx.payment_app || 'UPI'}</span>
                        </p>
                        <p className="text-xs text-ink-500 mt-0.5">{formatDateTime(tx.created_at)}</p>
                        <p className="text-xs text-ink-400 mt-1 font-mono truncate">
                          UTR {tx.utr_number} · {tx.payer_upi_id}
                        </p>
                        {tx.failure_reason && <p className="text-xs text-negative-600 mt-1">{tx.failure_reason}</p>}
                      </div>
                      <span className={cx('num text-13 font-medium shrink-0', ok ? 'text-ink-900' : 'text-ink-400 line-through')}>
                        {formatCurrency(tx.amount)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="text-13 text-ink-500 rounded-lg border border-dashed border-ink-200 px-4 py-5 text-center">
              No payments recorded for this invoice yet.
            </p>
          )}
        </section>

        {invoice.notes && (
          <section>
            <SectionLabel className="mb-2">Notes</SectionLabel>
            <p className="text-13 text-ink-600 leading-relaxed whitespace-pre-line">{invoice.notes}</p>
          </section>
        )}
      </div>
    </Drawer>
  );
};
