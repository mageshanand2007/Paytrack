import React, { useState } from 'react';
import { Plus, Download, QrCode, Eye, Pencil, Trash2, FileText } from 'lucide-react';
import { Button, Card, DropdownMenu, EmptyState, PageHeader, SearchInput, Tabs, cx, th, td } from '../components/ui';
import { StatusBadge } from '../components/StatusBadge';
import { formatCurrency, formatDate } from '../utils/formatters';
import { generateInvoicePDF } from '../utils/pdfGenerator';
import { useToast } from '../context/ToastContext';

const STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'Unpaid', label: 'Unpaid' },
  { id: 'Partially Paid', label: 'Partially paid' },
  { id: 'Overdue', label: 'Overdue' },
  { id: 'Paid', label: 'Paid' },
];

export const InvoicesPage = ({
  invoices = [],
  onSelectInvoice,
  onCreateInvoice,
  onEditInvoice,
  onDeleteInvoice,
  onPayUpi,
}) => {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [downloadingId, setDownloadingId] = useState(null);

  const q = search.toLowerCase().trim();
  const filteredInvoices = invoices.filter((inv) => {
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
    const matchesSearch =
      !q ||
      inv.invoice_number.toLowerCase().includes(q) ||
      inv.client_name.toLowerCase().includes(q) ||
      (inv.client_email && inv.client_email.toLowerCase().includes(q));
    return matchesStatus && matchesSearch;
  });

  const tabs = STATUS_TABS.map((t) => ({
    ...t,
    count: t.id === 'all' ? invoices.length : invoices.filter((i) => i.status === t.id).length,
  }));

  const handleDownloadPdf = async (invoice) => {
    try {
      setDownloadingId(invoice.id);
      await generateInvoicePDF(invoice);
      toast.success('PDF downloaded', `Saved ${invoice.invoice_number}.pdf`);
    } catch (err) {
      console.error(err);
      toast.error('Download failed', 'Could not generate the PDF.');
    } finally {
      setDownloadingId(null);
    }
  };

  const isFiltered = Boolean(q) || statusFilter !== 'all';

  return (
    <div>
      <PageHeader
        title="Invoices"
        description="Create, send and track GST invoices."
        actions={
          <Button variant="primary" icon={Plus} onClick={onCreateInvoice}>
            New invoice
          </Button>
        }
      />

      <div className="flex flex-col-reverse gap-3 md:flex-row md:items-end md:justify-between mb-4">
        <Tabs tabs={tabs} value={statusFilter} onChange={setStatusFilter} className="flex-1 md:mr-6" />
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search number, customer or email"
          className="w-full md:w-72 md:mb-1.5"
        />
      </div>

      <Card className="overflow-hidden">
        {filteredInvoices.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px]">
                <thead>
                  <tr>
                    <th className={th}>Invoice</th>
                    <th className={th}>Customer</th>
                    <th className={th}>Due</th>
                    <th className={th}>Status</th>
                    <th className={cx(th, 'text-right')}>Amount</th>
                    <th className={cx(th, 'text-right')}>Balance due</th>
                    <th className={cx(th, 'w-[120px]')} aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.map((inv) => {
                    const balance = inv.balance_due ?? (inv.status === 'Paid' ? 0 : inv.total_amount);
                    const isPaid = inv.status === 'Paid';
                    return (
                      <tr
                        key={inv.id}
                        onClick={() => onSelectInvoice(inv)}
                        className="group cursor-pointer hover:bg-ink-50 transition-colors [&:last-child>td]:border-b-0"
                      >
                        <td className={cx(td, 'whitespace-nowrap')}>
                          <span className="font-mono text-xs font-medium text-ink-900">{inv.invoice_number}</span>
                          <p className="text-xs text-ink-400 mt-0.5">Issued {formatDate(inv.issue_date)}</p>
                        </td>
                        <td className={cx(td, 'max-w-[240px]')}>
                          <p className="font-medium text-ink-900 truncate">{inv.client_name}</p>
                          <p className="text-xs text-ink-500 truncate">{inv.client_email}</p>
                        </td>
                        <td className={cx(td, 'whitespace-nowrap')}>{formatDate(inv.due_date)}</td>
                        <td className={td}>
                          <StatusBadge status={inv.status} />
                        </td>
                        <td className={cx(td, 'text-right num text-ink-900 whitespace-nowrap')}>
                          {formatCurrency(inv.total_amount)}
                        </td>
                        <td
                          className={cx(
                            td,
                            'text-right num whitespace-nowrap',
                            balance > 0 ? 'font-medium text-ink-900' : 'text-ink-400'
                          )}
                        >
                          {formatCurrency(balance)}
                        </td>
                        <td className={cx(td, 'pr-3')} onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1">
                            {!isPaid && (
                              <Button
                                size="sm"
                                icon={QrCode}
                                onClick={() => onPayUpi(inv)}
                                className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 transition-opacity"
                              >
                                Collect
                              </Button>
                            )}
                            <DropdownMenu
                              label={`Actions for ${inv.invoice_number}`}
                              items={[
                                { label: 'View details', icon: Eye, onClick: () => onSelectInvoice(inv) },
                                !isPaid && { label: 'Collect payment', icon: QrCode, onClick: () => onPayUpi(inv) },
                                {
                                  label: downloadingId === inv.id ? 'Preparing PDF…' : 'Download PDF',
                                  icon: Download,
                                  disabled: downloadingId === inv.id,
                                  onClick: () => handleDownloadPdf(inv),
                                },
                                { label: 'Edit invoice', icon: Pencil, onClick: () => onEditInvoice(inv) },
                                { divider: true },
                                { label: 'Delete', icon: Trash2, danger: true, onClick: () => onDeleteInvoice(inv.id) },
                              ]}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-4 h-10 flex items-center border-t border-ink-150 text-xs text-ink-500">
              <span className="num">
                {filteredInvoices.length} of {invoices.length} {invoices.length === 1 ? 'invoice' : 'invoices'}
              </span>
            </div>
          </>
        ) : (
          <EmptyState
            icon={FileText}
            title={isFiltered ? 'No matching invoices' : 'No invoices yet'}
            description={
              isFiltered
                ? 'Try a different search term or status filter.'
                : 'Create your first invoice to start tracking payments.'
            }
            action={
              isFiltered ? (
                <Button
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('all');
                  }}
                >
                  Clear filters
                </Button>
              ) : (
                <Button variant="primary" icon={Plus} onClick={onCreateInvoice}>
                  New invoice
                </Button>
              )
            }
          />
        )}
      </Card>
    </div>
  );
};
