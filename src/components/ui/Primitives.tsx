import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const BrandLogo: React.FC<{ dark?: boolean; compact?: boolean }> = ({
  dark = false,
  compact = false,
}) => (
  <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
    <svg
      width="28"
      height="28"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="prLogoGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#F43F5E" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="10" fill="url(#prLogoGrad)" />
      <path d="M13 10.5L25.5 18L13 25.5V10.5Z" fill="white" />
      <circle cx="25.5" cy="10.5" r="2.5" fill="white" fillOpacity="0.9" />
    </svg>
    {!compact && (
      <span
        className={`text-[17px] font-bold tracking-tight ${
          dark ? 'text-white' : 'text-slate-900'
        }`}
      >
        PromotionReel
      </span>
    )}
  </span>
);

export const StatusLabel: React.FC<{
  label: string;
  tone: 'indigo' | 'emerald' | 'amber' | 'rose' | 'slate';
}> = ({ label, tone }) => {
  const toneStyles: Record<typeof tone, string> = {
    indigo: 'text-indigo-700',
    emerald: 'text-emerald-700',
    amber: 'text-amber-700',
    rose: 'text-rose-700',
    slate: 'text-slate-600',
  };
  const icon =
    tone === 'emerald' ? (
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
    ) : tone === 'amber' ? (
      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
    ) : tone === 'rose' ? (
      <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
    ) : (
      <Info className="w-3.5 h-3.5 shrink-0" />
    );

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${toneStyles[tone]}`}>
      {icon}
      <span>{label}</span>
    </span>
  );
};

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon, title, description, actionLabel, onAction }) => (
  <div className="flex flex-col items-center justify-center text-center py-14 px-6 border border-dashed border-slate-200 rounded-2xl bg-white">
    <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mb-4">
      {icon}
    </div>
    <h3 className="text-base font-semibold text-slate-900 mb-1">{title}</h3>
    <p className="text-sm text-slate-500 max-w-sm mb-5">{description}</p>
    {actionLabel && onAction && (
      <button
        onClick={onAction}
        className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export const LoadingSkeleton: React.FC<{ rows?: number }> = ({ rows = 3 }) => (
  <div className="space-y-3" aria-busy="true" aria-label="Loading">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-14 rounded-xl bg-slate-200/70 animate-pulse" />
    ))}
  </div>
);

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 z-[90] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto bg-slate-900 text-white rounded-xl px-4 py-3 shadow-xl border border-white/10 flex items-start gap-3"
          >
            <div className="mt-0.5 shrink-0">
              {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              {toast.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400" />}
              {toast.type === 'error' && <XCircle className="w-4 h-4 text-rose-400" />}
              {toast.type === 'info' && <Info className="w-4 h-4 text-indigo-400" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold leading-snug">{toast.title}</p>
              {toast.message && (
                <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{toast.message}</p>
              )}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-white p-0.5 shrink-0"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export const ConfirmModal: React.FC = () => {
  const { confirmConfig, closeConfirm } = useApp();
  return (
    <AnimatePresence>
      {confirmConfig && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeConfirm}
            className="absolute inset-0 bg-slate-950/55 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.18 }}
            className="relative w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6"
          >
            <h3 className="text-lg font-bold text-slate-900">{confirmConfig.title}</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">{confirmConfig.message}</p>
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                onClick={closeConfirm}
                className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              >
                {confirmConfig.cancelLabel || 'Cancel'}
              </button>
              <button
                onClick={() => {
                  confirmConfig.onConfirm();
                  closeConfirm();
                }}
                className={`px-4 py-2 text-sm font-semibold text-white rounded-lg transition-colors ${
                  confirmConfig.destructive
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {confirmConfig.confirmLabel || 'Confirm'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const LEGAL_CONTENT: Record<string, { title: string; updated: string; paragraphs: string[] }> = {
  privacy: {
    title: 'Privacy Policy (DPDP Act Aligned)',
    updated: 'March 2026',
    paragraphs: [
      'PromotionReel collects only the minimum profile, business, and KYC details required to facilitate cash-only promotion reel bookings, escrow disbursements, and Indian tax compliance.',
      'Creator phone numbers, email addresses, personal social handles, and WhatsApp links are strictly masked from public feeds and un-funded inquiries to prevent spam and off-platform leakage.',
      'TODO(production): Connect formal DPDP consent artifact logging and data-erasure workflows before onboarding live Indian users.',
    ],
  },
  terms: {
    title: 'Terms of Service',
    updated: 'March 2026',
    paragraphs: [
      'PromotionReel is strictly a cash-only creator marketplace. Barter-only offers, unlicensed copyrighted audio usage, and deceptive undisclosed sponsorships violate platform guidelines.',
      'All paid promotion reels published through PromotionReel must comply with ASCI influencer advertising guidelines, including #ad or Paid Partnership tags.',
      'Off-platform solicitation prior to escrow funding may result in account suspension.',
    ],
  },
  escrow: {
    title: 'Escrow & Refund Policy',
    updated: 'March 2026',
    paragraphs: [
      'Campaign payments are held inside a simulated nodal escrow flow (production target: Razorpay Route / Cashfree Easy Split). Funds are released only upon brand approval or expiry of the configured 48–72 hour review countdown.',
      'If a creator misses agreed deliverables or a D2C product shipment is cancelled before filming begins, brands may request cancellation or raise a dispute to freeze funds immediately.',
      'Disputes are resolved inside the Admin Arbitration Center using immutable chat logs, brief requirements, timestamps, and courier tracking evidence.',
    ],
  },
  creator: {
    title: 'Creator Agreement',
    updated: 'March 2026',
    paragraphs: [
      'Creators retain ownership of personal channels while granting brands agreed organic or paid-ad usage rights specified in the campaign brief (including Digital UGC buyouts where explicitly selected).',
      'PAN submission is required prior to payout release to ensure correct TDS withholding. Missing PAN triggers the configurable higher fallback withholding rate (20% placeholder — verify with a Chartered Accountant).',
    ],
  },
  grievance: {
    title: 'IT Rules Grievance Officer Contact',
    updated: 'March 2026',
    paragraphs: [
      'In accordance with the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021, grievances regarding content takedowns, ASCI violations, or privacy requests may be submitted to:',
      'Grievance Officer (Placeholder): Compliance Desk, PromotionReel Technologies Pvt. Ltd., Vashi, Navi Mumbai 400703, Maharashtra, India.',
      'Email: grievance@promotionreel.com · Response SLA: Acknowledgement within 24 hours, resolution within 15 days.',
    ],
  },
};

export const LegalModal: React.FC = () => {
  const { legalModalKey, closeLegalModal } = useApp();
  const content = legalModalKey ? LEGAL_CONTENT[legalModalKey] : null;
  return (
    <AnimatePresence>
      {content && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLegalModal}
            className="absolute inset-0 bg-slate-950/55 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            className="relative w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">{content.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">Updated {content.updated}</p>
              </div>
              <button
                onClick={closeLegalModal}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
                aria-label="Close legal modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
              {content.paragraphs.map((p, idx) => (
                <p key={idx} className="text-sm text-slate-600 leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={closeLegalModal}
                className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
