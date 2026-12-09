import React, { useMemo, useState } from 'react';
import { Plus, Users, X, ChevronRight } from 'lucide-react';
import {
  Button,
  Card,
  Drawer,
  EmptyState,
  IconButton,
  KeyValue,
  PageHeader,
  SearchInput,
  SectionLabel,
  Select,
  cx,
  th,
  td,
} from '../components/ui';
import { StatusBadge } from '../components/StatusBadge';
import { formatCurrency, formatDate, getInitials } from '../utils/formatters';

const num = (v) => parseFloat(v) || 0;

/** Group invoices into customers, keyed by billing email (falls back to name). */
const buildCustomers = (invoices) => {
  const map = new Map();
  invoices.forEach((inv) => {
    const key = (inv.client_email || inv.client_name || '').trim().toLowerCase();
    if (!key) return;
    if (!map.has(key)) {
      map.set(key, { key, invoices: [], billed: 0, paid: 0, outstanding: 0, lastInvoiceDate: null, latest: inv });
    }
    const c = map.get(key);
    c.invoices.push(inv);
    c.billed += num(inv.total_amount);
    c.paid += num(inv.paid_amount);
    c.outstanding += num(inv.balance_due ?? (inv.status === 'Paid' ? 0 : inv.total_amount));
    const d = inv.issue_date || inv.created_at;
    if (!c.lastInvoiceDate || d > c.lastInvoiceDate) {
      c.lastInvoiceDate = d;
      c.latest = inv; // use the most recent invoice for contact details
    }
  });
  return [...map.values()].map((c) => ({
    ...c,
    name: c.latest.client_name,
    email: c.latest.client_email,
    phone: c.latest.client_phone,
    gstin: c.latest.client_gstin,
    address: c.latest.client_address,
    openCount: c.invoices.filter((i) => i.status !== 'Paid').length,
  }));
};

const SORTS = {
  outstanding: { label: 'Outstanding balance', fn: (a, b) => b.outstanding - a.outstanding },
  billed: { label: 'Total billed', fn: (a, b) => b.billed - a.billed },
  recent: { label: 'Most recent invoice', fn: (a, b) => String(b.lastInvoiceDate).localeCompare(String(a.lastInvoiceDate)) },
  name: { label: 'Name', fn: (a, b) => a.name.localeCompare(b.name) },
};

const Avatar = ({ name, size = 'md' }) => (
  <span
    className={cx(
      'shrink-0 inline-flex items-center justify-center rounded-md bg-ink-100 text-ink-600 font-semibold border border-ink-200',
      size === 'lg' ? 'w-10 h-10 text-sm' : 'w-7 h-7 text-2xs'
    )}
  >
    {getInitials(name)}
  </span>
);

