import React from 'react';
import { Plus, QrCode, ArrowRight, FileText, ArrowLeftRight } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Button, Card, CardHeader, EmptyState, Metric, MetricGrid, cx, th, td } from '../components/ui';
import { StatusBadge } from '../components/StatusBadge';
import { formatCurrency, formatCompactCurrency, formatDate, formatDateTime } from '../utils/formatters';

const CHART_COLORS = { invoiced: '#CDD3DB', collected: '#2E57C4' };

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-ink-200 rounded-lg shadow-pop px-3 py-2.5 text-xs min-w-[180px]">
      <p className="font-medium text-ink-900 mb-1.5">{label}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-ink-500">
            <span className="w-2 h-2 rounded-sm" style={{ background: CHART_COLORS[p.dataKey] }} />
            {p.name}
          </span>
          <span className="num font-medium text-ink-900">{formatCurrency(p.value)}</span>
        </div>
      ))}
    </div>
  );
};

const LinkButton = ({ onClick, children }) => (
  <button
    onClick={onClick}
    className="inline-flex items-center gap-1 text-xs font-medium text-ink-600 hover:text-ink-900 transition-colors"
  >
    {children}
    <ArrowRight className="w-3 h-3" />
  </button>
);

export const Dashboard = ({
  dashboardData,
  invoices = [],
  transactions = [],
  onSelectInvoice,
  onCreateInvoice,
  onOpenUpiSimulator,
  onNavigateTab,
}) => {
  const metrics = dashboardData?.metrics || {
    totalRevenue: 0,
    outstandingBalance: 0,
    totalInvoiced: 0,
    invoiceCounts: { total: 0, paid: 0, unpaid: 0, partial: 0, overdue: 0 },
    collectionRate: 0,
  };
  const counts = metrics.invoiceCounts;
  const openCount = counts.unpaid + counts.partial + (counts.overdue || 0);
  const monthlyTrends = dashboardData?.monthlyTrends || [];
  const recentTransactions = transactions.slice(0, 6);
  const recentInvoices = invoices.slice(0, 6);

  const statusRows = [
    { key: 'paid', label: 'Paid', count: counts.paid, color: 'bg-positive-500' },
    { key: 'partial', label: 'Partially paid', count: counts.partial, color: 'bg-caution-500' },
    { key: 'unpaid', label: 'Unpaid', count: counts.unpaid, color: 'bg-ink-300' },
    { key: 'overdue', label: 'Overdue', count: counts.overdue || 0, color: 'bg-negative-500' },
  ];
  const statusTotal = counts.total || 1;

  const today = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-6">
        <div>
          <p className="text-xs text-ink-500">{today}</p>
          <h1 className="mt-0.5 text-[22px] leading-7 font-semibold tracking-[-0.01em] text-ink-900">Dashboard</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button icon={QrCode} onClick={() => onOpenUpiSimulator()}>
            Collect payment
          </Button>
          <Button variant="primary" icon={Plus} onClick={onCreateInvoice}>
            New invoice
          </Button>
        </div>
      </div>

      {/* Key figures */}
      <MetricGrid>
        <Metric
          label="Collected"
          value={formatCurrency(metrics.totalRevenue)}
          footnote="Settled via UPI"
        />
        <Metric
          label="Outstanding"
          value={formatCurrency(metrics.outstandingBalance)}
          footnote={`${openCount} open ${openCount === 1 ? 'invoice' : 'invoices'}`}
        />
        <Metric
          label="Total invoiced"
          value={formatCurrency(metrics.totalInvoiced)}
          footnote={`${counts.total} ${counts.total === 1 ? 'invoice' : 'invoices'} issued`}
        />
        <Metric label="Collection rate" value={`${metrics.collectionRate}%`}>
          <div className="mt-2.5 h-1.5 rounded-full bg-ink-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-accent-600 transition-[width] duration-500"
              style={{ width: `${Math.min(100, metrics.collectionRate)}%` }}
            />
          </div>
        </Metric>
      </MetricGrid>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
        {/* Invoiced vs collected */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Invoiced vs collected"
            description="Last 6 months"
            action={
              <div className="flex items-center gap-4 text-xs text-ink-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-sm" style={{ background: CHART_COLORS.invoiced }} />
                  Invoiced
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-sm" style={{ background: CHART_COLORS.collected }} />
                  Collected
                </span>
              </div>
            }
          />
          <div className="h-[248px] px-2 pb-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrends} margin={{ top: 8, right: 16, left: 4, bottom: 0 }} barGap={3}>
                <CartesianGrid vertical={false} stroke="#EAEDF1" />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: '#6B7585' }}
                  tickFormatter={(m) => String(m).split(' ')[0]}
                  dy={6}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  tick={{ fontSize: 11, fill: '#6B7585' }}
                  tickFormatter={(v) => (v === 0 ? '₹0' : formatCompactCurrency(v))}
                />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: '#F1F3F6' }} />
                <Bar dataKey="invoiced" name="Invoiced" fill={CHART_COLORS.invoiced} radius={[3, 3, 0, 0]} maxBarSize={22} />
                <Bar dataKey="collected" name="Collected" fill={CHART_COLORS.collected} radius={[3, 3, 0, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Invoice status */}
        <Card className="flex flex-col">
          <CardHeader title="Invoice status" description={`${counts.total} invoices`} />
          <div className="px-5">
            <div className="flex h-2 rounded-full overflow-hidden bg-ink-100 gap-px">
              {statusRows.map(
                (row) =>
                  row.count > 0 && (
                    <div key={row.key} className={row.color} style={{ width: `${(row.count / statusTotal) * 100}%` }} />
                  )
              )}
            </div>
          </div>
          <ul className="px-5 pt-4 pb-2 flex-1">
            {statusRows.map((row) => (
              <li key={row.key} className="flex items-center justify-between py-2 text-13 border-b border-ink-150 last:border-0">
                <span className="flex items-center gap-2.5 text-ink-700">
                  <span className={cx('w-2 h-2 rounded-sm', row.color)} />
                  {row.label}
                </span>
                <span className="flex items-baseline gap-3">
                  <span className="num font-medium text-ink-900">{row.count}</span>
                  <span className="num text-xs text-ink-400 w-9 text-right">
                    {Math.round((row.count / statusTotal) * 100)}%
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <div className="px-5 py-3 border-t border-ink-150 flex items-center justify-end">
            <LinkButton onClick={() => onNavigateTab('invoices')}>View invoices</LinkButton>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 mt-4">
        {/* Recent invoices */}
        <Card className="xl:col-span-3 overflow-hidden">
          <CardHeader
            title="Recent invoices"
            action={<LinkButton onClick={() => onNavigateTab('invoices')}>All invoices</LinkButton>}
          />
          {recentInvoices.length === 0 ? (
            <EmptyState icon={FileText} title="No invoices yet" description="Invoices you create will appear here." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className={th}>Invoice</th>
                    <th className={th}>Customer</th>
                    <th className={th}>Status</th>
                    <th className={cx(th, 'text-right')}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {recentInvoices.map((inv) => (
                    <tr
                      key={inv.id}
                      onClick={() => onSelectInvoice(inv)}
                      className="cursor-pointer hover:bg-ink-50 transition-colors [&:last-child>td]:border-b-0"
                    >
                      <td className={cx(td, 'whitespace-nowrap')}>
                        <span className="font-mono text-xs font-medium text-ink-900">{inv.invoice_number}</span>
                        <p className="text-xs text-ink-400 mt-0.5">Due {formatDate(inv.due_date)}</p>
                      </td>
                      <td className={cx(td, 'max-w-[200px]')}>
                        <p className="truncate text-ink-800">{inv.client_name}</p>
                      </td>
                      <td className={td}>
                        <StatusBadge status={inv.status} />
                      </td>
                      <td className={cx(td, 'text-right num font-medium text-ink-900 whitespace-nowrap')}>
                        {formatCurrency(inv.total_amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Recent transactions */}
        <Card className="xl:col-span-2 overflow-hidden">
          <CardHeader
            title="Recent payments"
            action={<LinkButton onClick={() => onNavigateTab('transactions')}>All transactions</LinkButton>}
          />
          {recentTransactions.length === 0 ? (
            <EmptyState icon={ArrowLeftRight} title="No payments yet" description="UPI payments will appear here." />
          ) : (
            <ul className="border-t border-ink-150">
              {recentTransactions.map((tx) => {
                const failed = tx.status !== 'SUCCESS';
                return (
                  <li key={tx.id} className="flex items-center justify-between gap-3 px-5 py-3 border-b border-ink-150 last:border-0">
                    <div className="min-w-0">
                      <p className="text-13 text-ink-900 truncate font-mono text-xs">{tx.payer_upi_id}</p>
                      <p className="text-xs text-ink-400 mt-0.5 truncate">
                        {tx.invoice_id ? tx.invoice_number : 'Direct payment'} · {formatDateTime(tx.created_at)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={cx('num text-13 font-medium', failed ? 'text-ink-400 line-through' : 'text-ink-900')}>
                        {formatCurrency(tx.amount)}
                      </p>
                      <p className={cx('text-xs mt-0.5', failed ? 'text-negative-600' : 'text-positive-600')}>
                        {failed ? 'Failed' : 'Succeeded'}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
};
