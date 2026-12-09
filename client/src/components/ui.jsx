import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';
import { X, Search, MoreHorizontal, Loader2 } from 'lucide-react';

// Teach tailwind-merge about the custom font sizes so `text-13` isn't mistaken for a colour.
const twMerge = extendTailwindMerge({
  extend: { classGroups: { 'font-size': [{ text: ['13', '2xs'] }] } },
});

export const cx = (...args) => twMerge(clsx(...args));

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

const BUTTON_VARIANTS = {
  primary:
    'bg-ink-900 text-white border border-ink-900 hover:bg-ink-800 hover:border-ink-800 shadow-xs',
  secondary:
    'bg-white text-ink-800 border border-ink-200 hover:bg-ink-50 hover:border-ink-300 shadow-xs',
  ghost: 'bg-transparent text-ink-600 border border-transparent hover:bg-ink-100 hover:text-ink-900',
  danger:
    'bg-negative-600 text-white border border-negative-600 hover:bg-negative-700 hover:border-negative-700 shadow-xs',
  'danger-ghost':
    'bg-transparent text-negative-600 border border-transparent hover:bg-negative-50',
};

const BUTTON_SIZES = {
  sm: 'h-7 px-2.5 text-xs gap-1.5 rounded-md',
  md: 'h-8 px-3 text-13 gap-2 rounded-md',
  lg: 'h-10 px-4 text-sm gap-2 rounded-lg',
};

export const Button = React.forwardRef(
  (
    { variant = 'secondary', size = 'md', icon: Icon, iconRight: IconRight, loading, className, children, type = 'button', disabled, ...props },
    ref
  ) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cx(
        'inline-flex items-center justify-center font-medium whitespace-nowrap select-none transition-colors duration-100 disabled:opacity-50 disabled:pointer-events-none',
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : (
        Icon && <Icon className={size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} strokeWidth={2} />
      )}
      {children}
      {IconRight && <IconRight className="w-3.5 h-3.5" strokeWidth={2} />}
    </button>
  )
);

export const IconButton = ({ icon: Icon, label, className, size = 'md', ...props }) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    className={cx(
      'inline-flex items-center justify-center rounded-md text-ink-500 hover:text-ink-900 hover:bg-ink-100 transition-colors disabled:opacity-40 disabled:pointer-events-none',
      size === 'sm' ? 'w-7 h-7' : 'w-8 h-8',
      className
    )}
    {...props}
  >
    <Icon className="w-4 h-4" strokeWidth={1.75} />
  </button>
);

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

