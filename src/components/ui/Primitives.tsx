import React from 'react';
import { X } from 'lucide-react';

export const SectionHeader: React.FC<{
  title: string;
  description?: string;
  actions?: React.ReactNode;
}> = ({ title, description, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A] [text-wrap:balance]">
        {title}
      </h1>
      {description && (
        <p className="text-sm text-[#475569] mt-1 max-w-2xl">{description}</p>
      )}
    </div>
    {actions && <div className="flex items-center gap-2 shrink-0 flex-wrap">{actions}</div>}
  </div>
);

export const MetricCard: React.FC<{
  label: string;
  value: string;
  meta: string;
  accent?: boolean;
  onClick?: () => void;
}> = ({ label, value, meta, accent = false, onClick }) => {
  const interactive = Boolean(onClick);
  const Tag = interactive ? 'button' : 'div';
  return (
    <Tag
      type={interactive ? 'button' : undefined}
      onClick={onClick}
      className={`text-left w-full bg-white border border-[#E2E6EC] rounded-lg p-5 transition-colors ${
        interactive ? 'hover:border-[#CBD3DE] cursor-pointer focus-visible:outline-2' : ''
      }`}
    >
      <div className="text-xs font-medium text-[#64748B] truncate">{label}</div>
      <div
        className={`font-num text-[26px] leading-tight font-semibold tracking-tight mt-2 ${
          accent ? 'text-[var(--brand-accent)]' : 'text-[#0F172A]'
        }`}
      >
        {value}
      </div>
      <div className="text-xs text-[#64748B] mt-2 truncate">{meta}</div>
    </Tag>
  );
};

export const Panel: React.FC<{
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
}> = ({ title, subtitle, actions, children, className = '', noPadding = false }) => (
  <section className={`bg-white border border-[#E2E6EC] rounded-lg overflow-hidden ${className}`}>
    {(title || actions) && (
      <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#E2E6EC]">
        <div className="min-w-0">
          {title && <h2 className="text-[15px] font-semibold text-[#0F172A] truncate">{title}</h2>}
          {subtitle && <p className="text-xs text-[#64748B] mt-0.5 truncate">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
      </div>
    )}
    <div className={noPadding ? '' : 'p-5'}>{children}</div>
  </section>
);

export const SegmentedTabs: React.FC<{
  tabs: { id: string; label: string; count?: number }[];
  active: string;
  onChange: (id: string) => void;
}> = ({ tabs, active, onChange }) => (
  <div className="flex items-center gap-1 p-1 bg-[#ECEFF4] rounded-lg overflow-x-auto max-w-full">
    {tabs.map((tab) => {
      const isActive = tab.id === active;
      return (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
            isActive
              ? 'bg-white text-[#0F172A] shadow-xs'
              : 'text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          <span>{tab.label}</span>
          {typeof tab.count === 'number' && (
            <span className="font-num text-[11px] text-[#64748B]">{tab.count}</span>
          )}
        </button>
      );
    })}
  </div>
);

export const ProgressBar: React.FC<{ value: number; tone?: 'primary' | 'accent' | 'positive' | 'warning' | 'danger' }> = ({
  value,
  tone = 'primary',
}) => {
  const clamped = Math.max(0, Math.min(100, value));
  const colorClass =
    tone === 'accent'
      ? 'bg-[var(--brand-accent)]'
      : tone === 'positive'
      ? 'bg-[#16A34A]'
      : tone === 'warning'
      ? 'bg-[#D97706]'
      : tone === 'danger'
      ? 'bg-[#DC2626]'
      : 'bg-[var(--brand-primary)]';
  return (
    <div className="w-full h-1.5 bg-[#E6EAF0] rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-300 ${colorClass}`} style={{ width: `${clamped}%` }} />
    </div>
  );
};

export const StatusText: React.FC<{
  status: string;
}> = ({ status }) => {
  const lower = status.toLowerCase();
  let cls = 'text-[#475569]';
  if (
    ['active', 'on track', 'approved', 'paid', 'completed', 'achieved', 'accepted', 'won', 'compliant', 'issued', 'ratified'].includes(lower)
  ) {
    cls = 'text-[#15803D]';
  } else if (['watch', 'pending', 'in review', 'due soon', 'under review', 'sent', 'interview', 'shortlisted', 'recruiting', 'in execution', 'onboarding', 'in progress'].includes(lower)) {
    cls = 'text-[#B45309]';
  } else if (['at risk', 'overdue', 'delayed', 'rejected', 'action required', 'declined', 'high'].includes(lower)) {
    cls = 'text-[#B91C1C]';
  }
  return <span className={`text-xs font-medium whitespace-nowrap ${cls}`}>{status}</span>;
};

export const PrimaryButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement>
> = ({ className = '', ...props }) => (
  <button
    type="button"
    {...props}
    className={`px-4 py-2 text-xs font-medium text-white bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer ${className}`}
  />
);

export const SecondaryButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement>
> = ({ className = '', ...props }) => (
  <button
    type="button"
    {...props}
    className={`px-3.5 py-2 text-xs font-medium text-[#0F172A] bg-white border border-[#D4DAE3] hover:bg-[#F8F9FB] rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer ${className}`}
  />
);

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  wide?: boolean;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, wide = false, children }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1F3A]/45 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} max-h-[90vh] flex flex-col bg-white border border-[#E2E6EC] rounded-xl shadow-lg overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#E2E6EC]">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">{title}</h2>
            {subtitle && <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F3F6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export const Field: React.FC<{
  label: string;
  children: React.ReactNode;
}> = ({ label, children }) => (
  <label className="block space-y-1.5">
    <span className="text-xs font-medium text-[#334155]">{label}</span>
    {children}
  </label>
);

export const inputClass =
  'w-full px-3 py-2 text-sm text-[#0F172A] bg-white border border-[#D4DAE3] rounded-lg focus:outline-none focus:border-[var(--brand-accent)] transition-colors';

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="py-12 px-6 text-center">
    <p className="text-sm font-semibold text-[#0F172A]">{title}</p>
    <p className="text-xs text-[#64748B] mt-1 max-w-md mx-auto">{description}</p>
    {action && <div className="mt-4 flex justify-center">{action}</div>}
  </div>
);

export const ResilientImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}> = ({ src, alt, className = '', fallbackLabel }) => {
  const [failed, setFailed] = React.useState(false);
  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#0B1F3A] to-[#1D3C66] text-white/80 text-xs font-medium ${className}`}
      >
        {fallbackLabel || alt}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
