import React, { useState } from 'react';
import { QrCode, ArrowLeftRight, FileText } from 'lucide-react';
import {
  Button,
  Card,
  EmptyState,
  Metric,
  MetricGrid,
  Modal,
  PageHeader,
  SearchInput,
  Segmented,
  cx,
  th,
  td,
} from '../components/ui';
import { StatusBadge } from '../components/StatusBadge';
import { CopyValue, TransactionDetails, TransactionOutcome } from '../components/TransactionReceipt';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

export const TransactionsPage = ({ transactions = [], invoices = [], onSelectInvoice, onOpenUpiSimulator }) => {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedTxn, setSelectedTxn] = useState(null);

  const q = search.toLowerCase().trim();
  const filtered = transactions.filter((t) => {
    const matchesStatus = statusFilter === 'all' || t.status?.toUpperCase() === statusFilter;
    const matchesSearch =
      !q ||
      (t.transaction_id && t.transaction_id.toLowerCase().includes(q)) ||
      (t.utr_number && t.utr_number.toLowerCase().includes(q)) ||
      (t.payer_upi_id && t.payer_upi_id.toLowerCase().includes(q)) ||
      (t.invoice_number && t.invoice_number.toLowerCase().includes(q));
    return matchesStatus && matchesSearch;
  });

  const successful = transactions.filter((t) => t.status === 'SUCCESS');
  const totalSettled = successful.reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
  const failedCount = transactions.filter((t) => t.status === 'FAILED').length;
  const successRate = transactions.length > 0 ? Math.round((successful.length / transactions.length) * 100) : 100;

  const linkedInvoice = (txn) => (txn?.invoice_id ? invoices.find((i) => i.id === txn.invoice_id) : null);
  const onCopied = () => toast.info('Copied', 'Copied to clipboard');

  return (
    <div>
      <PageHeader
        title="Transactions"
        description="Every UPI payment attempt, with bank references for reconciliation."
        actions={
          <Button icon={QrCode} onClick={() => onOpenUpiSimulator()}>
            Collect payment
          </Button>
        }
      />

      <MetricGrid>
        <Metric label="Settled volume" value={formatCurrency(totalSettled)} footnote={`${successful.length} successful payments`} />
        <Metric label="Succeeded" value={successful.length} footnote="Credited to merchant VPA" />
        <Metric label="Failed" value={failedCount} footnote="Declined or timed out" />
        <Metric label="Success rate" value={`${successRate}%`}>
          <div className="mt-2.5 h-1.5 rounded-full bg-ink-100 overflow-hidden">
            <div className="h-full rounded-full bg-positive-500" style={{ width: `${successRate}%` }} />
          </div>
        </Metric>
      </MetricGrid>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-6 mb-3">
        <Segmented
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: `All ${transactions.length}` },
            { value: 'SUCCESS', label: 'Succeeded' },
            { value: 'FAILED', label: 'Failed' },
          ]}
        />
        <SearchInput value={search} onChange={setSearch} placeholder="Search UTR, transaction ID, payer, invoice" className="w-full sm:w-80" />
      </div>

      <Card className="overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            icon={ArrowLeftRight}
            title={transactions.length === 0 ? 'No transactions yet' : 'No matching transactions'}
            description={
              transactions.length === 0
                ? 'Payments you collect will be recorded here.'
                : 'Try a different search term or filter.'
            }
            action={
              transactions.length === 0 && (
                <Button variant="primary" icon={QrCode} onClick={() => onOpenUpiSimulator()}>
                  Collect payment
                </Button>
              )
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px]">
                <thead>
                  <tr>
                    <th className={cx(th, 'text-right w-[140px]')}>Amount</th>
                    <th className={th}>Status</th>
                    <th className={th}>Payer</th>
                    <th className={th}>Invoice</th>
                    <th className={th}>UTR</th>
                    <th className={th}>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((txn) => {
                    const ok = txn.status === 'SUCCESS';
                    const inv = linkedInvoice(txn);
                    return (
                      <tr
                        key={txn.id || txn.transaction_id}
                        onClick={() => setSelectedTxn(txn)}
                        className="cursor-pointer hover:bg-ink-50 transition-colors [&:last-child>td]:border-b-0"
                      >
                        <td className={cx(td, 'text-right whitespace-nowrap')}>
                          <span className={cx('num font-medium', ok ? 'text-ink-900' : 'text-ink-400')}>
                            {formatCurrency(txn.amount)}
                          </span>
                          <span className="text-2xs text-ink-400 ml-1.5">INR</span>
                        </td>
                        <td className={cx(td, 'max-w-[220px]')}>
                          <StatusBadge status={txn.status} />
                          {!ok && txn.failure_reason && (
                            <p className="text-xs text-ink-500 mt-1 truncate" title={txn.failure_reason}>
                              {txn.failure_reason}
                            </p>
                          )}
                        </td>
                        <td className={td}>
                          <p className="font-mono text-xs text-ink-900">{txn.payer_upi_id}</p>
                          <p className="text-xs text-ink-400 mt-0.5">{txn.payment_app || 'UPI'}</p>
                        </td>
                        <td className={td} onClick={(e) => inv && e.stopPropagation()}>
                          {inv ? (
                            <button
                              onClick={() => onSelectInvoice(inv)}
                              className="font-mono text-xs text-accent-600 hover:text-accent-700 hover:underline underline-offset-2"
                            >
                              {txn.invoice_number}
                            </button>
                          ) : (
                            <span className="text-xs text-ink-400">
                              {txn.invoice_id ? txn.invoice_number : 'Direct payment'}
                            </span>
                          )}
                        </td>
                        <td className={td} onClick={(e) => e.stopPropagation()}>
                          <span className="text-ink-600">
                            <CopyValue value={txn.utr_number} onCopied={onCopied} />
                          </span>
                        </td>
                        <td className={cx(td, 'whitespace-nowrap text-ink-500')}>{formatDateTime(txn.created_at)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-4 h-10 flex items-center border-t border-ink-150 text-xs text-ink-500">
              <span className="num">
                {filtered.length} of {transactions.length} transactions
              </span>
            </div>
          </>
        )}
      </Card>

      {/* Receipt */}
      <Modal
        open={Boolean(selectedTxn)}
        onClose={() => setSelectedTxn(null)}
        size="sm"
        title="Payment receipt"
        description={selectedTxn?.transaction_id}
        footer={
          <>
            {linkedInvoice(selectedTxn) && (
              <Button
                icon={FileText}
                className="mr-auto"
                onClick={() => {
                  const inv = linkedInvoice(selectedTxn);
                  setSelectedTxn(null);
                  onSelectInvoice(inv);
                }}
              >
                View invoice
              </Button>
            )}
            <Button variant="primary" onClick={() => setSelectedTxn(null)}>
              Close
            </Button>
          </>
        }
      >
        {selectedTxn && (
          <>
            <TransactionOutcome transaction={selectedTxn} compact />
            <div className="mt-3">
              <TransactionDetails transaction={selectedTxn} onCopied={onCopied} />
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};
