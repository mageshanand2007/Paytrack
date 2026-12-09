import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';
import { useToast } from './ToastContext';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [invoices, setInvoices] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Modal & Drawer states
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);

  const [isSimulatorModalOpen, setIsSimulatorModalOpen] = useState(false);
  const [simulatorTargetInvoice, setSimulatorTargetInvoice] = useState(null);
  const [simulatorDefaultAmount, setSimulatorDefaultAmount] = useState('');

  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
  const [detailInvoice, setDetailInvoice] = useState(null);

  const [receiptData, setReceiptData] = useState(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

  // Fetch all core data
  const refreshData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [dashRes, invRes, txnRes] = await Promise.all([
        api.getDashboard(),
        api.getInvoices(),
        api.getTransactions()
      ]);

      if (dashRes.success) setDashboardData(dashRes.data);
      if (invRes.success) setInvoices(invRes.data);
      if (txnRes.success) setTransactions(txnRes.data);
    } catch (err) {
      console.error('Failed to load application data:', err);
      toast.error('Sync Error', 'Failed to retrieve live data from server.');
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Modal Handlers
  const openCreateInvoice = () => {
    setEditingInvoice(null);
    setIsInvoiceModalOpen(true);
  };

  const openEditInvoice = (invoice) => {
    setEditingInvoice(invoice);
    setIsInvoiceModalOpen(true);
  };

  const closeInvoiceModal = () => {
    setIsInvoiceModalOpen(false);
    setEditingInvoice(null);
  };

  const openUpiSimulator = (invoice = null, amount = '') => {
    setSimulatorTargetInvoice(invoice);
    setSimulatorDefaultAmount(amount || (invoice ? invoice.balance_due : ''));
    setIsSimulatorModalOpen(true);
  };

  const closeUpiSimulator = () => {
    setIsSimulatorModalOpen(false);
    setSimulatorTargetInvoice(null);
    setSimulatorDefaultAmount('');
  };

  const openDetailDrawer = async (invoice) => {
    try {
      const res = await api.getInvoiceById(invoice.id);
      if (res.success) {
        setDetailInvoice(res.data);
      } else {
        setDetailInvoice(invoice);
      }
    } catch {
      setDetailInvoice(invoice);
    }
    setIsDetailDrawerOpen(true);
  };

  const closeDetailDrawer = () => {
    setIsDetailDrawerOpen(false);
    setDetailInvoice(null);
  };

  const showReceipt = (txn) => {
    setReceiptData(txn);
    setIsReceiptModalOpen(true);
  };

  const closeReceipt = () => {
    setIsReceiptModalOpen(false);
    setReceiptData(null);
  };

  const deleteInvoice = async (id, invoiceNumber) => {
    if (!window.confirm(`Are you sure you want to delete invoice ${invoiceNumber || id}? This cannot be undone.`)) {
      return;
    }
    try {
      await api.deleteInvoice(id);
      toast.success('Invoice Deleted', `Invoice ${invoiceNumber || id} was removed.`);
      if (detailInvoice && detailInvoice.id === id) {
        closeDetailDrawer();
      }
      refreshData();
    } catch (err) {
      toast.error('Delete Failed', err.message || 'Unable to delete invoice.');
    }
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        invoices,
        transactions,
        dashboardData,
        isLoading,
        refreshData,

        // Modals
        isInvoiceModalOpen,
        editingInvoice,
        openCreateInvoice,
        openEditInvoice,
        closeInvoiceModal,

        isSimulatorModalOpen,
        simulatorTargetInvoice,
        simulatorDefaultAmount,
        openUpiSimulator,
        closeUpiSimulator,

        isDetailDrawerOpen,
        detailInvoice,
        openDetailDrawer,
        closeDetailDrawer,

        isReceiptModalOpen,
        receiptData,
        showReceipt,
        closeReceipt,

        deleteInvoice
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
