import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Briefcase,
  Globe,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  Video,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

/**
 * Preview-mode only role switcher drawer so every panel (Creator, Brand Owner,
 * and protected Super Admin) can be tested immediately without editing the DB.
 * TODO(production): Remove or strictly gate behind server-verified RBAC & dev env flag.
 */
export const RoleSwitcherDrawer: React.FC = () => {
  const { state, switchRoleView, resetDemoData, navigate } = useApp();
  const [open, setOpen] = useState(false);

  const roles: {
    id: 'guest' | UserRole;
    label: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'guest',
      label: 'Public Visitor',
      desc: 'Landing Page & Public Feed',
      icon: <Globe className="w-4 h-4" />,
    },
    {
      id: 'creator',
      label: 'Creator Panel',
      desc: 'Ananya K. (Verified · Navi Mumbai)',
      icon: <Video className="w-4 h-4" />,
    },
    {
      id: 'brand',
      label: 'Brand Owner Panel',
      desc: 'BrewHouse Cafe (Local Business)',
      icon: <Briefcase className="w-4 h-4" />,
    },
    {
      id: 'admin',
      label: 'Super Admin (/admin)',
      desc: 'KYC, Disputes, Ledger & Settings',
      icon: <Shield className="w-4 h-4" />,
    },
  ];

  return (
    <>
      {/* Subtle floating trigger */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-20 md:bottom-5 left-4 z-40 inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-900 text-white text-xs font-medium shadow-lg backdrop-blur-md border border-white/10 transition-transform active:scale-95"
        aria-label="Open Demo Role Switcher"
      >
        <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-300" />
        <span className="hidden sm:inline">Preview Role:</span>
        <span className="font-semibold capitalize">{state.activeRoleView}</span>
      </button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[95] flex items-end sm:items-center justify-start p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, y: 20, x: -8 }}
              animate={{ opacity: 1, y: 0, x: 0 }}
              exit={{ opacity: 0, y: 20, x: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-sm bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Demo Role Switcher</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Preview mode only · Server RBAC required in prod
                  </p>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-3 space-y-1.5">
                {roles.map((r) => {
                  const active = state.activeRoleView === r.id;
                  return (
                    <button
                      key={r.id}
                      onClick={() => {
                        switchRoleView(r.id);
                        setOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl flex items-center gap-3 transition-colors ${
                        active
                          ? 'bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200'
                          : 'hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          active ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {r.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold truncate">{r.label}</p>
                        <p className="text-xs text-slate-500 truncate">{r.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => {
                    navigate('/reels');
                    setOpen(false);
                  }}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Open /reels Feed
                </button>
                <button
                  onClick={() => {
                    resetDemoData();
                    setOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-rose-600"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Demo Data
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
