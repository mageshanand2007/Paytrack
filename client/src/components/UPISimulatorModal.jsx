import React, { useState, useEffect } from 'react';
import { ArrowLeft, Delete, Lock } from 'lucide-react';
import { Badge, Button, Modal, Spinner, cx } from './ui';
import { PaymentFields, SandboxOutcome, UpiQr, usePaymentForm } from './PaymentForm';
import { TransactionDetails, TransactionOutcome } from './TransactionReceipt';
import { formatCurrency } from '../utils/formatters';
import { simulateUpiPayment } from '../utils/upi';
import { useToast } from '../context/ToastContext';

const KEYPAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'back', '0', 'del'];

export const UPISimulatorModal = ({ isOpen, onClose, invoices = [], initialInvoice = null, onPaymentSuccess }) => {
  const toast = useToast();
  const form = usePaymentForm({ invoices, active: isOpen });

  // Flow: DETAILS -> PIN_INPUT -> PROCESSING -> RESULT
  const [step, setStep] = useState('DETAILS');
  const [pin, setPin] = useState('');
  const [transactionResult, setTransactionResult] = useState(null);

  // Reset only when the modal opens (or is re-targeted) — not when the invoice list refreshes
  // after a payment, which would otherwise wipe the result screen.
  useEffect(() => {
    if (!isOpen) return;
    form.reset(initialInvoice);
    setStep('DETAILS');
    setPin('');
    setTransactionResult(null);
  }, [isOpen, initialInvoice]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!isOpen) return null;

  const handleProceedToPin = (e) => {
    e?.preventDefault();
    const error = form.validate();
    if (error) return toast.error(error.title, error.message);
    setStep('PIN_INPUT');
  };

  const handleKey = (key) => {
    if (key === 'back') return setStep('DETAILS');
    if (key === 'del') return setPin((p) => p.slice(0, -1));
    setPin((p) => (p.length < 6 ? p + key : p));
  };

  const executePayment = async () => {
    setStep('PROCESSING');
    try {
      await new Promise((r) => setTimeout(r, 1200)); // simulated bank latency
      const result = await simulateUpiPayment(form.buildPayload());
      setTransactionResult(result);
      setStep('RESULT');

      if (result.transaction.status === 'SUCCESS') {
        toast.success('Payment succeeded', `${formatCurrency(form.amount)} via ${form.paymentApp}. UTR ${result.transaction.utr_number}`);
        onPaymentSuccess?.(result);
      } else {
        toast.error('Payment declined', result.transaction.failure_reason || 'UPI transaction failed');
      }
    } catch (err) {
      console.error(err);
      toast.error('Payment error', err.message);
      setStep('DETAILS');
    }
  };

  const startOver = () => {
    setStep('DETAILS');
    setPin('');
  };

  const footers = {
    DETAILS: (
      <>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={handleProceedToPin}>
          Continue · {formatCurrency(form.amount || 0)}
        </Button>
      </>
    ),
    PIN_INPUT: (
      <>
        <Button icon={ArrowLeft} variant="ghost" className="mr-auto" onClick={() => setStep('DETAILS')}>
          Back
        </Button>
        <Button variant="primary" disabled={pin.length < 4} onClick={executePayment}>
          Authorize payment
        </Button>
      </>
    ),
    PROCESSING: null,
    RESULT:
      transactionResult?.transaction.status === 'SUCCESS' ? (
        <>
          <Button onClick={startOver}>New payment</Button>
          <Button variant="primary" onClick={onClose}>
            Done
          </Button>
        </>
      ) : (
        <>
          <Button onClick={onClose}>Close</Button>
          <Button variant="primary" onClick={startOver}>
            Try again
          </Button>
        </>
      ),
  };

  return (
    <Modal
      open={isOpen}
      onClose={step === 'PROCESSING' ? undefined : onClose}
      size={step === 'DETAILS' ? 'lg' : 'sm'}
      title={
        <span className="flex items-center gap-2">
          Collect payment <Badge tone="caution">Sandbox</Badge>
        </span>
      }
      description="UPI collection via the PayTrack test switch."
      footer={footers[step]}
    >
      {step === 'DETAILS' && (
        <form onSubmit={handleProceedToPin} className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_216px] gap-6">
          <div className="space-y-5 min-w-0">
            <PaymentFields form={form} invoices={invoices} />
            <SandboxOutcome form={form} />
          </div>
          <div className="hidden md:flex rounded-lg bg-ink-50 border border-ink-150 p-4 items-start justify-center">
            <UpiQr form={form} />
          </div>
          <button type="submit" className="hidden" tabIndex={-1} aria-hidden="true" />
        </form>
      )}

      {step === 'PIN_INPUT' && (
        <div className="flex flex-col items-center">
          <div className="w-full rounded-lg border border-ink-200 divide-y divide-ink-150 text-13">
            <div className="flex justify-between px-4 py-2.5">
              <span className="text-ink-500">Paying</span>
              <span className="font-mono text-xs text-ink-900 truncate ml-4">{form.payeeUpiId}</span>
            </div>
            <div className="flex justify-between px-4 py-2.5">
              <span className="text-ink-500">Amount</span>
              <span className="num font-semibold text-ink-900">{formatCurrency(form.amount)}</span>
            </div>
          </div>

          <p className="mt-6 flex items-center gap-1.5 text-13 text-ink-700">
            <Lock className="w-3.5 h-3.5 text-ink-400" />
            Enter UPI PIN for <span className="font-mono text-xs">{form.payerUpiId}</span>
          </p>

          <div className="flex gap-3 my-5" aria-label={`${pin.length} digits entered`}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <span
                key={i}
                className={cx(
                  'w-2.5 h-2.5 rounded-full transition-colors',
                  pin.length > i ? 'bg-ink-900' : 'bg-ink-200'
                )}
              />
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 w-full max-w-[240px]">
            {KEYPAD.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => handleKey(key)}
                aria-label={key === 'del' ? 'Delete digit' : key === 'back' ? 'Back' : key}
                className={cx(
                  'h-11 rounded-lg text-base font-medium transition-colors active:bg-ink-200',
                  key === 'back' || key === 'del'
                    ? 'text-ink-500 hover:bg-ink-100 text-xs'
                    : 'num bg-ink-50 border border-ink-150 text-ink-900 hover:bg-ink-100'
                )}
              >
                {key === 'del' ? <Delete className="w-4 h-4 mx-auto" /> : key === 'back' ? 'Edit' : key}
              </button>
            ))}
          </div>
          <p className="mt-4 text-2xs text-ink-400">Any 4–6 digits work in the sandbox.</p>
        </div>
      )}

      {step === 'PROCESSING' && (
        <div className="py-12 flex flex-col items-center text-center">
          <Spinner className="w-6 h-6 text-ink-500" />
          <p className="mt-4 text-sm font-medium text-ink-900">Authorizing payment</p>
          <p className="mt-1 text-13 text-ink-500">Contacting the payer’s bank…</p>
        </div>
      )}

      {step === 'RESULT' && transactionResult && (
        <div>
          <TransactionOutcome transaction={transactionResult.transaction} compact />
          <div className="mt-3">
            <TransactionDetails
              transaction={transactionResult.transaction}
              invoice={transactionResult.invoice}
              onCopied={() => toast.info('Copied', 'Copied to clipboard')}
            />
          </div>
        </div>
      )}
    </Modal>
  );
};
