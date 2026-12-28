import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  FileCheck,
  LayoutDashboard,
  Link2,
  Lock,
  MessageSquare,
  RefreshCw,
  Settings,
  ShieldAlert,
  Upload,
  UserCircle,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppShell, ShellNavItem } from '../components/layout/AppShell';
import { AntiLeakageChat } from '../components/chat/AntiLeakageChat';
import { EmptyState, StatusLabel } from '../components/ui/Primitives';
import { DealType } from '../types';
import {
  formatCompactNumber,
  formatCountdown,
  formatDateShort,
  formatINR,
  getDealTypeShort,
  getOrderPipelineIndex,
  getOrderStatusMeta,
  isValidPAN,
  ORDER_PIPELINE_STEPS,
} from '../utils';

interface CreatorPanelProps {
  initialTab?: string;
}

export const CreatorPanel: React.FC<CreatorPanelProps> = ({ initialTab = 'dashboard' }) => {
  const {
    state,
    activeCreator,
    navigate,
    simulateSocialOAuth,
    updateCreatorProfile,
    submitCreatorKyc,
    applyToCampaign,
    createPrivateReviewReel,
    submitOrderDraft,
    submitLiveUrlAndAsci,
    raiseOrderDispute,
    toggleReelPortfolio,
    openInvoiceModal,
    switchRoleView,
    resetDemoData,
    pushToast,
  } = useApp();

  const [tab, setTab] = useState(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  // Campaign apply state
  const [dealFilter, setDealFilter] = useState<'all' | DealType>('all');
  const [cityFilter, setCityFilter] = useState('All');
  const [applyingCampaignId, setApplyingCampaignId] = useState<string | null>(null);
  const [pitch, setPitch] = useState('');
  const [proposedRate, setProposedRate] = useState(2800);
  const [deliveryDays, setDeliveryDays] = useState(3);

  // Order workspace state
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [draftFileName, setDraftFileName] = useState('');
  const [draftObjectUrl, setDraftObjectUrl] = useState<string | undefined>(undefined);
  const [liveUrl, setLiveUrl] = useState('');
  const [asciChecks, setAsciChecks] = useState({
    paidPartnershipTag: true,
    noCopyrightedAudio: true,
    briefPointsCovered: true,
  });
  const [disputeReason, setDisputeReason] = useState('');

  // Standalone Private Upload Studio state
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploadNiche, setUploadNiche] = useState(activeCreator?.primaryNiche || 'Food & Cafe');
  const [uploadDealType, setUploadDealType] = useState<DealType>('local_visit');
  const [uploadPin, setUploadPin] = useState('2468');
  const [watermarkOnly, setWatermarkOnly] = useState(true);
  const [requestShowcase, setRequestShowcase] = useState(false);
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadObjectUrl, setUploadObjectUrl] = useState<string | undefined>(undefined);
  const [createdToken, setCreatedToken] = useState<string | null>(null);

  // KYC form state
  const [panInput, setPanInput] = useState(activeCreator?.kyc.panNumber || '');
  const [holderName, setHolderName] = useState(activeCreator?.kyc.accountHolderName || '');
  const [upiInput, setUpiInput] = useState(activeCreator?.kyc.upiId || '');
  const [ifscInput, setIfscInput] = useState(activeCreator?.kyc.ifscCode || '');
  const [gstinInput, setGstinInput] = useState(activeCreator?.kyc.gstin || '');

  // Rate card state
  const [reelPrice, setReelPrice] = useState(activeCreator?.rateCard.promotionReel.price || 2800);
  const [storyPrice, setStoryPrice] = useState(activeCreator?.rateCard.storySet.price || 900);
  const [collabPrice, setCollabPrice] = useState(activeCreator?.rateCard.collabPost.price || 3600);
  const [visitPrice, setVisitPrice] = useState(activeCreator?.rateCard.localStoreVisit.price || 3200);
  const [ugcPrice, setUgcPrice] = useState(activeCreator?.rateCard.digitalUgcAd.price || 2400);

  // Chat thread selection
  const [activeThreadId, setActiveThreadId] = useState('ORD-2405');

  const creator = activeCreator!;
  const myOrders = useMemo(
    () => state.orders.filter((o) => o.creatorId === creator.id),
    [state.orders, creator.id]
  );
  const myReels = useMemo(
    () => state.reels.filter((r) => r.creatorId === creator.id),
    [state.reels, creator.id]
  );
  const myLedger = useMemo(
    () => state.ledger.filter((l) => l.creatorName === creator.displayName),
    [state.ledger, creator.displayName]
  );
  const openCampaigns = useMemo(
    () =>
      state.campaigns.filter((c) => {
        if (c.status !== 'open' || c.visibility !== 'public') return false;
        if (dealFilter !== 'all' && c.dealType !== dealFilter) return false;
        if (cityFilter !== 'All' && c.city !== cityFilter && c.city !== 'Pan India') return false;
        return true;
      }),
    [state.campaigns, dealFilter, cityFilter]
  );

  const totalEarned = myLedger
    .filter((l) => l.escrowStatus === 'Released')
    .reduce((acc, l) => acc + l.netCreatorPayout, 0);
  const heldInEscrow = myLedger
    .filter((l) => l.escrowStatus === 'Held' || l.escrowStatus === 'Frozen')
    .reduce((acc, l) => acc + l.netCreatorPayout, 0);
  const pendingReviewOrders = myOrders.filter((o) =>
    ['under_review', 'draft_submitted', 'live_link_submitted'].includes(o.status)
  );
  const revisionOrders = myOrders.filter((o) => o.status === 'revision_requested');

  const navItems: ShellNavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'explore', label: 'Explore Campaigns', icon: <Compass className="w-4 h-4" />, badge: openCampaigns.length },
    { id: 'orders', label: 'My Orders', icon: <Briefcase className="w-4 h-4" />, badge: revisionOrders.length },
    { id: 'upload', label: 'Upload & Private Share', icon: <Upload className="w-4 h-4" /> },
    { id: 'portfolio', label: 'Portfolio / Media Kit', icon: <UserCircle className="w-4 h-4" /> },
    { id: 'earnings', label: 'Earnings & KYC', icon: <Wallet className="w-4 h-4" /> },
    { id: 'messages', label: 'Messages', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const handleVideoPick = (
    e: React.ChangeEvent<HTMLInputElement>,
    setterName: (n: string) => void,
    setterUrl: (u?: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setterName(file.name);
    const url = URL.createObjectURL(file);
    setterUrl(url);
    pushToast('Video attached locally', `${file.name} · Preview compressed 720p mode`, 'info');
  };

  const selectedOrder =
    myOrders.find((o) => o.id === selectedOrderId) || myOrders[0];

  return (
    <AppShell
      roleLabel="Creator Panel"
      navItems={navItems}
      activeTab={tab}
      onSelectTab={setTab}
      userTitle={creator.displayName}
      userSubtitle={`${creator.city} · ${creator.primaryNiche}`}
      headerAction={
        <button
          onClick={() => setTab('upload')}
          className="h-9 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <Upload className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Private Review Link</span>
        </button>
      }
    >
      {/* DASHBOARD */}
      {tab === 'dashboard' && (
        <div className="space-y-6">
          {/* Action alerts */}
          {(creator.kyc.status !== 'verified' || revisionOrders.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {creator.kyc.status !== 'verified' && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 text-xs text-amber-900">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">KYC {creator.kyc.status.replace('_', ' ')}</p>
                      <p className="mt-0.5">Payouts stay locked until PAN & bank/UPI are verified.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setTab('earnings')}
                    className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold shrink-0"
                  >
                    Fix KYC
                  </button>
                </div>
              )}
              {revisionOrders.length > 0 && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 text-xs text-rose-900">
                    <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">
                        {revisionOrders.length} Revision Requested
                      </p>
                      <p className="mt-0.5">Check brand feedback timestamps inside My Orders.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setTab('orders')}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold shrink-0"
                  >
                    View Order
                  </button>
                </div>
              )}
            </div>
          )}

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {[
              { label: 'Total Earned', val: formatINR(totalEarned), accent: 'text-emerald-700' },
              { label: 'Held in Escrow', val: formatINR(heldInEscrow), accent: 'text-indigo-700' },
              { label: 'Pending Review', val: String(pendingReviewOrders.length), accent: 'text-amber-700' },
              { label: 'Active Orders', val: String(myOrders.length), accent: 'text-slate-900' },
              { label: 'Profile Views', val: formatCompactNumber(creator.profileViews), accent: 'text-slate-900' },
              { label: 'Portfolio Likes', val: formatCompactNumber(creator.portfolioLikes), accent: 'text-rose-600' },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white border border-slate-200 rounded-2xl p-4">
                <p className="text-[11px] font-medium text-slate-500">{kpi.label}</p>
                <p className={`font-mono text-xl font-bold mt-1 tabular-nums ${kpi.accent}`}>
                  {kpi.val}
                </p>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => setTab('upload')}
              className="text-left p-5 rounded-2xl bg-slate-900 text-white hover:bg-slate-800 transition-colors"
            >
              <Link2 className="w-5 h-5 text-rose-400 mb-3" />
              <p className="text-sm font-bold">Create Private Review Link</p>
              <p className="text-xs text-slate-300 mt-1">
                Share uncompressed draft videos with optional 4-digit PIN protection.
              </p>
            </button>
            <button
              onClick={() => setTab('portfolio')}
              className="text-left p-5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 transition-colors"
            >
              <BadgeCheck className="w-5 h-5 text-indigo-600 mb-3" />
              <p className="text-sm font-bold text-slate-900">Update Rate Card</p>
              <p className="text-xs text-slate-500 mt-1">
                Manage cash-only pricing for Reels, Store Visits & UGC ads.
              </p>
            </button>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(`https://promotionreel.com/c/${creator.username}`).catch(() => {});
                pushToast('Bio link copied!', `promotionreel.com/c/${creator.username}`);
              }}
              className="text-left p-5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 transition-colors"
            >
              <Copy className="w-5 h-5 text-emerald-600 mb-3" />
              <p className="text-sm font-bold text-slate-900">Share Bio Link</p>
              <p className="text-xs text-slate-500 mt-1 font-mono truncate">
                promotionreel.com/c/{creator.username}
              </p>
            </button>
          </div>

          {/* Active Order Deadlines */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Upcoming Deadlines & Orders</h2>
              <button
                onClick={() => setTab('orders')}
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                Open Workspace
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {myOrders.map((o) => {
                const meta = getOrderStatusMeta(o.status);
                return (
                  <div
                    key={o.id}
                    onClick={() => {
                      setSelectedOrderId(o.id);
                      setTab('orders');
                    }}
                    className="px-6 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {o.campaignTitle}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {o.id} · {o.brandName} · {getDealTypeShort(o.dealType)}
                      </p>
                    </div>
                    <div className="flex items-center gap-5 shrink-0">
                      {o.autoReleaseDeadline && (
                        <span className="inline-flex items-center gap-1 font-mono text-xs text-amber-700 tabular-nums">
                          <Clock className="w-3.5 h-3.5" />
                          {formatCountdown(o.autoReleaseDeadline)}
                        </span>
                      )}
                      <StatusLabel label={meta.label} tone={meta.tone} />
                      <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                        {formatINR(o.creatorNetPayout)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* EXPLORE CAMPAIGNS */}
      {tab === 'explore' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  ['all', 'All Deals'],
                  ['local_visit', 'Local Visit'],
                  ['d2c_shipping', 'D2C Shipping'],
                  ['digital_ugc', 'Digital UGC'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setDealFilter(id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                    dealFilter === id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium outline-none"
            >
              <option>All</option>
              {state.settings.cities.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          {openCampaigns.length === 0 ? (
            <EmptyState
              icon={<Compass className="w-6 h-6" />}
              title="No open campaigns match"
              description="Clear your deal type or city filter to browse all cash-only brand briefs."
              actionLabel="Reset Filters"
              onAction={() => {
                setDealFilter('all');
                setCityFilter('All');
              }}
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {openCampaigns.map((cmp) => (
                <div
                  key={cmp.id}
                  className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-xs font-medium text-slate-500">
                        {cmp.brandName} · {cmp.city} · {getDealTypeShort(cmp.dealType)}
                      </p>
                      <span className="font-mono text-lg font-extrabold text-emerald-700 tabular-nums shrink-0">
                        {formatINR(cmp.budgetPerCreator)}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-1.5">{cmp.title}</h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{cmp.goal}</p>

                    <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                      <p>
                        <strong>Deliverables:</strong> {cmp.deliverables.join(' · ')}
                      </p>
                      <p>
                        <strong>Talking Points:</strong> {cmp.scriptPointers}
                      </p>
                      <p>
                        <strong>Review Window:</strong> {cmp.reviewWindowHours}h auto-release
                        {cmp.asciRequired ? ' · #ad ASCI Required' : ''}
                      </p>
                    </div>
                  </div>

                  {applyingCampaignId === cmp.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        applyToCampaign(cmp.id, pitch, proposedRate, deliveryDays);
                        setApplyingCampaignId(null);
                        setPitch('');
                      }}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                    >
                      <textarea
                        required
                        rows={2}
                        value={pitch}
                        onChange={(e) => setPitch(e.target.value)}
                        placeholder="Short pitch: why your audience fits this brief..."
                        className="w-full p-2.5 text-xs rounded-lg border border-slate-200 bg-white outline-none"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          min={state.settings.minBudget}
                          value={proposedRate}
                          onChange={(e) => setProposedRate(Number(e.target.value))}
                          className="h-9 px-2.5 font-mono text-xs rounded-lg border border-slate-200 bg-white"
                          placeholder="Rate ₹"
                        />
                        <input
                          type="number"
                          min={1}
                          max={14}
                          value={deliveryDays}
                          onChange={(e) => setDeliveryDays(Number(e.target.value))}
                          className="h-9 px-2.5 font-mono text-xs rounded-lg border border-slate-200 bg-white"
                          placeholder="Days"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setApplyingCampaignId(null)}
                          className="px-3 py-1.5 text-xs font-medium text-slate-600"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
                        >
                          Submit Pitch
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500">
                        {cmp.applications.length} application(s) · {cmp.creatorsNeeded} spots
                      </span>
                      <button
                        onClick={() => {
                          setProposedRate(cmp.budgetPerCreator);
                          setApplyingCampaignId(cmp.id);
                        }}
                        className="h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
                      >
                        Apply with Pitch
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MY ORDERS & DELIVERABLE WORKSPACE */}
      {tab === 'orders' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-2.5">
            {myOrders.map((o) => {
              const meta = getOrderStatusMeta(o.status);
              const isSelected = selectedOrder?.id === o.id;
              return (
                <button
                  key={o.id}
                  onClick={() => setSelectedOrderId(o.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-colors ${
                    isSelected
                      ? 'bg-indigo-50/70 border-indigo-400'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-mono font-semibold">{o.id}</span>
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {formatINR(o.creatorNetPayout)}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900 mt-1 truncate">
                    {o.campaignTitle}
                  </p>
                  <div className="mt-2">
                    <StatusLabel label={meta.label} tone={meta.tone} />
                  </div>
                </button>
              );
            })}
          </div>

          {selectedOrder && (
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs text-slate-500">
                    {selectedOrder.id} · {selectedOrder.brandName} ·{' '}
                    {getDealTypeShort(selectedOrder.dealType)}
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 mt-1">
                    {selectedOrder.campaignTitle}
                  </h2>
                </div>
                <button
                  onClick={() => navigate(`/review/${selectedOrder.reviewToken}`)}
                  className="h-9 px-3.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open Review Link
                </button>
              </div>

              {/* Pipeline */}
              <div className="grid grid-cols-5 gap-2">
                {ORDER_PIPELINE_STEPS.map((st, idx) => {
                  const activeIdx = getOrderPipelineIndex(selectedOrder.status);
                  const reached = idx <= activeIdx;
                  return (
                    <div key={st.label} className="text-center">
                      <div
                        className={`h-1.5 rounded-full mb-2 ${
                          reached ? 'bg-indigo-600' : 'bg-slate-200'
                        }`}
                      />
                      <span
                        className={`text-[11px] font-semibold ${
                          reached ? 'text-indigo-700' : 'text-slate-400'
                        }`}
                      >
                        {st.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Auto-release timer */}
              {selectedOrder.autoReleaseDeadline && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2 text-xs text-amber-900 font-medium">
                  <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    <strong className="font-mono tabular-nums">
                      {formatCountdown(selectedOrder.autoReleaseDeadline)}
                    </strong>{' '}
                    before automatic approval & escrow release.
                  </span>
                </div>
              )}

              {/* Upload Draft Step */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <p className="text-xs font-bold text-slate-900">
                  1. Upload Draft Video for Private Review (MP4/MOV · max 60s · 720p compressed preview)
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="h-9 px-4 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Choose Video File
                    <input
                      type="file"
                      accept="video/mp4,video/quicktime,video/*"
                      className="hidden"
                      onChange={(e) => handleVideoPick(e, setDraftFileName, setDraftObjectUrl)}
                    />
                  </label>
                  <span className="text-xs text-slate-500 font-mono truncate">
                    {draftFileName || selectedOrder.draftFileName || 'No new file chosen'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      submitOrderDraft(selectedOrder.id, {
                        fileName: draftFileName || 'draft_cut_v2.mp4',
                        objectUrl: draftObjectUrl,
                        watermarkedOnly: true,
                      })
                    }
                    className="h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold ml-auto"
                  >
                    Submit Draft
                  </button>
                </div>
              </div>

              {/* Live URL + ASCI Checklist */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <p className="text-xs font-bold text-slate-900">
                  2. Submit Final Live Post URL & ASCI Compliance Checklist
                </p>
                <input
                  type="url"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder={selectedOrder.livePostUrl || 'https://instagram.com/reel/...'}
                  className="w-full h-10 px-3 text-xs rounded-lg border border-slate-200 bg-white outline-none focus:border-indigo-500"
                />
                <div className="space-y-1.5 text-xs text-slate-700">
                  {(
                    [
                      ['paidPartnershipTag', 'Video includes Paid Partnership / #ad tag'],
                      ['noCopyrightedAudio', 'No copyrighted unlicensed audio used'],
                      ['briefPointsCovered', 'All brand brief talking points covered'],
                    ] as const
                  ).map(([k, lbl]) => (
                    <label key={k} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={asciChecks[k]}
                        onChange={(e) =>
                          setAsciChecks((prev) => ({ ...prev, [k]: e.target.checked }))
                        }
                        className="rounded text-indigo-600"
                      />
                      <span>{lbl}</span>
                    </label>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (
                      state.settings.requireAsciCheckbox &&
                      (!asciChecks.paidPartnershipTag ||
                        !asciChecks.noCopyrightedAudio ||
                        !asciChecks.briefPointsCovered)
                    ) {
                      pushToast('Complete ASCI checklist', 'Check all 3 compliance items first.', 'warning');
                      return;
                    }
                    submitLiveUrlAndAsci(
                      selectedOrder.id,
                      liveUrl || 'https://instagram.com/reel/PromotionReelLiveDemo',
                      asciChecks
                    );
                  }}
                  className="h-9 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <FileCheck className="w-3.5 h-3.5" />
                  Submit Live Link
                </button>
              </div>

              {/* Raise Dispute */}
              <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  placeholder="Optional dispute note if brief changed or brand unresponsive..."
                  className="flex-1 h-9 px-3 text-xs rounded-lg border border-slate-200 outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    raiseOrderDispute(
                      selectedOrder.id,
                      disputeReason || 'Unresolved delivery / approval conflict',
                      'Creator attached timeline & chat evidence inside workspace.'
                    )
                  }
                  className="h-9 px-4 rounded-lg border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold shrink-0"
                >
                  Raise Dispute
                </button>
              </div>

              {/* Audit Trail */}
              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-900 mb-3">Activity Audit Log</p>
                <div className="space-y-2">
                  {selectedOrder.auditTrail.map((ev) => (
                    <div key={ev.id} className="text-xs flex justify-between gap-4 text-slate-600">
                      <span>
                        <strong className="text-slate-800">{ev.actor}:</strong> {ev.summary}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400 shrink-0 tabular-nums">
                        {formatDateShort(ev.timestamp)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* UPLOAD & PRIVATE REVIEW LINK STUDIO */}
      {tab === 'upload' && (
        <div className="max-w-3xl bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Standalone Upload & Private Brand Review Link Studio
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Share crisp draft promo reels with any brand — no WhatsApp compression or Google Drive chaos. Production target: Cloudflare R2 / Bunny Stream with 720p FFmpeg transcoding.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const reel = createPrivateReviewReel({
                title: uploadTitle || 'Brand Draft Reel Preview',
                caption: uploadCaption || 'Private draft awaiting feedback.',
                niche: uploadNiche,
                dealType: uploadDealType,
                pin: uploadPin,
                watermarkedOnly: watermarkOnly,
                fileName: uploadFileName || 'draft_720p.mp4',
                objectUrl: uploadObjectUrl,
                durationSec: 30,
                requestShowcase,
              });
              setCreatedToken(reel.reviewToken || null);
            }}
            className="space-y-4"
          >
            <div className="p-5 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 text-center">
              <Upload className="w-6 h-6 text-indigo-600 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-800">
                {uploadFileName || 'Select Draft Reel Video (MP4 / MOV)'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Guidelines: max {state.settings.maxVideoDurationSec}s · max {state.settings.maxVideoResolution} compressed preview
              </p>
              <label className="mt-3 inline-flex h-9 px-4 rounded-lg bg-slate-900 text-white text-xs font-semibold items-center cursor-pointer hover:bg-slate-800">
                Browse Video
                <input
                  type="file"
                  accept="video/mp4,video/quicktime,video/*"
                  className="hidden"
                  onChange={(e) => handleVideoPick(e, setUploadFileName, setUploadObjectUrl)}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="Monsoon Iced Coffee Promo Draft"
                  className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Niche</label>
                <select
                  value={uploadNiche}
                  onChange={(e) => setUploadNiche(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 bg-white outline-none"
                >
                  {state.settings.categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <textarea
              value={uploadCaption}
              onChange={(e) => setUploadCaption(e.target.value)}
              rows={2}
              placeholder="Caption / notes for the brand reviewer..."
              className="w-full p-3 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Optional 4-Digit Review PIN
                </label>
                <input
                  type="text"
                  maxLength={4}
                  value={uploadPin}
                  onChange={(e) => setUploadPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="2468"
                  className="w-full h-10 px-3 font-mono text-sm rounded-xl border border-slate-200 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Format</label>
                <select
                  value={uploadDealType}
                  onChange={(e) => setUploadDealType(e.target.value as DealType)}
                  className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 bg-white outline-none"
                >
                  <option value="local_visit">Local In-Store Visit</option>
                  <option value="d2c_shipping">D2C Product Shipping</option>
                  <option value="digital_ugc">Digital UGC Ad Video</option>
                </select>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-700">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={watermarkOnly}
                  onChange={(e) => setWatermarkOnly(e.target.checked)}
                  className="rounded text-indigo-600"
                />
                <span>Enable Watermarked Preview Only overlay</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requestShowcase}
                  onChange={(e) => setRequestShowcase(e.target.checked)}
                  className="rounded text-indigo-600"
                />
                <span>Request Showcase Approval (enters Admin review before public feed)</span>
              </label>
            </div>

            <button
              type="submit"
              className="h-11 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
            >
              Generate Private Review Link
            </button>
          </form>

          {createdToken && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-emerald-900">Private link generated!</p>
                <p className="font-mono text-xs text-emerald-800 mt-0.5">
                  promotionreel.com/review/{createdToken}
                  {uploadPin ? ` · PIN ${uploadPin}` : ''}
                </p>
              </div>
              <button
                onClick={() => navigate(`/review/${createdToken}`)}
                className="px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
              >
                Open Preview
              </button>
            </div>
          )}
        </div>
      )}

      {/* PORTFOLIO / MEDIA KIT */}
      {tab === 'portfolio' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Public Portfolio & Media Kit</h2>
              <p className="font-mono text-xs text-indigo-600 mt-1">
                promotionreel.com/c/{creator.username}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => simulateSocialOAuth(creator.id, 'Instagram')}
                className="h-9 px-3.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Sync Instagram OAuth
              </button>
              <button
                onClick={() => navigate(`/c/${creator.username}`)}
                className="h-9 px-3.5 rounded-lg bg-slate-900 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Preview Media Kit
              </button>
            </div>
          </div>

          {/* Metrics Snapshot */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs text-slate-500">Followers ({creator.metrics.platform})</p>
              <p className="font-mono text-2xl font-bold mt-1 tabular-nums">
                {formatCompactNumber(creator.metrics.followers)}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs text-slate-500">Avg. Reel Views</p>
              <p className="font-mono text-2xl font-bold mt-1 tabular-nums">
                {formatCompactNumber(creator.metrics.avgReelViews)}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs text-slate-500">Engagement Rate</p>
              <p className="font-mono text-2xl font-bold mt-1 tabular-nums">
                {creator.metrics.engagementRate}%
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs text-slate-500">Authenticity Score</p>
              <p className="font-mono text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
                {creator.metrics.authenticityScore}/100
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Simulated OAuth Sync — connect Meta Instagram Graph API & YouTube Data API v3 in production.
          </p>

          {/* Rate Card Editor */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Cash-Only Rate Card (INR)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                ['1 Reel', reelPrice, setReelPrice],
                ['Story Set', storyPrice, setStoryPrice],
                ['Collab Post', collabPrice, setCollabPrice],
                ['Store Visit', visitPrice, setVisitPrice],
                ['UGC Ad', ugcPrice, setUgcPrice],
              ].map(([label, val, setter]) => (
                <div key={label as string}>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    {label as string}
                  </label>
                  <input
                    type="number"
                    min={500}
                    step={100}
                    value={val as number}
                    onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                    className="w-full h-10 px-3 font-mono text-sm rounded-xl border border-slate-200 tabular-nums"
                  />
                </div>
              ))}
            </div>
            <button
              onClick={() =>
                updateCreatorProfile(creator.id, {
                  rateCard: {
                    ...creator.rateCard,
                    promotionReel: { ...creator.rateCard.promotionReel, price: reelPrice },
                    storySet: { ...creator.rateCard.storySet, price: storyPrice },
                    collabPost: { ...creator.rateCard.collabPost, price: collabPrice },
                    localStoreVisit: { ...creator.rateCard.localStoreVisit, price: visitPrice },
                    digitalUgcAd: { ...creator.rateCard.digitalUgcAd, price: ugcPrice },
                  },
                })
              }
              className="h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
            >
              Save Rate Card
            </button>
          </div>

          {/* Portfolio Reels Toggles */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Portfolio Reel Visibility</h3>
            <div className="divide-y divide-slate-100">
              {myReels.map((r) => (
                <div key={r.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{r.title}</p>
                    <p className="text-xs text-slate-500">
                      {r.brandName} · Visibility: {r.visibility}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleReelPortfolio(r.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border shrink-0 ${
                      r.showOnPortfolio
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    {r.showOnPortfolio ? 'Shown on Media Kit' : 'Hidden'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* EARNINGS, WALLET & KYC */}
      {tab === 'earnings' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs text-slate-500">Lifetime Settled Payouts</p>
              <p className="font-mono text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
                {formatINR(totalEarned)}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs text-slate-500">Held in Escrow</p>
              <p className="font-mono text-2xl font-bold text-indigo-700 mt-1 tabular-nums">
                {formatINR(heldInEscrow)}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs text-slate-500">KYC & Payout Gate</p>
              <p className="mt-2">
                <StatusLabel
                  label={
                    creator.kyc.status === 'verified'
                      ? 'Verified · Unlocked'
                      : `${creator.kyc.status.replace('_', ' ')} · Locked`
                  }
                  tone={creator.kyc.status === 'verified' ? 'emerald' : 'amber'}
                />
              </p>
            </div>
          </div>

          {/* Earnings Table */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Transaction & TDS Ledger</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold">Order</th>
                    <th className="text-left px-4 py-3 font-semibold">Brand</th>
                    <th className="text-right px-4 py-3 font-semibold">Gross Fee</th>
                    <th className="text-right px-4 py-3 font-semibold">Fee %</th>
                    <th className="text-right px-4 py-3 font-semibold">TDS (excl. GST)</th>
                    <th className="text-right px-4 py-3 font-semibold">Net Payout</th>
                    <th className="text-left px-4 py-3 font-semibold">Status</th>
                    <th className="text-right px-4 py-3 font-semibold">Statement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myLedger.map((entry) => {
                    const order = state.orders.find((o) => o.id === entry.orderId);
                    return (
                      <tr key={entry.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-mono font-semibold">{entry.orderId}</td>
                        <td className="px-4 py-3">{entry.brandName}</td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums">
                          {formatINR(entry.grossCampaignFee)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums">
                          {entry.commissionPct}%
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-amber-700">
                          -{formatINR(entry.tdsAmount)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-emerald-700">
                          {formatINR(entry.netCreatorPayout)}
                        </td>
                        <td className="px-4 py-3">{entry.escrowStatus}</td>
                        <td className="px-4 py-3 text-right">
                          {order && (
                            <button
                              onClick={() => openInvoiceModal(order)}
                              className="text-indigo-600 font-semibold hover:underline"
                            >
                              View
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* KYC Form */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">KYC & Payout Account Verification</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Missing PAN triggers a higher fallback TDS rate ({state.settings.missingPanTdsPct}% placeholder — consult CA).
                </p>
              </div>
              {creator.kyc.status === 'verified' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <Lock className="w-5 h-5 text-amber-600 shrink-0" />
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!isValidPAN(panInput)) {
                  pushToast('Invalid PAN format', 'Example valid format: ABCDE1234F', 'warning');
                  return;
                }
                submitCreatorKyc(creator.id, {
                  panNumber: panInput,
                  accountHolderName: holderName || creator.displayName,
                  bankAccountMasked: creator.kyc.bankAccountMasked || '•••• •••• 7821',
                  ifscCode: ifscInput || 'HDFC0001042',
                  upiId: upiInput,
                  gstin: gstinInput || undefined,
                });
              }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">PAN Number</label>
                <input
                  type="text"
                  maxLength={10}
                  value={panInput}
                  onChange={(e) => setPanInput(e.target.value.toUpperCase())}
                  placeholder="ABCDE1234F"
                  className="w-full h-10 px-3 font-mono text-sm rounded-xl border border-slate-200 uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Account Holder Name</label>
                <input
                  type="text"
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">UPI ID</label>
                <input
                  type="text"
                  value={upiInput}
                  onChange={(e) => setUpiInput(e.target.value)}
                  placeholder="name@okhdfcbank"
                  className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Bank IFSC</label>
                <input
                  type="text"
                  value={ifscInput}
                  onChange={(e) => setIfscInput(e.target.value.toUpperCase())}
                  className="w-full h-10 px-3 font-mono text-sm rounded-xl border border-slate-200 uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Optional GSTIN (if registered)
                </label>
                <input
                  type="text"
                  maxLength={15}
                  value={gstinInput}
                  onChange={(e) => setGstinInput(e.target.value.toUpperCase())}
                  className="w-full h-10 px-3 font-mono text-sm rounded-xl border border-slate-200 uppercase"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                >
                  Submit for KYC Verification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MESSAGES */}
      {tab === 'messages' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 space-y-2">
            {[
              { id: 'ORD-2405', orderId: 'ORD-2405', label: 'BrewHouse Cafe', sub: 'Funded · Cold Foam ASMR' },
              { id: 'inq-brewhouse-nisha', label: 'BrewHouse Cafe (Inquiry)', sub: 'Pre-Funding · Sanitizer Active' },
            ].map((th) => (
              <button
                key={th.id}
                onClick={() => setActiveThreadId(th.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors ${
                  activeThreadId === th.id
                    ? 'bg-indigo-50 border-indigo-400'
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <p className="text-sm font-bold text-slate-900">{th.label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{th.sub}</p>
              </button>
            ))}
          </div>
          <div className="lg:col-span-8">
            <AntiLeakageChat
              threadId={activeThreadId}
              orderId={activeThreadId.startsWith('ORD-') ? activeThreadId : undefined}
              title={
                activeThreadId.startsWith('ORD-')
                  ? `Order ${activeThreadId} · Brand Chat`
                  : 'Pre-Funding Inquiry Chat'
              }
              subtitle="Test anti-leakage filter by typing a phone number or @handle in the inquiry thread."
            />
          </div>
        </div>
      )}

      {/* SETTINGS */}
      {tab === 'settings' && (
        <div className="max-w-2xl bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          <div>
            <h2 className="text-base font-bold text-slate-900">Account & Role Switching</h2>
            <p className="text-xs text-slate-500 mt-1">
              Switch smoothly to your Brand Owner workspace without losing existing orders.
            </p>
            <div className="flex flex-wrap gap-2.5 mt-4">
              <button
                onClick={() => switchRoleView('brand')}
                className="h-10 px-4 rounded-xl bg-slate-900 text-white text-xs font-semibold"
              >
                Switch to Brand Owner Panel
              </button>
              <button
                onClick={resetDemoData}
                className="h-10 px-4 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold"
              >
                Reset Demo Data
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