export const CustomersPage = ({ invoices = [], onSelectInvoice, onCreateInvoice }) => {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('outstanding');
  const [selectedKey, setSelectedKey] = useState(null);

  const customers = useMemo(() => buildCustomers(invoices), [invoices]);
  const selected = customers.find((c) => c.key === selectedKey) || null;

  const q = search.toLowerCase().trim();
  const visible = customers
    .filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.gstin || '').toLowerCase().includes(q)
    )
    .sort(SORTS[sort].fn);

  const drawerHeader = selected && (
    <div className="px-6 pt-5 pb-5 border-b border-ink-150">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar name={selected.name} size="lg" />
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-ink-900 truncate">{selected.name}</h2>
            <p className="text-13 text-ink-500 truncate">{selected.email}</p>
          </div>
        </div>
        <IconButton icon={X} label="Close" onClick={() => setSelectedKey(null)} className="-mr-2" />
      </div>
      <div className="grid grid-cols-3 gap-px mt-5 rounded-lg border border-ink-200 bg-ink-200 overflow-hidden">
        {[
          ['Billed', selected.billed],
          ['Paid', selected.paid],
          ['Outstanding', selected.outstanding],
        ].map(([label, value]) => (
          <div key={label} className="bg-white px-3 py-2.5">
            <p className="text-xs text-ink-500">{label}</p>
            <p className="num mt-0.5 text-13 font-semibold text-ink-900 truncate">{formatCurrency(value)}</p>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      <PageHeader
        title="Customers"
        description="Everyone you’ve billed, built from your invoices."
        actions={
          <Button variant="primary" icon={Plus} onClick={onCreateInvoice}>
            New invoice
          </Button>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search name, email or GSTIN" className="w-full sm:w-80" />
        <div className="flex items-center gap-2">
          <span className="text-xs text-ink-500 whitespace-nowrap">Sort by</span>
          <Select value={sort} onChange={(e) => setSort(e.target.value)} className="h-8 text-xs w-48">
            {Object.entries(SORTS).map(([id, s]) => (
              <option key={id} value={id}>
                {s.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <Card className="overflow-hidden">
        {visible.length === 0 ? (
          <EmptyState
            icon={Users}
            title={customers.length === 0 ? 'No customers yet' : 'No matching customers'}
            description={
              customers.length === 0
                ? 'Customers appear here once you create an invoice for them.'
                : 'Try a different search term.'
            }
            action={
              customers.length === 0 && (
                <Button variant="primary" icon={Plus} onClick={onCreateInvoice}>
                  New invoice
                </Button>
              )
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px]">
                <thead>
                  <tr>
                    <th className={th}>Customer</th>
                    <th className={th}>GSTIN</th>
                    <th className={cx(th, 'text-right')}>Invoices</th>
                    <th className={cx(th, 'text-right')}>Total billed</th>
                    <th className={cx(th, 'text-right')}>Outstanding</th>
                    <th className={th}>Last invoice</th>
                    <th className={cx(th, 'w-10')} />
                  </tr>
                </thead>
                <tbody>
                  {visible.map((c) => (
                    <tr
                      key={c.key}
                      onClick={() => setSelectedKey(c.key)}
                      className="group cursor-pointer hover:bg-ink-50 transition-colors [&:last-child>td]:border-b-0"
                    >
                      <td className={cx(td, 'max-w-[280px]')}>
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar name={c.name} />
                          <div className="min-w-0">
                            <p className="font-medium text-ink-900 truncate">{c.name}</p>
                            <p className="text-xs text-ink-500 truncate">{c.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className={td}>
                        {c.gstin ? <span className="font-mono text-xs">{c.gstin}</span> : <span className="text-ink-400">—</span>}
                      </td>
                      <td className={cx(td, 'text-right num')}>
                        {c.invoices.length}
                        {c.openCount > 0 && <span className="text-xs text-ink-400"> · {c.openCount} open</span>}
                      </td>
                      <td className={cx(td, 'text-right num text-ink-900 whitespace-nowrap')}>{formatCurrency(c.billed)}</td>
                      <td
                        className={cx(
                          td,
                          'text-right num whitespace-nowrap',
                          c.outstanding > 0 ? 'font-medium text-ink-900' : 'text-ink-400'
                        )}
                      >
                        {formatCurrency(c.outstanding)}
                      </td>
                      <td className={cx(td, 'whitespace-nowrap text-ink-500')}>{formatDate(c.lastInvoiceDate)}</td>
                      <td className={cx(td, 'pr-3 text-ink-300 group-hover:text-ink-500')}>
                        <ChevronRight className="w-4 h-4" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 h-10 flex items-center border-t border-ink-150 text-xs text-ink-500">
              <span className="num">
                {visible.length} of {customers.length} customers
              </span>
            </div>
          </>
        )}
      </Card>

      <Drawer open={Boolean(selected)} onClose={() => setSelectedKey(null)} header={drawerHeader} width="max-w-lg">
        {selected && (
          <div className="px-6 py-6 space-y-8">
            <section>
              <SectionLabel className="mb-1">Billing details</SectionLabel>
              <div className="divide-y divide-ink-150">
                <KeyValue label="Email">{selected.email || '—'}</KeyValue>
                <KeyValue label="Phone">{selected.phone || '—'}</KeyValue>
                <KeyValue label="GSTIN" mono={!!selected.gstin}>
                  {selected.gstin || '—'}
                </KeyValue>
                <KeyValue label="Address">{selected.address || '—'}</KeyValue>
              </div>
            </section>

            <section>
              <SectionLabel className="mb-3">Invoices · {selected.invoices.length}</SectionLabel>
              <ul className="border border-ink-200 rounded-lg overflow-hidden">
                {[...selected.invoices]
                  .sort((a, b) => String(b.issue_date).localeCompare(String(a.issue_date)))
                  .map((inv) => (
                    <li key={inv.id}>
                      <button
                        onClick={() => {
                          setSelectedKey(null);
                          onSelectInvoice(inv);
                        }}
                        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left border-b border-ink-150 last:border-0 hover:bg-ink-50 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-xs font-medium text-ink-900">{inv.invoice_number}</p>
                          <p className="text-xs text-ink-500 mt-0.5">Issued {formatDate(inv.issue_date)}</p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <StatusBadge status={inv.status} />
                          <span className="num text-13 font-medium text-ink-900 w-[110px] text-right">
                            {formatCurrency(inv.total_amount)}
                          </span>
                        </div>
                      </button>
                    </li>
                  ))}
              </ul>
            </section>
          </div>
        )}
      </Drawer>
    </div>
  );
};
