import React from 'react';
import { ArrowLeft, BadgeCheck, Copy, Lock, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCompactNumber, formatINR } from '../utils';
import { BrandLogo } from '../components/ui/Primitives';

interface PublicPortfolioPageProps {
  username: string;
}

export const PublicPortfolioPage: React.FC<PublicPortfolioPageProps> = ({ username }) => {
  const { state, navigate, openHireModal, pushToast } = useApp();

  const creator =
    state.creators.find((c) => c.username === username) || state.creators[0];

  const portfolioReels = state.reels.filter(
    (r) => r.creatorId === creator.id && r.showOnPortfolio && r.visibility === 'public'
  );

  const bioUrl = `promotionreel.com/c/${creator.username}`;

  const copyBio = () => {
    navigator.clipboard?.writeText(`https://${bioUrl}`).catch(() => {});
    pushToast('Bio link copied!', bioUrl);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-5xl mx-auto h-14 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/reels')}
              className="p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <BrandLogo />
          </div>
          <button
            onClick={copyBio}
            className="h-9 px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy Bio Link
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Profile Header */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">
          <div className="flex items-start gap-5">
            <div
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl text-white font-bold text-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: creator.avatarColor }}
            >
              {creator.avatarInitials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-extrabold text-slate-900">
                  {creator.displayName}
                </h1>
                {creator.verifiedBadge && (
                  <BadgeCheck className="w-5 h-5 text-indigo-600 shrink-0" />
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {creator.primaryNiche} · {creator.city}, {creator.state} · {creator.languages.join(', ')}
              </p>
              <p className="text-sm text-slate-700 mt-3 max-w-xl leading-relaxed">
                {creator.bio}
              </p>
              <p className="text-xs text-slate-400 mt-2 inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                Personal phone, email & social handle protected until escrow booking is funded.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              const targetReel = portfolioReels[0] || state.reels[0];
              openHireModal(targetReel);
            }}
            className="h-11 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center gap-2 shrink-0 whitespace-nowrap"
          >
            <ShieldCheck className="w-4 h-4" />
            Book via Escrow
          </button>
        </section>

        {/* Verified Audience Metrics */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Verified Followers', val: formatCompactNumber(creator.metrics.followers) },
            { label: 'Avg. Reel Views', val: formatCompactNumber(creator.metrics.avgReelViews) },
            { label: 'Engagement Rate', val: `${creator.metrics.engagementRate}%` },
            {
              label: 'Authenticity Score',
              val: `${creator.metrics.authenticityScore} / 100`,
              warn: creator.metrics.authenticityScore < 70,
            },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs text-slate-500">{stat.label}</p>
              <p
                className={`font-mono text-2xl font-bold mt-1 tabular-nums ${
                  stat.warn ? 'text-rose-600' : 'text-slate-900'
                }`}
              >
                {stat.val}
              </p>
            </div>
          ))}
        </section>

        {/* Cash-Only Rate Card */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">Cash-Only Rate Card</h2>
            <span className="text-xs font-medium text-slate-500">
              {creator.rateCard.turnaroundDays} days turnaround · {creator.rateCard.revisionsIncluded} free revisions
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {[
              { label: '1 Promotion Reel', item: creator.rateCard.promotionReel },
              { label: '1 Story Set (3 frames)', item: creator.rateCard.storySet },
              { label: '1 Instagram Collab Post', item: creator.rateCard.collabPost },
              { label: '1 Local Store Visit Reel', item: creator.rateCard.localStoreVisit },
              { label: '1 Digital UGC Ad Video (no posting)', item: creator.rateCard.digitalUgcAd },
            ]
              .filter((row) => row.item.enabled)
              .map((row) => (
                <div key={row.label} className="py-3.5 flex items-center justify-between text-sm">
                  <span className="text-slate-700 font-medium">{row.label}</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    {formatINR(row.item.price)}
                  </span>
                </div>
              ))}
          </div>
        </section>

        {/* Brand-Approved Reels */}
        <section>
          <h2 className="text-lg font-bold text-slate-900 mb-4">
            Brand-Approved Portfolio Reels ({portfolioReels.length})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {portfolioReels.map((r) => (
              <button
                key={r.id}
                onClick={() => navigate('/reels')}
                className="group relative aspect-[9/16] rounded-2xl overflow-hidden bg-slate-900 text-left border border-slate-200"
                style={{ background: r.visualGradient }}
              >
                {r.visualSrc && (
                  <img
                    src={r.visualSrc}
                    alt={r.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <p className="text-[11px] text-white/75 truncate">{r.brandName}</p>
                  <p className="text-xs font-bold line-clamp-2 mt-0.5">{r.title}</p>
                  <p className="font-mono text-[11px] text-white/80 mt-1 tabular-nums">
                    {formatCompactNumber(r.views)} views
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
