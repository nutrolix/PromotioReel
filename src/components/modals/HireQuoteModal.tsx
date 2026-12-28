import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DealType } from '../../types';
import { formatINR } from '../../utils';
import { EscrowCheckoutModal } from './EscrowCheckoutModal';

export const HireQuoteModal: React.FC = () => {
  const { state, hireModalReel, closeHireModal, navigate, openAuthModal, pushToast } = useApp();
  const [dealType, setDealType] = useState<DealType>('local_visit');
  const [title, setTitle] = useState('');
  const [budget, setBudget] = useState(2500);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const creator = hireModalReel
    ? state.creators.find((c) => c.id === hireModalReel.creatorId) || state.creators[0]
    : null;

  if (!hireModalReel || !creator) return null;

  const effectiveBudget = budget || hireModalReel.startingPrice;

  const handleBookEscrow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.currentUser) {
      closeHireModal();
      openAuthModal('brand');
      pushToast('Sign in as Brand to fund escrow', undefined, 'info');
      return;
    }
    setCheckoutOpen(true);
  };

  return (
    <>
      <AnimatePresence>
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeHireModal}
            className="absolute inset-0 bg-slate-950/65 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            className="relative w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Hire for Similar Reel</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {hireModalReel.creatorDisplayName} · {hireModalReel.city} · From{' '}
                  {formatINR(hireModalReel.startingPrice)}
                </p>
              </div>
              <button
                onClick={closeHireModal}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleBookEscrow} className="p-6 space-y-4">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2.5 text-xs text-slate-600">
                <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                <span>
                  Creator phone, email & social handle stay hidden until you fund escrow.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Campaign Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={`Similar to "${hireModalReel.title.slice(0, 28)}..."`}
                  className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Deal Format
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ['local_visit', 'Local Visit'],
                      ['d2c_shipping', 'D2C Ship'],
                      ['digital_ugc', 'Digital UGC'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setDealType(id)}
                      className={`py-2 px-2 rounded-lg text-xs font-semibold border transition-colors ${
                        dealType === id
                          ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Proposed Cash Fee (INR)
                </label>
                <input
                  type="number"
                  min={state.settings.minBudget}
                  step={100}
                  value={effectiveBudget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full h-10 px-3 font-mono text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500 tabular-nums"
                />
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                Proceed to Escrow Checkout
              </button>
            </form>
          </motion.div>
        </div>
      </AnimatePresence>

      <EscrowCheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        creator={creator}
        campaignTitle={title || `Custom Reel inspired by ${hireModalReel.title}`}
        dealType={dealType}
        grossAmount={effectiveBudget}
        onSuccess={() => {
          closeHireModal();
          navigate('/brand/orders');
        }}
      />
    </>
  );
};
