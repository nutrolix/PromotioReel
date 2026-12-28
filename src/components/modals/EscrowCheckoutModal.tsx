import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Building2, CreditCard, ShieldCheck, Smartphone, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CreatorProfile, DealType } from '../../types';
import { calculateDealBreakdown, formatINR, getDealTypeLabel } from '../../utils';

interface EscrowCheckoutModalProps {
  open: boolean;
  onClose: () => void;
  creator: CreatorProfile;
  campaignTitle: string;
  dealType: DealType;
  grossAmount: number;
  campaignId?: string;
  onSuccess?: (orderId: string) => void;
}

export const EscrowCheckoutModal: React.FC<EscrowCheckoutModalProps> = ({
  open,
  onClose,
  creator,
  campaignTitle,
  dealType,
  grossAmount,
  campaignId,
  onSuccess,
}) => {
  const { state, createAndFundOrder } = useApp();
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'NetBanking'>('UPI');
  const [processing, setProcessing] = useState(false);

  const hasPan = creator.kyc.status !== 'missing_pan' && Boolean(creator.kyc.panNumber);
  const breakdown = calculateDealBreakdown(grossAmount, state.settings, hasPan);

  const handlePay = () => {
    setProcessing(true);
    setTimeout(() => {
      const order = createAndFundOrder({
        campaignId,
        campaignTitle,
        creatorId: creator.id,
        dealType,
        grossAmount,
        paymentMethod,
        niche: creator.primaryNiche,
        city: creator.city,
      });
      setProcessing(false);
      onClose();
      onSuccess?.(order.id);
    }, 550);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            className="relative w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Fund Escrow & Book Creator</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {creator.displayName} · {getDealTypeLabel(dealType)}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5 text-sm">
                <p className="font-semibold text-slate-900 truncate">{campaignTitle}</p>
                <div className="pt-2 border-t border-slate-200/80 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Creator Campaign Fee</span>
                    <span className="font-mono font-medium tabular-nums text-slate-900">
                      {formatINR(breakdown.grossAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>
                      Platform Escrow Fee ({breakdown.commissionPct}%
                      {state.settings.feeMode === 'deduct_creator'
                        ? ', deducted from creator'
                        : state.settings.feeMode === 'add_brand'
                        ? ', added for brand'
                        : ', split 50/50'}
                      )
                    </span>
                    <span className="font-mono font-medium tabular-nums text-slate-900">
                      {breakdown.brandCommissionShare > 0
                        ? formatINR(breakdown.brandCommissionShare)
                        : '₹0'}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>GST ({state.settings.gstRatePct}% on platform fee, est.)</span>
                    <span className="font-mono font-medium tabular-nums text-slate-900">
                      {formatINR(breakdown.gstOnCommission)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-bold text-slate-900">
                    <span>Total Payable Now</span>
                    <span className="font-mono tabular-nums text-indigo-700">
                      {formatINR(breakdown.brandTotalPayable)}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 pt-1">
                    Estimated net creator payout after commission & {breakdown.tdsRatePct}% TDS (excl. GST):{' '}
                    <span className="font-mono font-semibold text-slate-700 tabular-nums">
                      {formatINR(breakdown.creatorNetPayout)}
                    </span>
                  </p>
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">
                  Select Payment Method (Simulated Nodal Hold)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'UPI', label: 'UPI', icon: <Smartphone className="w-4 h-4" /> },
                      { id: 'Card', label: 'Card', icon: <CreditCard className="w-4 h-4" /> },
                      { id: 'NetBanking', label: 'NetBanking', icon: <Building2 className="w-4 h-4" /> },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                        paymentMethod === m.id
                          ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {m.icon}
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Escrow Notice */}
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200/70 flex items-start gap-2.5 text-xs text-emerald-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  Funds held securely in Regulated Nodal/Escrow Account (simulated Razorpay Route / Cashfree Easy Split). Released only after your approval or {state.settings.autoApproveHours}h auto-release window.
                </p>
              </div>

              <button
                type="button"
                disabled={processing}
                onClick={handlePay}
                className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70 text-white text-sm font-bold transition-colors tabular-nums"
              >
                {processing
                  ? 'Securing Escrow Hold...'
                  : `Pay ${formatINR(breakdown.brandTotalPayable)} into Escrow`}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