export const PageHeader = ({ title, description, actions, children }) => (
  <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-6">
    <div className="min-w-0">
      <h1 className="text-[22px] leading-7 font-semibold tracking-[-0.01em] text-ink-900">{title}</h1>
      {description && <p className="mt-1 text-13 text-ink-500">{description}</p>}
      {children}
    </div>
    {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
  </div>
);

export const Card = ({ className, children, ...props }) => (
  <div className={cx('bg-white border border-ink-200 rounded-xl shadow-card', className)} {...props}>
    {children}
  </div>
);

export const CardHeader = ({ title, description, action, className }) => (
  <div className={cx('flex items-start justify-between gap-4 px-5 pt-4 pb-3', className)}>
    <div className="min-w-0">
      <h2 className="text-sm font-semibold text-ink-900">{title}</h2>
      {description && <p className="mt-0.5 text-xs text-ink-500">{description}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export const SectionLabel = ({ children, className }) => (
  <h3 className={cx('text-2xs font-semibold uppercase tracking-[0.06em] text-ink-500', className)}>{children}</h3>
);

export const Divider = ({ className }) => <div className={cx('h-px bg-ink-150', className)} />;

/* ------------------------------------------------------------------ */
/* Badges                                                              */
/* ------------------------------------------------------------------ */

const BADGE_TONES = {
  neutral: 'bg-ink-100 text-ink-600 ring-ink-200',
  positive: 'bg-positive-50 text-positive-700 ring-positive-200',
  caution: 'bg-caution-50 text-caution-700 ring-caution-200',
  negative: 'bg-negative-50 text-negative-700 ring-negative-200',
  accent: 'bg-accent-50 text-accent-700 ring-accent-200',
};

const DOT_TONES = {
  neutral: 'bg-ink-400',
  positive: 'bg-positive-500',
  caution: 'bg-caution-500',
  negative: 'bg-negative-500',
  accent: 'bg-accent-500',
};

export const Badge = ({ tone = 'neutral', dot = false, children, className }) => (
  <span
    className={cx(
      'inline-flex items-center gap-1.5 h-[22px] px-2 rounded-md text-xs font-medium ring-1 ring-inset whitespace-nowrap',
      BADGE_TONES[tone],
      className
    )}
  >
    {dot && <span className={cx('w-1.5 h-1.5 rounded-full', DOT_TONES[tone])} />}
    {children}
  </span>
);

export const Dot = ({ tone = 'neutral', className }) => (
  <span className={cx('inline-block w-2 h-2 rounded-full', DOT_TONES[tone], className)} />
);

/* ------------------------------------------------------------------ */
/* Form controls                                                       */
/* ------------------------------------------------------------------ */

const CONTROL =
  'w-full h-9 rounded-md border border-ink-200 bg-white px-3 text-13 text-ink-900 placeholder:text-ink-400 shadow-xs transition-colors hover:border-ink-300 focus:outline-none focus:border-accent-500 focus:ring-[3px] focus:ring-accent-100 disabled:bg-ink-50 disabled:text-ink-500';

export const Field = ({ label, hint, error, required, htmlFor, className, children }) => (
  <div className={className}>
    {label && (
      <label htmlFor={htmlFor} className="block text-xs font-medium text-ink-700 mb-1.5">
        {label}
        {required && <span className="text-negative-600 ml-0.5">*</span>}
      </label>
    )}
    {children}
    {error ? (
      <p className="mt-1.5 text-xs text-negative-600">{error}</p>
    ) : (
      hint && <p className="mt-1.5 text-xs text-ink-500">{hint}</p>
    )}
  </div>
);

export const Input = React.forwardRef(({ className, invalid, leading, trailing, ...props }, ref) => {
  if (!leading && !trailing) {
    return (
      <input
        ref={ref}
        className={cx(CONTROL, invalid && 'border-negative-500 focus:border-negative-500 focus:ring-negative-50', className)}
        {...props}
      />
    );
  }
  return (
    <div className="relative">
      {leading && (
        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-ink-400 text-13 pointer-events-none">
          {leading}
        </span>
      )}
      <input
        ref={ref}
        className={cx(
          CONTROL,
          leading && 'pl-8',
          trailing && 'pr-10',
          invalid && 'border-negative-500 focus:border-negative-500 focus:ring-negative-50',
          className
        )}
        {...props}
      />
      {trailing && (
        <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-ink-400 text-xs pointer-events-none">
          {trailing}
        </span>
      )}
    </div>
  );
});

export const Select = React.forwardRef(({ className, children, ...props }, ref) => (
  <div className="relative">
    <select
      ref={ref}
      className={cx(CONTROL, 'appearance-none pr-8 cursor-pointer', className)}
      {...props}
    >
      {children}
    </select>
    <svg
      className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-400"
      viewBox="0 0 16 16"
      fill="none"
    >
      <path d="M4.5 6.5L8 10l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
));

export const Textarea = React.forwardRef(({ className, ...props }, ref) => (
  <textarea ref={ref} className={cx(CONTROL, 'h-auto py-2 resize-none leading-5', className)} {...props} />
));

export const SearchInput = ({ value, onChange, placeholder = 'Search', className }) => (
  <div className={cx('relative', className)}>
    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-400 pointer-events-none" />
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={cx(CONTROL, 'h-8 pl-8 pr-8')}
    />
    {value && (
      <button
        type="button"
        onClick={() => onChange('')}
        className="absolute right-1.5 top-1/2 -translate-y-1/2 w-5 h-5 inline-flex items-center justify-center rounded text-ink-400 hover:text-ink-700 hover:bg-ink-100"
        aria-label="Clear search"
      >
        <X className="w-3 h-3" />
      </button>
    )}
  </div>
);

/* ------------------------------------------------------------------ */
/* Tabs & segmented control                                            */
/* ------------------------------------------------------------------ */

export const Tabs = ({ tabs, value, onChange, className }) => (
  <div className={cx('flex items-center gap-5 overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden shadow-[inset_0_-1px_0_theme(colors.ink.200)]', className)}>
    {tabs.map((tab) => {
      const active = tab.id === value;
      return (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={cx(
            'relative flex items-center gap-1.5 py-2.5 text-13 font-medium whitespace-nowrap border-b-2 transition-colors',
            active ? 'border-ink-900 text-ink-900' : 'border-transparent text-ink-500 hover:text-ink-800'
          )}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span className={cx('num text-xs', active ? 'text-ink-600' : 'text-ink-400')}>{tab.count}</span>
          )}
        </button>
      );
    })}
  </div>
);

export const Segmented = ({ options, value, onChange, className }) => (
  <div className={cx('inline-flex p-0.5 rounded-lg bg-ink-100 border border-ink-150', className)}>
    {options.map((opt) => {
      const active = opt.value === value;
      return (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={cx(
            'h-7 px-3 rounded-md text-xs font-medium transition-colors',
            active ? 'bg-white text-ink-900 shadow-xs ring-1 ring-ink-200' : 'text-ink-500 hover:text-ink-800'
          )}
        >
          {opt.label}
        </button>
      );
    })}
  </div>
);

/* ------------------------------------------------------------------ */
/* Dropdown menu                                                       */
/* ------------------------------------------------------------------ */

const MENU_WIDTH = 200;

export const DropdownMenu = ({ items, label = 'More actions', align = 'right' }) => {
  const [pos, setPos] = useState(null); // null = closed
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const open = Boolean(pos);

  const toggle = () => {
    if (open) return setPos(null);
    const rect = triggerRef.current.getBoundingClientRect();
    const visibleCount = items.filter(Boolean).length;
    const estHeight = visibleCount * 32 + 16;
    const openUp = rect.bottom + estHeight + 8 > window.innerHeight && rect.top > estHeight;
    const left = align === 'right' ? rect.right - MENU_WIDTH : rect.left;
    setPos({
      left: Math.max(8, Math.min(left, window.innerWidth - MENU_WIDTH - 8)),
      top: openUp ? rect.top - estHeight - 4 : rect.bottom + 4,
    });
  };

  useEffect(() => {
    if (!open) return;
    const close = () => setPos(null);
    const onDown = (e) => {
      if (triggerRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) return;
      close();
    };
    const onKey = (e) => e.key === 'Escape' && close();
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', close);
    window.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', close);
      window.removeEventListener('scroll', close, true);
    };
  }, [open]);

  const visible = items.filter(Boolean);
  const setOpen = (v) => !v && setPos(null);

  return (
    <div className="relative inline-block" ref={triggerRef} onClick={(e) => e.stopPropagation()}>
      <IconButton
        icon={MoreHorizontal}
        label={label}
        size="sm"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggle}
        className={open ? 'bg-ink-100 text-ink-900' : ''}
      />
      {open &&
        createPortal(
        <div
          ref={menuRef}
          role="menu"
          onClick={(e) => e.stopPropagation()}
          style={{ position: 'fixed', top: pos.top, left: pos.left, width: MENU_WIDTH }}
          className="z-[55] py-1 bg-white border border-ink-200 rounded-lg shadow-pop animate-fade-in"
        >
          {visible.map((item, i) =>
            item.divider ? (
              <div key={`d-${i}`} className="my-1 h-px bg-ink-150" />
            ) : (
              <button
                key={item.label}
                role="menuitem"
                type="button"
                disabled={item.disabled}
                onClick={() => {
                  setOpen(false);
                  item.onClick?.();
                }}
                className={cx(
                  'w-full flex items-center gap-2.5 px-3 h-8 text-13 text-left transition-colors disabled:opacity-40',
                  item.danger ? 'text-negative-600 hover:bg-negative-50' : 'text-ink-700 hover:bg-ink-50 hover:text-ink-900'
                )}
              >
                {item.icon && <item.icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />}
                <span className="flex-1">{item.label}</span>
              </button>
            )
          )}
        </div>,
          document.body
        )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Overlays                                                            */
/* ------------------------------------------------------------------ */

// Stack of open overlays so Escape only closes the top-most one.
const overlayStack = [];

const useOverlay = (open, onClose) => {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const token = {};
    overlayStack.push(token);
    const onKey = (e) => {
      if (e.key === 'Escape' && overlayStack[overlayStack.length - 1] === token) closeRef.current?.();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      overlayStack.splice(overlayStack.indexOf(token), 1);
      if (overlayStack.length === 0) document.body.style.overflow = '';
    };
  }, [open]);
};

