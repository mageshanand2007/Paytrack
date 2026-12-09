import React, { useEffect, useRef, useState } from 'react';
import { Badge, Button, Card, CardHeader, PageHeader, cx } from '../components/ui';
import { PaymentFields, SandboxOutcome, UpiQr, usePaymentForm } from '../components/PaymentForm';
import { TransactionDetails, TransactionOutcome } from '../components/TransactionReceipt';
import { StatusBadge } from '../components/StatusBadge';
import { formatCurrency, formatDate } from '../utils/formatters';
import { simulateUpiPayment } from '../utils/upi';
import { useToast } from '../context/ToastContext';

export const PaymentsPage = ({ invoices = [], onPaymentSuccess }) => {
  const toast = useToast();
  const form = usePaymentForm({ invoices });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  // Pick a sensible invoice on first load, and again once data refreshes after a successful payment.
  const needsReset = useRef(true);
  useEffect(() => {
    if (!needsReset.current) return;
    needsReset.current = false;
    form.reset();
  }, [invoices]); // eslint-disable-line react-hooks/exhaustive-deps

  const openInvoices = invoices.filter((i) => i.status !== 'Paid').slice(0, 5);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const error = form.validate();
    if (error) return toast.error(error.title, error.message);

    setIsSubmitting(true);
    setLastResult(null);
    try {
      await new Promise((r) => setTimeout(r, 1000)); // simulated switch latency
      const result = await simulateUpiPayment(form.buildPayload());
      setLastResult(result);
      if (result.transaction.status === 'SUCCESS') {
        toast.success('Payment succeeded', `${formatCurrency(form.amount)} via ${form.paymentApp}. UTR ${result.transaction.utr_number}`);
        needsReset.current = true;
        onPaymentSuccess?.(result);
      } else {
        toast.error('Payment declined', result.transaction.failure_reason);
      }
    } catch (err) {
      toast.error('Payment error', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title={
          <span className="flex items-center gap-2.5">
            Payments <Badge tone="caution">Sandbox</Badge>
          </span>
        }
        description="Collect UPI payments against invoices. Successful payments reconcile the invoice automatically."
      />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-4 items-start">
        <Card>
          <CardHeader title="New payment" description="Details are encoded into the UPI QR shown alongside." className="border-b border-ink-150 pb-4" />
          <form onSubmit={handleSubmit} className="px-5 py-5 space-y-5">
            <PaymentFields form={form} invoices={invoices} showPayee />
            <SandboxOutcome form={form} />
            <div className="flex items-center justify-end gap-3 pt-1">
              <Button type="submit" variant="primary" size="lg" loading={isSubmitting} className="w-full sm:w-auto">
                {isSubmitting ? 'Processing…' : `Collect ${formatCurrency(form.amount || 0)}`}
              </Button>
            </div>
          </form>
        </Card>

        <div className="space-y-4">
          {lastResult ? (
            <Card>
              <div className="px-5 pt-3 pb-1">
                <TransactionOutcome transaction={lastResult.transaction} compact />
              </div>
              <div className="px-5 pb-3">
                <TransactionDetails
                  transaction={lastResult.transaction}
                  invoice={lastResult.invoice}
                  onCopied={() => toast.info('Copied', 'Copied to clipboard')}
                />
              </div>
              <div className="px-5 py-3 border-t border-ink-150 flex justify-end">
                <Button size="sm" variant="ghost" onClick={() => setLastResult(null)}>
                  Dismiss
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="px-5 py-6">
              <UpiQr form={form} size="lg" />
            </Card>
          )}

          <Card>
            <CardHeader title="Awaiting payment" description="Select an invoice to collect against." />
            {openInvoices.length === 0 ? (
              <p className="px-5 pb-5 text-13 text-ink-500">All invoices are settled.</p>
            ) : (
              <ul className="border-t border-ink-150">
                {openInvoices.map((inv) => {
                  const selected = form.selectedInvoiceId === inv.id;
                  return (
                    <li key={inv.id}>
                      <button
                        type="button"
                        onClick={() => {
                          form.selectInvoice(inv.id);
                          setLastResult(null);
                        }}
                        className={cx(
                          'w-full flex items-center justify-between gap-3 px-5 py-2.5 text-left border-b border-ink-150 last:border-0 transition-colors',
                          selected ? 'bg-accent-50' : 'hover:bg-ink-50'
                        )}
                      >
                        <div className="min-w-0">
                          <p className="text-13 text-ink-900 truncate">{inv.client_name}</p>
                          <p className="text-xs text-ink-500 mt-0.5">
                            <span className="font-mono">{inv.invoice_number}</span> · Due {formatDate(inv.due_date)}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="num text-13 font-medium text-ink-900">
                            {formatCurrency(inv.balance_due ?? inv.total_amount)}
                          </p>
                          <div className="mt-0.5 flex justify-end">
                            {selected ? (
                              <span className="text-2xs font-medium text-accent-700">Selected</span>
                            ) : (
                              <StatusBadge status={inv.status} className="h-[18px] text-2xs px-1.5" />
                            )}
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
