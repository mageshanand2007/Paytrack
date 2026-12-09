import React from 'react';
import { LayoutGrid, FileText, Users, QrCode, ArrowLeftRight, X } from 'lucide-react';
import { cx } from './ui';

export const NAV_SECTIONS = [
  {
    items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutGrid }],
  },
  {
    title: 'Billing',
    items: [
      { id: 'invoices', label: 'Invoices', icon: FileText },
      { id: 'customers', label: 'Customers', icon: Users },
    ],
  },
  {
    title: 'Money movement',
    items: [
      { id: 'payments', label: 'Payments', icon: QrCode },
      { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
    ],
  },
];

const BrandMark = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
    <rect width="22" height="22" rx="5" fill="#0F1E36" />
    <path d="M7.5 16.5V5.5h4.2a3.3 3.3 0 010 6.6H7.5" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M12.5 16h3" stroke="#8FA8EA" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const Sidebar = ({ activeTab, onSelectTab, dbStatus, isMobileOpen, onCloseMobile }) => {
  const content = (
    <div className="flex flex-col h-full">
      <div className="h-[52px] flex items-center justify-between px-4">
        <div className="flex items-center gap-2.5">
          <BrandMark />
          <span className="text-[15px] font-semibold tracking-[-0.01em] text-ink-900">PayTrack</span>
        </div>
        <button
          className="lg:hidden w-7 h-7 inline-flex items-center justify-center rounded-md text-ink-500 hover:bg-ink-100"
          onClick={onCloseMobile}
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 pt-2 pb-4 space-y-5">
        {NAV_SECTIONS.map((section, idx) => (
          <div key={idx}>
            {section.title && <p className="px-2 pb-1.5 text-2xs font-medium text-ink-400">{section.title}</p>}
            <ul className="space-y-px">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => onSelectTab(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={cx(
                        'w-full flex items-center gap-2.5 h-8 px-2 rounded-md text-13 font-medium transition-colors',
                        active
                          ? 'bg-white text-ink-900 shadow-xs ring-1 ring-ink-200'
                          : 'text-ink-600 hover:bg-ink-150/70 hover:text-ink-900'
                      )}
                    >
                      <Icon
                        className={cx('w-4 h-4 shrink-0', active ? 'text-accent-600' : 'text-ink-400')}
                        strokeWidth={1.75}
                      />
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-ink-200">
        <div className="flex items-center gap-2.5 px-1.5 py-1">
          <div className="w-7 h-7 rounded-md bg-ink-900 text-white flex items-center justify-center text-2xs font-semibold shrink-0">
            PT
          </div>
          <div className="min-w-0">
            <p className="text-13 font-medium text-ink-900 truncate leading-4">PayTrack Merchant</p>
            <p className="text-2xs text-ink-500 truncate font-mono">paytrack.business@okhdfcbank</p>
          </div>
        </div>
        <div className="mt-2 flex items-center gap-2 px-1.5 text-2xs text-ink-500">
          <span className={cx('w-1.5 h-1.5 rounded-full', dbStatus ? 'bg-positive-500' : 'bg-ink-300')} />
          {dbStatus?.supabaseConnected ? 'Supabase connected' : dbStatus ? 'Local storage' : 'Connecting…'}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[232px] shrink-0 bg-canvas border-r border-ink-200">{content}</aside>
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-ink-950/30 animate-fade-in" onClick={onCloseMobile} />
          <aside className="relative w-[260px] h-full bg-canvas border-r border-ink-200 shadow-modal animate-fade-in">
            {content}
          </aside>
        </div>
      )}
    </>
  );
};