const MODAL_SIZES = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-3xl' };

export const Modal = ({ open, onClose, title, description, size = 'md', footer, children, bodyClassName }) => {
  useOverlay(open, onClose);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="fixed inset-0 bg-ink-950/40 animate-fade-in" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className={cx(
          'relative w-full min-w-0 bg-white rounded-xl border border-ink-200 shadow-modal flex flex-col max-h-[calc(100vh-24px)] sm:max-h-[calc(100vh-48px)] animate-rise-in',
          MODAL_SIZES[size]
        )}
      >
        {title && (
          <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-ink-150">
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-ink-900">{title}</h2>
              {description && <p className="mt-0.5 text-13 text-ink-500">{description}</p>}
            </div>
            <IconButton icon={X} label="Close" onClick={onClose} className="-mr-2 -mt-1" />
          </div>
        )}
        <div className={cx('flex-1 overflow-y-auto', bodyClassName ?? 'px-6 py-5')}>{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-2 px-6 py-3.5 border-t border-ink-150 bg-ink-50 rounded-b-xl">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export const Drawer = ({ open, onClose, header, footer, children, width = 'max-w-xl' }) => {
  useOverlay(open, onClose);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="fixed inset-0 bg-ink-950/30 animate-fade-in" onClick={onClose} />
      <aside
        className={cx(
          'relative w-full h-full bg-white border-l border-ink-200 shadow-modal flex flex-col animate-slide-in',
          width
        )}
      >
        {header}
        <div className="flex-1 overflow-y-auto">{children}</div>
        {footer && <div className="px-6 py-3.5 border-t border-ink-150 bg-ink-50 flex items-center gap-2">{footer}</div>}
      </aside>
    </div>
  );
};

