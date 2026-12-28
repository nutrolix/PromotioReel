import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Briefcase, CheckCircle2, Shield, Video, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import { isValidGSTIN, isValidPAN } from '../../utils';

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    authModalPresetRole,
    closeAuthModal,
    signInAsRole,
    openLegalModal,
    pushToast,
  } = useApp();

  const [step, setStep] = useState<'contact' | 'otp' | 'role' | 'onboard'>('contact');
  const [identifier, setIdentifier] = useState('ananya.k@example.in');
  const [fullName, setFullName] = useState('Ananya Kulkarni');
  const [otp, setOtp] = useState('');
  const [dpdpConsent, setDpdpConsent] = useState(true);
  const [termsConsent, setTermsConsent] = useState(true);
  const [selectedRole, setSelectedRole] = useState<UserRole>(authModalPresetRole || 'creator');
  const [city, setCity] = useState('Navi Mumbai');
  const [panInput, setPanInput] = useState('');
  const [gstinInput, setGstinInput] = useState('');

  const handleClose = () => {
    setStep('contact');
    setOtp('');
    closeAuthModal();
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) return;
    if (!dpdpConsent || !termsConsent) {
      pushToast('Consent required', 'Please accept DPDP privacy & terms checkboxes.', 'warning');
      return;
    }
    setStep('otp');
    pushToast('OTP sent (simulated)', 'Use code 123456 to continue', 'info');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim() !== '123456') {
      pushToast('Invalid OTP', 'Please enter the simulated code 123456.', 'error');
      return;
    }
    if (authModalPresetRole) {
      setSelectedRole(authModalPresetRole);
      setStep('onboard');
    } else {
      setStep('role');
    }
  };

  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRole === 'creator' && panInput && !isValidPAN(panInput)) {
      pushToast('Invalid PAN format', 'Expected format: ABCDE1234F', 'warning');
      return;
    }
    if (selectedRole === 'brand' && gstinInput && !isValidGSTIN(gstinInput)) {
      pushToast('Invalid GSTIN format', 'Please verify 15-character GSTIN or leave blank.', 'warning');
      return;
    }
    signInAsRole(selectedRole, fullName || undefined, identifier.includes('@') ? identifier : undefined, !identifier.includes('@') ? identifier : undefined);
    setStep('contact');
  };

  return (
    <AnimatePresence>
      {authModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {step === 'contact' && 'Sign in or Join PromotionReel'}
                  {step === 'otp' && 'Verify One-Time Code'}
                  {step === 'role' && 'Choose Your Account Role'}
                  {step === 'onboard' &&
                    (selectedRole === 'creator' ? 'Creator Quick Setup' : 'Brand Quick Setup')}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Simulated Auth · Connect Firebase Auth in production
                </p>
              </div>
              <button
                onClick={handleClose}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
                aria-label="Close auth modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6">
              {step === 'contact' && (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Full Name / Business Name
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      className="w-full h-11 px-3.5 text-sm rounded-xl border border-slate-200 focus:border-indigo-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Email Address or Indian Mobile Number
                    </label>
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="+91 98201 44510 or you@domain.in"
                      required
                      className="w-full h-11 px-3.5 text-sm rounded-xl border border-slate-200 focus:border-indigo-500 outline-none"
                    />
                  </div>

                  {/* Mandatory DPDP-style consent checkboxes */}
                  <div className="space-y-2.5 pt-1">
                    <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={dpdpConsent}
                        onChange={(e) => setDpdpConsent(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-indigo-600"
                      />
                      <span>
                        I consent to data processing under the{' '}
                        <button
                          type="button"
                          onClick={() => openLegalModal('privacy')}
                          className="text-indigo-600 font-semibold underline"
                        >
                          DPDP Privacy Policy
                        </button>
                        .
                      </span>
                    </label>
                    <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={termsConsent}
                        onChange={(e) => setTermsConsent(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-indigo-600"
                      />
                      <span>
                        I agree to the{' '}
                        <button
                          type="button"
                          onClick={() => openLegalModal('terms')}
                          className="text-indigo-600 font-semibold underline"
                        >
                          Terms of Service
                        </button>{' '}
                        & cash-only marketplace rules.
                      </span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    Send OTP
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-[11px] font-medium text-slate-400 text-center mb-2.5">
                      Instant Preview Sign-In
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => signInAsRole('creator')}
                        className="py-2 px-2 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 text-xs font-semibold text-slate-700 transition-colors"
                      >
                        Creator
                      </button>
                      <button
                        type="button"
                        onClick={() => signInAsRole('brand')}
                        className="py-2 px-2 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 text-xs font-semibold text-slate-700 transition-colors"
                      >
                        Brand
                      </button>
                      <button
                        type="button"
                        onClick={() => signInAsRole('admin')}
                        className="py-2 px-2 rounded-lg border border-slate-200 hover:border-rose-300 hover:bg-rose-50 text-xs font-semibold text-slate-700 transition-colors"
                      >
                        Admin
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {step === 'otp' && (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <p className="text-sm text-slate-600">
                    Enter the 6-digit verification code sent to{' '}
                    <span className="font-semibold text-slate-900">{identifier}</span>.
                  </p>
                  <div className="px-3.5 py-2.5 rounded-xl bg-indigo-50 text-xs text-indigo-800 font-medium">
                    Preview hint: enter <span className="font-mono font-bold">123456</span>
                  </div>
                  <input
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="w-full h-12 px-4 text-center font-mono text-xl tracking-[0.4em] rounded-xl border border-slate-300 focus:border-indigo-500 outline-none"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
                  >
                    Verify & Continue
                  </button>
                </form>
              )}

              {step === 'role' && (
                <div className="space-y-3">
                  <button
                    onClick={() => {
                      setSelectedRole('creator');
                      setStep('onboard');
                    }}
                    className="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 transition-all flex items-start gap-3.5"
                  >
                    <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0">
                      <Video className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">I'm a Creator / Reel Maker</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Get cash-only brand deals, verified media kit, private review links & escrow-safe payouts.
                      </p>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      setSelectedRole('brand');
                      setStep('onboard');
                    }}
                    className="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 transition-all flex items-start gap-3.5"
                  >
                    <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        I'm a Brand / Local Business Owner
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Hire verified local or D2C creators, review drafts privately, and control public showcase visibility.
                      </p>
                    </div>
                  </button>

                  <button
                    onClick={() => signInAsRole('admin')}
                    className="w-full text-left p-3.5 rounded-xl border border-dashed border-slate-200 hover:bg-slate-50 flex items-center gap-3 text-xs text-slate-600"
                  >
                    <Shield className="w-4 h-4 text-slate-500" />
                    Preview Protected Super Admin Console (/admin)
                  </button>
                </div>
              )}

              {step === 'onboard' && (
                <form onSubmit={handleComplete} className="space-y-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    Account verified · You can switch roles later in Settings
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Primary City
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full h-11 px-3 text-sm rounded-xl border border-slate-200 bg-white outline-none"
                    >
                      <option>Mumbai</option>
                      <option>Navi Mumbai</option>
                      <option>Pune</option>
                      <option>Delhi</option>
                      <option>Bengaluru</option>
                      <option>Jaipur</option>
                    </select>
                  </div>
                  {selectedRole === 'creator' ? (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        PAN Number (optional now — required before payout)
                      </label>
                      <input
                        type="text"
                        value={panInput}
                        onChange={(e) => setPanInput(e.target.value.toUpperCase())}
                        placeholder="ABCDE1234F"
                        maxLength={10}
                        className="w-full h-11 px-3.5 font-mono text-sm rounded-xl border border-slate-200 outline-none uppercase"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        GSTIN (optional for tax invoices)
                      </label>
                      <input
                        type="text"
                        value={gstinInput}
                        onChange={(e) => setGstinInput(e.target.value.toUpperCase())}
                        placeholder="27AABCU9603R1ZM"
                        maxLength={15}
                        className="w-full h-11 px-3.5 font-mono text-sm rounded-xl border border-slate-200 outline-none uppercase"
                      />
                    </div>
                  )}
                  <button
                    type="submit"
                    className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
                  >
                    Launch {selectedRole === 'creator' ? 'Creator Panel' : 'Brand Panel'}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
