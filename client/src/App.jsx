import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Menu, RotateCw } from 'lucide-react';
import { Sidebar, NAV_SECTIONS } from './components/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { InvoicesPage } from './pages/InvoicesPage';
import { CustomersPage } from './pages/CustomersPage';
import { PaymentsPage } from './pages/PaymentsPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { InvoiceModal } from './components/InvoiceModal';
import { InvoiceDrawer } from './components/InvoiceDrawer';
import { UPISimulatorModal } from './components/UPISimulatorModal';
import { ConfirmDialog, IconButton, Spinner, cx } from './components/ui';
import { useToast } from './context/ToastContext';
import { api } from './api/client';

const PAGE_LABELS = Object.fromEntries(
  NAV_SECTIONS.flatMap((s) => s.items).map((item) => [item.id, item.label])
);

export const App = () => {
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Core data
  const [dashboardData, setDashboardData] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [dbStatus, setDbStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Overlays
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [selectedInvoiceForDrawer, setSelectedInvoiceForDrawer] = useState(null);
  const [isUpiModalOpen, setIsUpiModalOpen] = useState(false);
  const [upiModalTargetInvoice, setUpiModalTargetInvoice] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(
    async (silent = false) => {
      if (!silent) setIsRefreshing(true);
      try {
        const [dashRes, invRes, txnRes, healthRes] = await Promise.all([
          api.getDashboard().catch(() => ({ data: null })),
          api.getInvoices().catch(() => ({ data: [] })),
          api.getTransactions().catch(() => ({ data: [] })),
          fetch('/api/health')
            .then((r) => r.json())
            .catch(() => ({ status: 'local', supabaseConnected: false })),
        ]);

        if (dashRes?.data) setDashboardData(dashRes.data);
        if (invRes?.data) setInvoices(invRes.data);
        if (txnRes?.data) setTransactions(txnRes.data);
        setDbStatus(healthRes);

        // Keep the open drawer in sync with fresh data
        setSelectedInvoiceForDrawer((current) => {
          if (!current) return current;
          return invRes?.data?.find((i) => i.id === current.id) || current;
        });
      } catch (err) {
        console.error('Failed to load application data:', err);
        toast.error('Connection error', 'Could not sync with the PayTrack server.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    loadData();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const navigate = (tab) => {
    setActiveTab(tab);
    setIsMobileNavOpen(false);
  };

  /* Invoice handlers */
  const handleOpenCreateInvoice = () => {
    setEditingInvoice(null);
    setIsInvoiceModalOpen(true);
  };

  const handleOpenEditInvoice = (invoice) => {
    setEditingInvoice(invoice);
    setIsInvoiceModalOpen(true);
  };

  const handleCloseInvoiceModal = () => {
    setIsInvoiceModalOpen(false);
    setEditingInvoice(null);
  };

  const handleSaveInvoice = async (invoiceData) => {
    try {
      if (editingInvoice) {
        await api.updateInvoice(editingInvoice.id, invoiceData);
        toast.success('Invoice updated', `${invoiceData.invoice_number} has been saved.`);
      } else {
        await api.createInvoice(invoiceData);
        toast.success('Invoice created', `${invoiceData.invoice_number} is ready to send.`);
      }
      await loadData(true);
      handleCloseInvoiceModal();
    } catch (err) {
      console.error(err);
      toast.error('Could not save invoice', err.message || 'Please try again.');
      throw err;
    }
  };

  const requestDeleteInvoice = (invoiceId) => {
    const invoice = invoices.find((i) => i.id === invoiceId) || selectedInvoiceForDrawer;
    setPendingDelete({ id: invoiceId, number: invoice?.invoice_number });
  };

  const confirmDeleteInvoice = async () => {
    if (!pendingDelete) return;
    const invoiceId = pendingDelete.id;
    try {
      setIsDeleting(true);
      await api.deleteInvoice(invoiceId);
      toast.success('Invoice deleted', `${pendingDelete.number || 'Invoice'} was removed.`);
      if (selectedInvoiceForDrawer?.id === invoiceId) setSelectedInvoiceForDrawer(null);
      setPendingDelete(null);
      await loadData(true);
    } catch (err) {
      console.error(err);
      toast.error('Could not delete invoice', err.message || 'Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  /* Payment handlers */
  const handleOpenUpiSimulator = (targetInvoice = null) => {
    setUpiModalTargetInvoice(targetInvoice);
    setIsUpiModalOpen(true);
  };

  const handlePaymentSuccess = async () => {
    await loadData(true);
  };

  const drawerTransactions = useMemo(
    () =>
      selectedInvoiceForDrawer
        ? transactions.filter((t) => t.invoice_id === selectedInvoiceForDrawer.id)
        : [],
    [transactions, selectedInvoiceForDrawer]
  );

  const pageProps = {
    invoices,
    transactions,
    onSelectInvoice: (inv) => setSelectedInvoiceForDrawer(inv),
    onCreateInvoice: handleOpenCreateInvoice,
    onOpenUpiSimulator: (inv) => handleOpenUpiSimulator(inv),
  };

  return (
    <div className="flex h-screen bg-canvas text-ink-900 overflow-hidden">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={navigate}
        dbStatus={dbStatus}
        isMobileOpen={isMobileNavOpen}
        onCloseMobile={() => setIsMobileNavOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-[52px] shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 bg-canvas border-b border-ink-200 lg:border-b-0">
          <div className="flex items-center gap-2 min-w-0">
            <IconButton
              icon={Menu}
              label="Open navigation"
              className="lg:hidden -ml-1.5"
              onClick={() => setIsMobileNavOpen(true)}
            />
            <nav className="flex items-center gap-1.5 text-13 min-w-0" aria-label="Breadcrumb">
              <span className="text-ink-400 hidden sm:inline">PayTrack</span>
              <span className="text-ink-300 hidden sm:inline">/</span>
              <span className="font-medium text-ink-800 truncate">{PAGE_LABELS[activeTab]}</span>
            </nav>
          </div>
          <IconButton
            icon={RotateCw}
            label="Refresh data"
            onClick={() => loadData(false)}
            disabled={isRefreshing}
            className={cx(isRefreshing && '[&>svg]:animate-spin')}
          />
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 lg:pt-2 pb-16">
            {isLoading ? (
              <div className="h-[60vh] flex items-center justify-center gap-2.5 text-13 text-ink-500">
                <Spinner />
                Loading your workspace…
              </div>
            ) : (
              <>
                {activeTab === 'dashboard' && (
                  <Dashboard {...pageProps} dashboardData={dashboardData} onNavigateTab={navigate} />
                )}
                {activeTab === 'invoices' && (
                  <InvoicesPage
                    {...pageProps}
                    onEditInvoice={handleOpenEditInvoice}
                    onDeleteInvoice={requestDeleteInvoice}
                    onPayUpi={(inv) => handleOpenUpiSimulator(inv)}
                  />
                )}
                {activeTab === 'customers' && <CustomersPage {...pageProps} />}
                {activeTab === 'payments' && (
                  <PaymentsPage {...pageProps} onPaymentSuccess={handlePaymentSuccess} />
                )}
                {activeTab === 'transactions' && <TransactionsPage {...pageProps} />}
              </>
            )}
          </div>
        </main>
      </div>

      <InvoiceModal
        isOpen={isInvoiceModalOpen}
        onClose={handleCloseInvoiceModal}
        onSubmit={handleSaveInvoice}
        initialData={editingInvoice}
        existingNumbers={invoices.map((inv) => inv.invoice_number)}
      />

      <InvoiceDrawer
        invoice={selectedInvoiceForDrawer}
        transactions={drawerTransactions}
        onClose={() => setSelectedInvoiceForDrawer(null)}
        onEdit={(inv) => {
          setSelectedInvoiceForDrawer(null);
          handleOpenEditInvoice(inv);
        }}
        onDelete={requestDeleteInvoice}
        onPayUpi={(inv) => handleOpenUpiSimulator(inv)}
      />

      <UPISimulatorModal
        isOpen={isUpiModalOpen}
        onClose={() => {
          setIsUpiModalOpen(false);
          setUpiModalTargetInvoice(null);
        }}
        invoices={invoices}
        initialInvoice={upiModalTargetInvoice}
        onPaymentSuccess={handlePaymentSuccess}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete invoice?"
        message={
          <>
            <span className="font-medium text-ink-900">{pendingDelete?.number}</span> will be permanently
            removed. Linked transactions stay in your records. This can’t be undone.
          </>
        }
        confirmLabel="Delete invoice"
        loading={isDeleting}
        onConfirm={confirmDeleteInvoice}
        onCancel={() => !isDeleting && setPendingDelete(null)}
      />
    </div>
  );
};
