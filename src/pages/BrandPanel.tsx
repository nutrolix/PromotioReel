import React, { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  Bookmark,
  Briefcase,
  CreditCard,
  Eye,
  FilePlus2,
  Globe,
  Grid,
  LayoutDashboard,
  Lock,
  MessageSquare,
  PlaySquare,
  Search,
  Settings,
  Truck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppShell, ShellNavItem } from '../components/layout/AppShell';
import { AntiLeakageChat } from '../components/chat/AntiLeakageChat';
import { EscrowCheckoutModal } from '../components/modals/EscrowCheckoutModal';
import { EmptyState, StatusLabel } from '../components/ui/Primitives';
import { CreatorProfile, DealType, OrderStatus } from '../types';
import {
  formatCompactNumber,
  formatDateShort,
  formatINR,
  getDealTypeShort,
  getOrderStatusMeta,
  isValidGSTIN,
} from '../utils';

interface BrandPanelProps {
  initialTab?: string;
}

export const BrandPanel: React.FC<BrandPanelProps> = ({ initialTab = 'dashboard' }) => {
  const {
    state,
    activeBrand,
    navigate,
    toggleSaveCreator,
    createCampaign,
    logCourierTracking,
    toggleOrderReelPublic,
    raiseOrderDispute,
    openInvoiceModal,
    openConfirm,
    updateBrandProfile,
    switchRoleView,
    resetDemoData,
    pushToast,
  } = useApp();

  const [tab, setTab] = useState(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  // Discovery filters
  const [searchQ, setSearchQ] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [nicheFilter, setNicheFilter] = useState('All');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [minAuthScore, setMinAuthScore] = useState(0);
  const [maxPrice, setMaxPrice] = useState(15000);
  const [viewMode, setViewMode] = useState<'grid' | 'reel'>('grid');

  // Booking Escrow modal state
  const [bookingCreator, setBookingCreator] = useState<CreatorProfile | null>(null);

  // Post Campaign state
  const [campTitle, setCampTitle] = useState('');
  const [campGoal, setCampGoal] = useState('');
  const [campDealType, setCampDealType] = useState<DealType>('local_visit');
  const [campNiche, setCampNiche] = useState('Food & Cafe');
  const [campCity, setCampCity] = useState('Navi Mumbai');
  const [campStoreAddr, setCampStoreAddr] = useState('');
  const [campProductDetails, setCampProductDetails] = useState('');
  const [campBudget, setCampBudget] = useState(3000);
  const [campCreatorsNeeded, setCampCreatorsNeeded] = useState(2);
  const [campScript, setCampScript] = useState('');
  const [campReviewHours, setCampReviewHours] = useState<48 | 72>(48);
  const [campVisibility, setCampVisibility] = useState<'public' | 'invite_only'>('public');

  // Orders filters & shipping tracking input
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');
  const [courierInput, setCourierInput] = useState('BlueDart');
  const [trackingInput, setTrackingInput] = useState('');

  // Settings
  const [gstinInput, setGstinInput] = useState(activeBrand?.gstin || '');

  // Chat thread
  const [activeThreadId, setActiveThreadId] = useState('ORD-2405');

  const brand = activeBrand!;

  const filteredCreators = useMemo(
    () =>
      state.creators.filter((c) => {
        if (c.suspended) return false;
        if (searchQ && !`${c.displayName} ${c.city} ${c.primaryNiche}`.toLowerCase().includes(searchQ.toLowerCase()))
          return false;
        if (cityFilter !== 'All' && c.city !== cityFilter) return false;
        if (nicheFilter !== 'All' && c.primaryNiche !== nicheFilter) return false;
        if (verifiedOnly && !c.verifiedBadge) return false;
        if (c.metrics.authenticityScore < minAuthScore) return false;
        if (c.rateCard.promotionReel.price > maxPrice) return false;
        return true;
      }),
    [state.creators, searchQ, cityFilter, nicheFilter, verifiedOnly, minAuthScore, maxPrice]
  );

  const brandOrders = useMemo(
    () =>
      state.orders.filter((o) =>
        orderFilter === 'all' ? true : o.status === orderFilter
      ),
    [state.orders, orderFilter]
  );

  const pendingReviews = state.orders.filter((o) =>
    ['under_review', 'draft_submitted', 'revision_requested'].includes(o.status)
  );
  const lockedEscrow = state.ledger
    .filter((l) => l.escrowStatus === 'Held' || l.escrowStatus === 'Frozen')
    .reduce((sum, l) => sum + l.grossCampaignFee, 0);
  const approvedReelsCount = state.reels.filter((r) => r.brandApproved && r.visibility === 'public').length;
  const estReach = state.reels
    .filter((r) => r.brandApproved && r.visibility === 'public')
    .reduce((sum, r) => sum + r.views, 0);

  const navItems: ShellNavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'discover', label: 'Discover Creators', icon: <Users className="w-4 h-4" /> },
    { id: 'post', label: 'Post Campaign', icon: <FilePlus2 className="w-4 h-4" /> },
    { id: 'orders', label: 'Campaigns & Orders', icon: <Briefcase className="w-4 h-4" />, badge: pendingReviews.length },
    { id: 'review', label: 'Private Review Studio', icon: <PlaySquare className="w-4 h-4" /> },
    { id: 'saved', label: 'Saved & Collections', icon: <Bookmark className="w-4 h-4" /> },
    { id: 'payments', label: 'Payments & Invoices', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'messages', label: 'Messages', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const handleTogglePublic = (orderId: string, nextVal: boolean) => {
    if (nextVal) {
      openConfirm({
        title: 'Publish Reel to PromotionReel Public Feed?',
        message:
          'Making this reel public adds it immediately to /reels for social proof and creator portfolio showcase. Creator contact remains hidden.',
        confirmLabel: 'Approve & Publish',
        onConfirm: () => toggleOrderReelPublic(orderId, true),
      });
    } else {
      toggleOrderReelPublic(orderId, false);
    }
  };

  return (
    <AppShell
      roleLabel="Brand Owner Panel"
      navItems={navItems}
      activeTab={tab}
      onSelectTab={setTab}
      userTitle={brand.businessName}
      userSubtitle={`${brand.businessType} · ${brand.city}`}
      headerAction={
        <button
          onClick={() => setTab('post')}
          className="h-9 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <FilePlus2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Post Campaign</span>
        </button>
      }
    >
      {/* DASHBOARD */}
      {tab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: 'Active Campaigns', val: String(state.campaigns.filter((c) => c.status === 'open').length) },
              { label: 'Locked in Escrow', val: formatINR(lockedEscrow), accent: 'text-indigo-700' },
              { label: 'Pending Reviews', val: String(pendingReviews.length), accent: 'text-amber-700' },
              { label: 'Approved Public Reels', val: String(approvedReelsCount), accent: 'text-emerald-700' },
              { label: 'Est. Showcase Reach', val: formatCompactNumber(estReach) },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white border border-slate-200 rounded-2xl p-4">
                <p className="text-[11px] font-medium text-slate-500">{kpi.label}</p>
                <p className={`font-mono text-xl font-bold mt-1 tabular-nums ${kpi.accent || 'text-slate-900'}`}>
                  {kpi.val}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">Pending Action Queue</h2>
                <button onClick={() => setTab('review')} className="text-xs font-semibold text-indigo-600 hover:underline">
                  Review Studio
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {pendingReviews.map((o) => (
                  <div key={o.id} className="px-6 py-4 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{o.campaignTitle}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {o.creatorDisplayName} · {o.id} · {o.makePublicApproved ? 'Public' : 'Private Draft'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleTogglePublic(o.id, !o.makePublicApproved)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                          o.makePublicApproved
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700'
                        }`}
                      >
                        {o.makePublicApproved ? 'Public in /reels' : 'Make Public'}
                      </button>
                      <button
                        onClick={() => navigate(`/review/${o.reviewToken}`)}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold"
                      >
                        Review Draft
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 space-y-3">
              <button
                onClick={() => setTab('post')}
                className="w-full text-left p-5 rounded-2xl bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
              >
                <FilePlus2 className="w-5 h-5 mb-2.5" />
                <p className="text-sm font-bold">Post a Cash-Only Brief</p>
                <p className="text-xs text-indigo-100 mt-1">
                  Local visit, D2C shipping, or Digital UGC video rights.
                </p>
              </button>
              <button
                onClick={() => navigate('/reels')}
                className="w-full text-left p-5 rounded-2xl bg-slate-900 text-white hover:bg-slate-800 transition-colors"
              >
                <PlaySquare className="w-5 h-5 text-rose-400 mb-2.5" />
                <p className="text-sm font-bold">Browse Approved Reels</p>
                <p className="text-xs text-slate-300 mt-1">
                  Watch verified creator promos and book in one click.
                </p>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SMART CREATOR DISCOVERY */}
      {tab === 'discover' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search city, niche, or creator..."
                className="w-full h-9 pl-9 pr-3 text-xs rounded-lg border border-slate-200 outline-none focus:border-indigo-500"
              />
            </div>
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-xs"
            >
              <option>All</option>
              {state.settings.cities.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select
              value={nicheFilter}
              onChange={(e) => setNicheFilter(e.target.value)}
              className="h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-xs"
            >
              <option>All</option>
              {state.settings.categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-mono"
            >
              <option value={15000}>Any Price</option>
              <option value={2000}>Under ₹2,000</option>
              <option value={4000}>Under ₹4,000</option>
              <option value={7000}>Under ₹7,000</option>
            </select>
            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer px-2">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="rounded text-indigo-600"
              />
              Verified Only
            </label>
            <div className="inline-flex p-0.5 bg-slate-100 rounded-lg ml-auto">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md ${viewMode === 'grid' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-500'}`}
                title="Grid View"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('reel')}
                className={`p-1.5 rounded-md ${viewMode === 'reel' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-500'}`}
                title="Quick Reel Preview View"
              >
                <PlaySquare className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span>Min Authenticity Score:</span>
            <input
              type="range"
              min={0}
              max={95}
              step={5}
              value={minAuthScore}
              onChange={(e) => setMinAuthScore(Number(e.target.value))}
              className="w-36 pr-slider"
            />
            <span className="font-mono font-semibold text-slate-800 tabular-nums">
              {minAuthScore}/100
            </span>
            <span className="ml-auto">{filteredCreators.length} creator(s)</span>
          </div>

          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredCreators.map((c) => {
                const isSaved = state.savedCreatorIds.includes(c.id);
                return (
                  <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-11 h-11 rounded-xl text-white font-bold text-sm flex items-center justify-center shrink-0"
                            style={{ backgroundColor: c.avatarColor }}
                          >
                            {c.avatarInitials}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <p className="text-sm font-bold text-slate-900">{c.displayName}</p>
                              {c.verifiedBadge && <BadgeCheck className="w-4 h-4 text-indigo-600" />}
                            </div>
                            <p className="text-xs text-slate-500">
                              {c.primaryNiche} · {c.city}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => toggleSaveCreator(c.id)}
                          className={`p-2 rounded-lg border transition-colors ${
                            isSaved ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'border-slate-200 text-slate-400 hover:text-slate-700'
                          }`}
                          aria-label="Save creator"
                        >
                          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-indigo-600' : ''}`} />
                        </button>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-center">
                        <div>
                          <p className="text-[10px] text-slate-400">Followers</p>
                          <p className="font-mono text-xs font-bold tabular-nums">
                            {formatCompactNumber(c.metrics.followers)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400">Engagement</p>
                          <p className="font-mono text-xs font-bold tabular-nums">
                            {c.metrics.engagementRate}%
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400">Auth Score</p>
                          <p
                            className={`font-mono text-xs font-bold tabular-nums ${
                              c.metrics.authenticityScore < 70 ? 'text-rose-600' : 'text-emerald-700'
                            }`}
                          >
                            {c.metrics.authenticityScore}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div>
                        <p className="text-[10px] text-slate-400">1 Promo Reel</p>
                        <p className="font-mono text-base font-extrabold text-slate-900 tabular-nums">
                          {formatINR(c.rateCard.promotionReel.price)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/c/${c.username}`)}
                          className="h-9 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Kit
                        </button>
                        <button
                          onClick={() => setBookingCreator(c)}
                          className="h-9 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                        >
                          Book Escrow
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredCreators.map((c) => {
                const reel = state.reels.find((r) => r.creatorId === c.id);
                return (
                  <div
                    key={c.id}
                    className="relative aspect-[9/16] rounded-2xl overflow-hidden bg-slate-900 border border-slate-200"
                    style={{ background: reel?.visualGradient || 'linear-gradient(155deg,#1e1b4b,#0f172a)' }}
                  >
                    {reel?.visualSrc && (
                      <img
                        src={reel.visualSrc}
                        alt={c.displayName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <p className="text-sm font-bold flex items-center gap-1">
                        {c.displayName}
                        {c.verifiedBadge && <BadgeCheck className="w-3.5 h-3.5 text-indigo-400" />}
                      </p>
                      <p className="text-[11px] text-white/75">
                        {c.city} · From {formatINR(c.rateCard.promotionReel.price)}
                      </p>
                      <button
                        onClick={() => setBookingCreator(c)}
                        className="mt-2 w-full py-1.5 rounded-lg bg-indigo-600 text-xs font-semibold"
                      >
                        Book Creator
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* POST CAMPAIGN BRIEF BUILDER */}
      {tab === 'post' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createCampaign({
              title: campTitle,
              goal: campGoal,
              niche: campNiche,
              city: campDealType === 'local_visit' ? campCity : 'Pan India',
              dealType: campDealType,
              storeAddress: campDealType === 'local_visit' ? campStoreAddr : undefined,
              productDetails: campDealType === 'd2c_shipping' ? campProductDetails : undefined,
              deliverables: ['1 Promotion Reel (30s)', '1 Story Set'],
              budgetPerCreator: campBudget,
              creatorsNeeded: campCreatorsNeeded,
              scriptPointers: campScript || 'Hook in first 2 seconds, natural lighting, clear brand CTA.',
              dosAndDonts: 'No competitor branding. Include #ad disclosure.',
              requiredHashtags: ['#ad', '#PaidPartnership'],
              deadline: new Date(Date.now() + 7 * 86400000).toISOString(),
              reviewWindowHours: campReviewHours,
              asciRequired: true,
              visibility: campVisibility,
            });
            setCampTitle('');
            setCampGoal('');
            setTab('dashboard');
          }}
          className="max-w-3xl bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <div>
            <h2 className="text-lg font-bold text-slate-900">Campaign Brief Builder</h2>
            <p className="text-xs text-slate-500 mt-1">
              Cash-only brief. Minimum budget enforced from Admin Settings ({formatINR(state.settings.minBudget)}).
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['local_visit', 'Local In-Store Visit'],
                ['d2c_shipping', 'D2C Product Shipping'],
                ['digital_ugc', 'Digital UGC Video'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setCampDealType(id)}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                  campDealType === id
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Campaign Title</label>
              <input
                required
                value={campTitle}
                onChange={(e) => setCampTitle(e.target.value)}
                placeholder="Weekend Cold Brew Launch Reel"
                className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Brand Goal</label>
              <textarea
                required
                rows={2}
                value={campGoal}
                onChange={(e) => setCampGoal(e.target.value)}
                placeholder="Drive weekend footfall or D2C product trial..."
                className="w-full p-3 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
              />
            </div>

            {campDealType === 'local_visit' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                  <select
                    value={campCity}
                    onChange={(e) => setCampCity(e.target.value)}
                    className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 bg-white"
                  >
                    {state.settings.cities.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Store Address</label>
                  <input
                    value={campStoreAddr}
                    onChange={(e) => setCampStoreAddr(e.target.value)}
                    placeholder="Sector 17, Vashi"
                    className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200"
                  />
                </div>
              </>
            )}

            {campDealType === 'd2c_shipping' && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Product Details & Courier SLA</label>
                <input
                  value={campProductDetails}
                  onChange={(e) => setCampProductDetails(e.target.value)}
                  placeholder="Sample kit shipped within 48h via Delhivery/BlueDart"
                  className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={campNiche}
                onChange={(e) => setCampNiche(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 bg-white"
              >
                {state.settings.categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Budget per Creator (₹)</label>
              <input
                type="number"
                min={state.settings.minBudget}
                step={100}
                value={campBudget}
                onChange={(e) => setCampBudget(Number(e.target.value))}
                className="w-full h-10 px-3 font-mono text-sm rounded-xl border border-slate-200 tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Creators Needed</label>
              <input
                type="number"
                min={1}
                max={20}
                value={campCreatorsNeeded}
                onChange={(e) => setCampCreatorsNeeded(Number(e.target.value))}
                className="w-full h-10 px-3 font-mono text-sm rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Auto-Release Window</label>
              <select
                value={campReviewHours}
                onChange={(e) => setCampReviewHours(Number(e.target.value) as 48 | 72)}
                className="w-full h-10 px-3 text-sm rounded-xl border border-slate-200 bg-white"
              >
                <option value={48}>48 hours</option>
                <option value={72}>72 hours</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Script Pointers / Do’s & Don’ts</label>
              <textarea
                rows={2}
                value={campScript}
                onChange={(e) => setCampScript(e.target.value)}
                placeholder="Key talking points, required shots, CTA..."
                className="w-full p-3 text-sm rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={campVisibility === 'public'}
                onChange={() => setCampVisibility('public')}
              />
              Publish publicly to Creator Board
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={campVisibility === 'invite_only'}
                onChange={() => setCampVisibility('invite_only')}
              />
              Invite-Only Private Brief
            </label>
          </div>

          <button
            type="submit"
            className="h-11 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
          >
            Publish Campaign Brief
          </button>
        </form>
      )}

      {/* ORDERS & ESCROW TRACKER */}
      {tab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', 'All'],
                ['funded_escrow_hold', 'Funded'],
                ['in_production', 'In Production'],
                ['under_review', 'Under Review'],
                ['revision_requested', 'Revision'],
                ['disputed_funds_frozen', 'Disputed'],
                ['settled_released', 'Settled'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setOrderFilter(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  orderFilter === id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {brandOrders.map((o) => {
              const meta = getOrderStatusMeta(o.status);
              return (
                <div key={o.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-500">
                        <span className="font-mono font-semibold">{o.id}</span> · {o.creatorDisplayName} · {getDealTypeShort(o.dealType)}
                      </p>
                      <h3 className="text-base font-bold text-slate-900 mt-0.5">{o.campaignTitle}</h3>
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <StatusLabel label={meta.label} tone={meta.tone} />
                        <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                          {o.makePublicApproved ? <Globe className="w-3.5 h-3.5 text-emerald-600" /> : <Lock className="w-3.5 h-3.5" />}
                          {o.makePublicApproved ? 'Public in /reels' : 'Private (Brand Only)'}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                        {formatINR(o.brandTotalPayable)}
                      </p>
                      <p className="text-[11px] text-slate-400">Escrow funded</p>
                    </div>
                  </div>

                  {/* D2C Courier Tracking input */}
                  {o.dealType === 'd2c_shipping' && o.status === 'funded_escrow_hold' && (
                    <div className="p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-100 flex flex-wrap items-center gap-2">
                      <Truck className="w-4 h-4 text-indigo-600 shrink-0" />
                      <input
                        value={courierInput}
                        onChange={(e) => setCourierInput(e.target.value)}
                        placeholder="Courier name"
                        className="h-8 px-2.5 text-xs rounded-lg border border-slate-200 bg-white w-28"
                      />
                      <input
                        value={trackingInput}
                        onChange={(e) => setTrackingInput(e.target.value)}
                        placeholder="Tracking ID (e.g. BD99281)"
                        className="h-8 px-2.5 text-xs rounded-lg border border-slate-200 bg-white flex-1 min-w-[140px]"
                      />
                      <button
                        onClick={() => {
                          if (!trackingInput.trim()) {
                            pushToast('Enter tracking ID', undefined, 'warning');
                            return;
                          }
                          logCourierTracking(o.id, courierInput, trackingInput.trim());
                          setTrackingInput('');
                        }}
                        className="h-8 px-3 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
                      >
                        Log Shipment
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => navigate(`/review/${o.reviewToken}`)}
                      className="h-8 px-3 rounded-lg bg-slate-900 text-white text-xs font-semibold"
                    >
                      Open Private Review
                    </button>
                    <button
                      onClick={() => handleTogglePublic(o.id, !o.makePublicApproved)}
                      className={`h-8 px-3 rounded-lg text-xs font-semibold border ${
                        o.makePublicApproved
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-indigo-50'
                      }`}
                    >
                      {o.makePublicApproved ? 'Set Private' : 'Approve & Make Public'}
                    </button>
                    <button
                      onClick={() => openInvoiceModal(o)}
                      className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Tax Invoice
                    </button>
                    {!['settled_released', 'resolved_refunded', 'disputed_funds_frozen'].includes(o.status) && (
                      <button
                        onClick={() =>
                          openConfirm({
                            title: `Freeze Escrow & Raise Dispute (${o.id})?`,
                            message:
                              'Escrow funds will freeze immediately and escalate to the Super Admin Dispute Resolution Center.',
                            confirmLabel: 'Freeze & Escalate',
                            destructive: true,
                            onConfirm: () =>
                              raiseOrderDispute(
                                o.id,
                                'Deliverables mismatch with brief',
                                'Brand requested arbitration review.'
                              ),
                          })
                        }
                        className="h-8 px-3 rounded-lg border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-50 ml-auto"
                      >
                        Raise Dispute
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PRIVATE REVIEW STUDIO */}
      {tab === 'review' && (
        <div className="space-y-4">
          <p className="text-xs text-slate-500">
            Default visibility for every submitted reel is <strong>Keep Private (Brand Only)</strong>. Toggle public to publish live into <span className="font-mono">/reels</span>.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.orders.map((o) => (
              <div key={o.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500">{o.id} · {o.creatorDisplayName}</p>
                  <p className="text-sm font-bold text-slate-900 mt-1">{o.campaignTitle}</p>
                  <p className="font-mono text-[11px] text-indigo-600 mt-1">
                    /review/{o.reviewToken} {o.reviewPin ? `· PIN ${o.reviewPin}` : ''}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => handleTogglePublic(o.id, !o.makePublicApproved)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      o.makePublicApproved
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    {o.makePublicApproved ? 'Public in /reels' : 'Private · Publish'}
                  </button>
                  <button
                    onClick={() => navigate(`/review/${o.reviewToken}`)}
                    className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Inspect
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SAVED & COLLECTIONS */}
      {tab === 'saved' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-3">
              Shortlisted Creators ({state.savedCreatorIds.length})
            </h3>
            {state.savedCreatorIds.length === 0 ? (
              <EmptyState
                icon={<Bookmark className="w-6 h-6" />}
                title="No saved creators yet"
                description="Save creators while browsing Discover Creators to build a campaign shortlist."
                actionLabel="Discover Creators"
                onAction={() => setTab('discover')}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {state.creators
                  .filter((c) => state.savedCreatorIds.includes(c.id))
                  .map((c) => (
                    <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{c.displayName}</p>
                        <p className="text-xs text-slate-500">
                          {c.city} · {formatINR(c.rateCard.promotionReel.price)}
                        </p>
                      </div>
                      <button
                        onClick={() => setBookingCreator(c)}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
                      >
                        Book
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PAYMENTS & INVOICES */}
      {tab === 'payments' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">Escrow Payments & GST Invoices</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold">Order</th>
                  <th className="text-left px-4 py-3 font-semibold">Date</th>
                  <th className="text-left px-4 py-3 font-semibold">Creator</th>
                  <th className="text-right px-4 py-3 font-semibold">Funded</th>
                  <th className="text-left px-4 py-3 font-semibold">Method</th>
                  <th className="text-right px-4 py-3 font-semibold">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.orders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-semibold">{o.id}</td>
                    <td className="px-4 py-3 tabular-nums">{formatDateShort(o.createdAt)}</td>
                    <td className="px-4 py-3">{o.creatorDisplayName}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold tabular-nums">
                      {formatINR(o.brandTotalPayable)}
                    </td>
                    <td className="px-4 py-3">{o.paymentMethod || 'UPI'}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => openInvoiceModal(o)}
                        className="text-indigo-600 font-semibold hover:underline"
                      >
                        Print / View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MESSAGES */}
      {tab === 'messages' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 space-y-2">
            {[
              { id: 'ORD-2405', label: 'Ananya K. (ORD-2405)', sub: 'Funded · Cold Foam ASMR' },
              { id: 'ORD-2407', label: 'Vikram T. (ORD-2407)', sub: 'Disputed · Immutable Evidence' },
              { id: 'inq-brewhouse-nisha', label: 'Nisha V. (Inquiry)', sub: 'Pre-Funding · Sanitizer Active' },
            ].map((th) => (
              <button
                key={th.id}
                onClick={() => setActiveThreadId(th.id)}
                className={`w-full text-left p-4 rounded-xl border ${
                  activeThreadId === th.id ? 'bg-indigo-50 border-indigo-400' : 'bg-white border-slate-200'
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
              title={activeThreadId}
            />
          </div>
        </div>
      )}

      {/* SETTINGS */}
      {tab === 'settings' && (
        <div className="max-w-2xl bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          <div className="space-y-3">
            <h2 className="text-base font-bold text-slate-900">Billing & GSTIN</h2>
            <div className="flex gap-2">
              <input
                value={gstinInput}
                onChange={(e) => setGstinInput(e.target.value.toUpperCase())}
                placeholder="27AABCB1234F1Z5"
                maxLength={15}
                className="flex-1 h-10 px-3 font-mono text-sm rounded-xl border border-slate-200 uppercase"
              />
              <button
                onClick={() => {
                  if (gstinInput && !isValidGSTIN(gstinInput)) {
                    pushToast('Invalid GSTIN format', 'Verify 15-character GSTIN.', 'warning');
                    return;
                  }
                  updateBrandProfile(brand.id, { gstin: gstinInput });
                }}
                className="h-10 px-4 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
              >
                Save GSTIN
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Role Switch & Demo Controls</h3>
            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={() => switchRoleView('creator')}
                className="h-10 px-4 rounded-xl bg-slate-900 text-white text-xs font-semibold"
              >
                Switch to Creator Panel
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

      {/* Escrow Checkout Modal */}
      {bookingCreator && (
        <EscrowCheckoutModal
          open={Boolean(bookingCreator)}
          onClose={() => setBookingCreator(null)}
          creator={bookingCreator}
          campaignTitle={`${bookingCreator.primaryNiche} Promo Reel for ${brand.businessName}`}
          dealType="local_visit"
          grossAmount={bookingCreator.rateCard.promotionReel.price}
          onSuccess={() => setTab('orders')}
        />
      )}
    </AppShell>
  );
};
