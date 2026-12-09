import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const ICONS = {
  success: <CheckCircle2 className="w-4 h-4 text-positive-600" strokeWidth={2} />,
  error: <AlertCircle className="w-4 h-4 text-negative-600" strokeWidth={2} />,
  info: <Info className="w-4 h-4 text-accent-600" strokeWidth={2} />,
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ type = 'info', title, message, duration = 4000 }) => {
      const id = `toast-${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev, { id, type, title, message }]);
      if (duration > 0) setTimeout(() => removeToast(id), duration);
    },
    [removeToast]
  );

  // Stable identity so consumers can safely list `toast` in hook dependencies.
  const toast = useMemo(
    () => ({
      success: (title, message) => addToast({ type: 'success', title, message }),
      error: (title, message) => addToast({ type: 'error', title, message }),
      info: (title, message) => addToast({ type: 'info', title, message }),
    }),
    [addToast]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className="pointer-events-auto flex items-start gap-3 pl-3.5 pr-2 py-3 rounded-lg bg-white border border-ink-200 shadow-pop animate-rise-in"
          >
            <div className="mt-0.5 shrink-0">{ICONS[t.type]}</div>
            <div className="flex-1 min-w-0">
              {t.title && <p className="text-13 font-medium text-ink-900">{t.title}</p>}
              {t.message && <p className="text-xs text-ink-500 mt-0.5 break-words">{t.message}</p>}
            </div>
            <button
              onClick={() => removeToast(t.id)}
              className="shrink-0 w-6 h-6 inline-flex items-center justify-center rounded text-ink-400 hover:text-ink-700 hover:bg-ink-100"
              aria-label="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider');
  return context;
};
