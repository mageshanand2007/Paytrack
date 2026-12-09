import React from 'react';
import { X, CheckCircle2, AlertCircle, Copy, Check, Printer, ShieldCheck, Smartphone } from 'lucide-react';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

export const ReceiptModal = ({ isOpen, onClose, transaction }) => {
  const toast = useToast();
  const [copiedUtr, setCopiedUtr] = React.useState(false);

  if (!isOpen || !transaction) return null;

  const isSuccess = transaction.status === 'SUCCESS';

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied', `${label} copied to clipboard`);
    if (label === 'UTR Number') {
      setCopiedUtr(true);
      setTimeout(() => setCopiedUtr(false), 2000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-modal w-full max-w-md border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Receipt Header */}
        <div className={`p-6 text-center text-white relative ${
          isSuccess ? 'bg-gradient-to-br from-emerald-600 to-emerald-700' : 'bg-gradient-to-br from-rose-600 to-rose-700'
        }`}>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center mx-auto mb-3 shadow-inner">
            {isSuccess ? (
              <CheckCircle2 className="w-8 h-8 text-white" />
            ) : (
              <AlertCircle className="w-8 h-8 text-white" />
            )}
          </div>

          <h3 className="text-xl font-bold tracking-tight">
            {isSuccess ? 'Payment Successful' : 'Payment Failed'}
          </h3>
          <p className="text-xs text-white/80 mt-0.5 font-mono">
            NPCI UPI Settlement Receipt
          </p>

          <div className="mt-4 pt-3 border-t border-white/20">
            <span className="text-2xl font-bold font-mono tracking-tight">
              {formatCurrency(transaction.amount)}
            </span>
          </div>
        </div>

        {/* Receipt Details */}
        <div className="p-6 space-y-4 text-xs">
          {/* UTR Pill */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                UPI Reference ID (UTR)
              </span>
              <p className="font-mono font-bold text-slate-900 text-sm tracking-wide">
                {transaction.utr_number || 'N/A'}
              </p>
            </div>
            {transaction.utr_number && (
              <button
                onClick={() => copyToClipboard(transaction.utr_number, 'UTR Number')}
                className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-lg transition-colors"
                title="Copy UTR"
              >
                {copiedUtr ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            )}
          </div>

          {/* Key-Value Breakdown */}
          <div className="space-y-2.5 divide-y divide-slate-100">
            <div className="flex justify-between pt-1">
              <span className="text-slate-500">Transaction ID</span>
              <span className="font-mono font-semibold text-slate-800">{transaction.transaction_id}</span>
            </div>

            <div className="flex justify-between pt-2">
              <span className="text-slate-500">Invoice Ref</span>
              <span className="font-mono font-semibold text-indigo-700">{transaction.invoice_number || 'Direct Payment'}</span>
            </div>

            <div className="flex justify-between pt-2">
              <span className="text-slate-500">Payer VPA</span>
              <span className="font-mono font-medium text-slate-800">{transaction.payer_upi_id}</span>
            </div>

            <div className="flex justify-between pt-2">
              <span className="text-slate-500">Payee VPA</span>
              <span className="font-mono font-medium text-slate-800">{transaction.payee_upi_id}</span>
            </div>

            <div className="flex justify-between pt-2">
              <span className="text-slate-500">Payment App</span>
              <span className="font-medium text-slate-800">{transaction.payment_app || 'UPI App'}</span>
            </div>

            <div className="flex justify-between pt-2">
              <span className="text-slate-500">Timestamp</span>
              <span className="text-slate-700">{formatDateTime(transaction.created_at)}</span>
            </div>

            {!isSuccess && transaction.failure_reason && (
              <div className="pt-2 text-rose-600 bg-rose-50/50 p-2.5 rounded-lg border border-rose-100">
                <span className="font-semibold block mb-0.5">Failure Reason:</span>
                <span className="text-[11px] leading-relaxed">{transaction.failure_reason}</span>
              </div>
            )}
          </div>

          {/* NPCI Trust Footer */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>NPCI Unified Payments Certified</span>
            </div>
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-semibold"
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </button>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
