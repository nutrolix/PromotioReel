import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Briefcase,
  Eye,
  Flag,
  Heart,
  Share2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DealType } from '../types';
import { formatCompactNumber, formatINR, getDealTypeShort } from '../utils';
import { ReelVisualPlayer } from '../components/reel/ReelVisualPlayer';
import { EmptyState } from '../components/ui/Primitives';

export const PublicReelsPage: React.FC = () => {
  const {
    state,
    navigate,
    toggleReelLike,
    toggleReelSave,
    openHireModal,
    openReportModal,
    pushToast,
  } = useApp();

  const [category, setCategory] = useState<string>('All');
  const [cityFilter, setCityFilter] = useState<string>('All Cities');
  const [dealTypeFilter, setDealTypeFilter] = useState<'all' | DealType>('all');

  const publicReels = useMemo(() => {
    return state.reels.filter((r) => {
      if (r.visibility !== 'public' || !r.brandApproved) return false;
      if (category !== 'All' && r.niche !== category) return false;
      if (cityFilter !== 'All Cities' && r.city !== cityFilter) return false;
      if (dealTypeFilter !== 'all' && r.dealType !== dealTypeFilter) return false;
      return true;
    });
  }, [state.reels, category, cityFilter, dealTypeFilter]);

  const categories = ['All', ...state.settings.categories.slice(0, 7)];

  const handleShare = (reelId: string) => {
    const link = `${window.location.origin}/#/reels?id=${reelId}`;
    navigator.clipboard?.writeText(link).catch(() => {});
    pushToast('Reel link copied!', link, 'info');
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-white flex flex-col">
      {/* Compact Sticky Dark Top Filter Bar */}
      <header className="sticky top-0 z-30 bg-[#09090B]/92 backdrop-blur-md border-b border-white/10">
        <div className="max-w-[1380px] mx-auto px-3 sm:px-6 py-2.5 flex items-center gap-3">
          <button
            onClick={() => navigate(state.activeRoleView === 'guest' ? '/' : `/${state.activeRoleView}/dashboard`)}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 transition-colors"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          {/* Horizontal Category Filter Scroll */}
          <div className="flex-1 overflow-x-auto no-scrollbar flex items-center gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  category === cat
                    ? 'bg-white text-zinc-950'
                    : 'bg-white/8 text-zinc-300 hover:bg-white/15'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-2 shrink-0">
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="h-8 px-2.5 rounded-lg bg-white/10 text-xs text-white border border-white/15 outline-none"
            >
              <option className="text-slate-900">All Cities</option>
              {state.settings.cities.map((c) => (
                <option key={c} className="text-slate-900">
                  {c}
                </option>
              ))}
            </select>
            <select
              value={dealTypeFilter}
              onChange={(e) => setDealTypeFilter(e.target.value as 'all' | DealType)}
              className="h-8 px-2.5 rounded-lg bg-white/10 text-xs text-white border border-white/15 outline-none"
            >
              <option value="all" className="text-slate-900">All Formats</option>
              <option value="local_visit" className="text-slate-900">Local Visit</option>
              <option value="d2c_shipping" className="text-slate-900">D2C Shipping</option>
              <option value="digital_ugc" className="text-slate-900">Digital UGC</option>
            </select>
          </div>
        </div>
      </header>

      {/* Vertical Scroll-Snap Discovery Stage */}
      {publicReels.length === 0 ? (
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white text-slate-900 rounded-2xl overflow-hidden">
            <EmptyState
              icon={<Eye className="w-6 h-6" />}
              title="No approved reels match these filters"
              description="Only brand-approved public reels appear here. Try clearing your city or category filter."
              actionLabel="Reset Filters"
              onAction={() => {
                setCategory('All');
                setCityFilter('All Cities');
                setDealTypeFilter('all');
              }}
            />
          </div>
        </div>
      ) : (
        <div className="flex-1 h-[calc(100dvh-57px)] overflow-y-auto snap-y snap-mandatory no-scrollbar">
          {publicReels.map((reel) => (
            <section
              key={reel.id}
              className="snap-start snap-always h-[calc(100dvh-57px)] w-full flex items-center justify-center px-0 md:px-6 py-0 md:py-5"
            >
              <div className="w-full h-full md:max-w-[920px] flex items-stretch justify-center gap-6">
                {/* 9:16 Reel Stage */}
                <div className="relative w-full h-full md:w-[390px] lg:w-[410px] md:rounded-3xl overflow-hidden border-0 md:border md:border-white/12 shadow-2xl shrink-0 bg-zinc-950">
                  <ReelVisualPlayer
                    reel={reel}
                    autoPlay
                    onDoubleTapLike={() => {
                      if (!reel.likedByUser) toggleReelLike(reel.id);
                    }}
                    className="w-full h-full"
                    controlsBottomOffset="bottom-2"
                  />

                  {/* Right-Side Dark Glass Interaction Rail */}
                  <div
                    className="absolute right-3 bottom-24 z-30 flex flex-col items-center gap-3.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <motion.button
                      whileTap={{ scale: 0.86 }}
                      onClick={() => toggleReelLike(reel.id)}
                      className="flex flex-col items-center gap-1"
                      aria-label="Like reel"
                    >
                      <span
                        className={`w-11 h-11 rounded-full backdrop-blur-md border border-white/15 flex items-center justify-center transition-colors ${
                          reel.likedByUser ? 'bg-rose-500 text-white' : 'bg-black/45 text-white hover:bg-black/65'
                        }`}
                      >
                        <Heart className={`w-5 h-5 ${reel.likedByUser ? 'fill-white' : ''}`} />
                      </span>
                      <span className="font-mono text-[11px] font-semibold tabular-nums">
                        {formatCompactNumber(reel.likes)}
                      </span>
                    </motion.button>

                    <button
                      onClick={() => openHireModal(reel)}
                      className="flex flex-col items-center gap-1"
                      aria-label="Hire creator for similar reel"
                    >
                      <span className="w-11 h-11 rounded-full bg-gradient-to-br from-indigo-500 to-rose-500 text-white flex items-center justify-center shadow-lg border border-white/25 hover:scale-105 transition-transform">
                        <Briefcase className="w-5 h-5" />
                      </span>
                      <span className="text-[10px] font-bold text-rose-200 tracking-tight">
                        Hire
                      </span>
                    </button>

                    <button
                      onClick={() => toggleReelSave(reel.id)}
                      className="flex flex-col items-center gap-1"
                      aria-label="Save reel"
                    >
                      <span
                        className={`w-11 h-11 rounded-full backdrop-blur-md border border-white/15 flex items-center justify-center transition-colors ${
                          reel.savedByUser ? 'bg-indigo-600 text-white' : 'bg-black/45 text-white hover:bg-black/65'
                        }`}
                      >
                        <Bookmark className={`w-5 h-5 ${reel.savedByUser ? 'fill-white' : ''}`} />
                      </span>
                      <span className="text-[10px] font-medium text-white/85">Save</span>
                    </button>

                    <button
                      onClick={() => handleShare(reel.id)}
                      className="flex flex-col items-center gap-1"
                      aria-label="Share reel"
                    >
                      <span className="w-11 h-11 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/15 flex items-center justify-center text-white">
                        <Share2 className="w-4 h-4" />
                      </span>
                      <span className="text-[10px] font-medium text-white/85">Share</span>
                    </button>

                    <div className="flex flex-col items-center gap-0.5 text-white/85">
                      <Eye className="w-4 h-4" />
                      <span className="font-mono text-[10px] tabular-nums">
                        {formatCompactNumber(reel.views)}
                      </span>
                    </div>

                    <button
                      onClick={() => openReportModal(reel)}
                      className="w-9 h-9 rounded-full bg-black/40 hover:bg-rose-600/80 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/80 hover:text-white transition-colors"
                      aria-label="Report reel"
                      title="Report / Flag Reel"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Bottom Caption Overlay (STRICT ANTI-LEAKAGE: no phone, email, or @handle) */}
                  <div
                    className="absolute left-4 right-18 bottom-6 z-20 text-white"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <button
                        onClick={() => navigate(`/c/${reel.creatorUsername}`)}
                        className="text-sm font-bold hover:underline inline-flex items-center gap-1"
                      >
                        {reel.creatorDisplayName}
                        {reel.creatorVerified && (
                          <BadgeCheck className="w-4 h-4 text-indigo-400 shrink-0" />
                        )}
                      </button>
                      <span className="text-white/50">·</span>
                      <span className="text-xs text-white/80">{reel.city}</span>
                    </div>

                    <p className="text-xs text-zinc-200 leading-relaxed line-clamp-2">
                      {reel.caption}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-zinc-300">
                      <span className="font-semibold text-white">
                        From {formatINR(reel.startingPrice)}
                      </span>
                      <span className="text-white/40">·</span>
                      <span>Approved for: {reel.brandName}</span>
                      <span className="text-white/40">·</span>
                      <span className={reel.asciDisclosure ? 'text-emerald-300' : 'text-amber-300'}>
                        {reel.asciDisclosure ? '#ad / Paid Partnership' : 'Disclosure Pending'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Desktop Side Info & Quick Booking Panel */}
                <aside className="hidden md:flex flex-col justify-between flex-1 bg-zinc-900/70 backdrop-blur-md border border-white/10 rounded-3xl p-7">
                  <div>
                    <div className="text-xs font-medium text-zinc-400 flex items-center gap-2">
                      <span>{reel.niche}</span>
                      <span>·</span>
                      <span>{getDealTypeShort(reel.dealType)}</span>
                      <span>·</span>
                      <span>{reel.city}</span>
                    </div>

                    <h2 className="text-2xl font-bold text-white mt-3 leading-snug">
                      {reel.title}
                    </h2>
                    <p className="text-sm text-zinc-300 mt-3 leading-relaxed">
                      {reel.caption}
                    </p>

                    <div className="mt-6 pt-5 border-t border-white/10 grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-[11px] text-zinc-400">Starting Reel Rate</p>
                        <p className="font-mono text-xl font-bold text-white mt-0.5 tabular-nums">
                          {formatINR(reel.startingPrice)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-zinc-400">Showcase Views</p>
                        <p className="font-mono text-xl font-bold text-white mt-0.5 tabular-nums">
                          {formatCompactNumber(reel.views)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5 text-xs">
                      <p className="font-semibold text-white">
                        Approved for: {reel.brandName}
                      </p>
                      <p className="text-zinc-400">
                        Creator contact details (phone, email, personal @handle) stay masked until you fund a booking in escrow.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-6">
                    <button
                      onClick={() => openHireModal(reel)}
                      className="w-full h-12 rounded-xl bg-gradient-to-r from-indigo-600 to-rose-500 hover:from-indigo-500 hover:to-rose-400 text-white text-sm font-bold transition-all"
                    >
                      Hire for Similar Reel · From {formatINR(reel.startingPrice)}
                    </button>
                    <button
                      onClick={() => navigate(`/c/${reel.creatorUsername}`)}
                      className="w-full h-11 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-semibold transition-colors"
                    >
                      View Creator Media Kit
                    </button>
                  </div>
                </aside>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