export const ConfirmDialog = ({ open, title, message, confirmLabel = 'Confirm', onConfirm, onCancel, loading }) => (
  <Modal
    open={open}
    onClose={onCancel}
    size="sm"
    title={title}
    footer={
      <>
        <Button onClick={onCancel}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </Button>
      </>
    }
  >
    <p className="text-13 text-ink-600 leading-relaxed">{message}</p>
  </Modal>
);

/* ------------------------------------------------------------------ */
/* Data display                                                        */
/* ------------------------------------------------------------------ */

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center px-6 py-14">
    {Icon && (
      <div className="w-10 h-10 rounded-lg border border-ink-200 bg-ink-50 flex items-center justify-center mb-3">
        <Icon className="w-[18px] h-[18px] text-ink-400" strokeWidth={1.75} />
      </div>
    )}
    <p className="text-sm font-medium text-ink-900">{title}</p>
    {description && <p className="mt-1 text-13 text-ink-500 max-w-sm">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const KeyValue = ({ label, children, mono, className }) => (
  <div className={cx('flex items-baseline justify-between gap-4 py-2 text-13', className)}>
    <span className="text-ink-500 shrink-0">{label}</span>
    <span className={cx('text-ink-900 text-right min-w-0 break-all', mono && 'font-mono text-xs')}>{children}</span>
  </div>
);

export const Spinner = ({ className }) => <Loader2 className={cx('w-4 h-4 animate-spin text-ink-400', className)} />;

/* Table primitives (class-based so pages keep semantic <table>) */
export const th = 'h-9 px-4 text-left text-2xs font-semibold uppercase tracking-[0.06em] text-ink-500 bg-ink-50 border-b border-ink-200 whitespace-nowrap';
export const td = 'px-4 py-3 text-13 text-ink-700 border-b border-ink-150 align-middle';

/* Metric strip: a single card divided into equal cells */
export const MetricGrid = ({ children, className }) => (
  <Card className={cx('grid grid-cols-1 min-[520px]:grid-cols-2 lg:grid-cols-4 gap-px bg-ink-150 overflow-hidden', className)}>{children}</Card>
);

export const Metric = ({ label, value, footnote, children }) => (
  <div className="px-5 py-4 min-w-0 bg-white">
    <p className="text-xs font-medium text-ink-500">{label}</p>
    <p className="num mt-1.5 text-[22px] leading-7 font-semibold tracking-[-0.01em] text-ink-900 truncate">{value}</p>
    {children}
    {footnote && <p className="mt-1 text-xs text-ink-500 truncate">{footnote}</p>}
  </div>
);
