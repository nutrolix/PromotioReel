import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  BadgeCheck,
  Bell,
  Download,
  Flag,
  Landmark,
  LayoutDashboard,
  Lock,
  Plus,
  Scale,
  Search,
  Settings,
  Shield,
  Trash2,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppShell, ShellNavItem } from '../components/layout/AppShell';
import { StatusLabel } from '../components/ui/Primitives';
import { CreatorProfile, FeeMode } from '../types';
import {
  exportLedgerCSV,
  formatCompactNumber,
  formatDateShort,
  formatDateTime,
  formatINR,
  getDealTypeShort,
} from '../utils';

export const AdminPanel: React.FC = () => {
  const {
    state,
    adminApproveKyc,
    adminRejectKyc,
    adminToggleVerifiedBadge,
    adminToggleSuspendCreator,
    adminToggleSuspendBrand,
    adminUpdateCreatorNote,
    adminModerateReel,
    adminDismissReport,
    adminLedgerAction,
    adminResolveDispute,
    adminUpdateSettings,
    adminSendBroadcast,
    openConfirm,
    resetDemoData,
    switchRoleView,
  } = useApp();

  const [tab, setTab] = useState('overview');

  // KYC Queue
  const [userTab, setUserTab] = useState<'creators' | 'brands' | 'pending_kyc' | 'verified' | 'suspended'>('creators');
  const [userSearch, setUserSearch] = useState('');
  const [inspectCreator, setInspectCreator] = useState<CreatorProfile | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [adminNoteDraft, setAdminNoteDraft] = useState('');

  // Moderation
  const [modTab, setModTab] = useState<'public' | 'pending' | 'reports' | 'hidden'>('reports');

  // Ledger
  const [ledgerSearch, setLedgerSearch] = useState('');

  // Disputes
  const disputedOrders = useMemo(
    () => state.orders.filter((o) => o.status === 'disputed_funds_frozen' || o.disputeResolution),
    [state.orders]
  );
  const [selectedDisputeId, setSelectedDisputeId] = useState<string | null>(
    disputedOrders[0]?.id || 'ORD-2407'
  );
  const [splitPct, setSplitPct] = useState(60);
  const [resolutionNote, setResolutionNote] = useState('');

  // Catalog settings inputs
  const [newCategory, setNewCategory] = useState('');
  const [newCity, setNewCity] = useState('');

  // Broadcast
  const [bcAudience, setBcAudience] = useState<'all_creators' | 'all_brands' | 'specific_user'>('all_creators');
  const [bcTitle, setBcTitle] = useState('');
  const [bcMsg, setBcMsg] = useState('');

  // Protect Admin Panel strictly behind role guard
  if (state.activeRoleView !== 'admin') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">Protected Super Admin Console</h1>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Access to <span className="font-mono">/admin</span> requires an Admin role. In production, enforce this server-side with Firebase Custom Claims / RBAC middleware.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <button
              onClick={() => switchRoleView('admin')}
              className="w-full h-10 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold"
            >
              Switch to Super Admin (Preview Mode)
            </button>
            <button
              onClick={() => switchRoleView('guest')}
              className="w-full h-10 rounded-xl border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  // KPIs
  const totalGMV = state.ledger.reduce((s, l) => s + l.grossCampaignFee, 0);
  const netRevenue = state.ledger.reduce((s, l) => s + l.commissionAmount, 0);
  const heldEscrow = state.ledger
    .filter((l) => l.escrowStatus === 'Held' || l.escrowStatus === 'Frozen')
    .reduce((s, l) => s + l.grossCampaignFee, 0);
  const releasedTotal = state.ledger
    .filter((l) => l.escrowStatus === 'Released' || l.escrowStatus === 'Partial Split')
    .reduce((s, l) => s + l.netCreatorPayout, 0);
  const refundedTotal = state.ledger.reduce((s, l) => s + l.brandRefundAmount, 0);
  const pendingKycCount = state.creators.filter((c) => c.kyc.status === 'pending' || c.kyc.status === 'missing_pan').length;
  const openDisputesCount = state.orders.filter((o) => o.status === 'disputed_funds_frozen').length;
  const openReportsCount = state.reports.filter((r) => r.status === 'open').length;

  const monthlyChartData = [
    { month: 'Oct', gmv: 11200, rev: 1680 },
    { month: 'Nov', gmv: 18400, rev: 2760 },
    { month: 'Dec', gmv: 24900, rev: 3735 },
    { month: 'Jan', gmv: totalGMV, rev: netRevenue },
  ];

  const dealTypeData = [
    {
      name: 'Local Visit',
      value: state.orders.filter((o) => o.dealType === 'local_visit').length,
      color: '#4F46E5',
    },
    {
      name: 'D2C Shipping',
      value: state.orders.filter((o) => o.dealType === 'd2c_shipping').length,
      color: '#10B981',
    },
    {
      name: 'Digital UGC',
      value: state.orders.filter((o) => o.dealType === 'digital_ugc').length,
      color: '#F43F5E',
    },
  ];

  const navItems: ShellNavItem[] = [
    { id: 'overview', label: 'Overview & KPIs', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'users', label: 'Users & KYC Queue', icon: <Users className="w-4 h-4" />, badge: pendingKycCount },
    { id: 'moderation', label: 'Reel Moderation', icon: <Video className="w-4 h-4" />, badge: openReportsCount },
    { id: 'ledger', label: 'Escrow Ledger', icon: <Landmark className="w-4 h-4" /> },
    { id: 'disputes', label: 'Dispute Center', icon: <Scale className="w-4 h-4" />, badge: openDisputesCount },
    { id: 'settings', label: 'Platform Settings', icon: <Settings className="w-4 h-4" /> },
    { id: 'broadcast', label: 'Broadcast & Audit', icon: <Bell className="w-4 h-4" /> },
  ];

  const filteredCreators = state.creators.filter((c) => {
    const q = userSearch.toLowerCase();
    if (q && !`${c.displayName} ${c.city} ${c.kyc.panNumber || ''}`.toLowerCase().includes(q)) return false;
    if (userTab === 'pending_kyc') return c.kyc.status === 'pending' || c.kyc.status === 'missing_pan';
    if (userTab === 'verified') return c.kyc.status === 'verified';
    if (userTab === 'suspended') return c.suspended;
    return true;
  });

  const filteredLedger = state.ledger.filter((l) => {
    const q = ledgerSearch.toLowerCase();
    return !q || `${l.orderId} ${l.brandName} ${l.creatorName} ${l.paSplitRef}`.toLowerCase().includes(q);
  });

  const selectedDispute =
    disputedOrders.find((d) => d.id === selectedDisputeId) || disputedOrders[0];

  const openReportItems = state.reports.filter((r) => r.status === 'open');

  return (
    <AppShell
      roleLabel="Protected Super Admin"
      navItems={navItems}
      activeTab={tab}
      onSelectTab={setTab}
      userTitle="Super Admin"
      userSubtitle="Server RBAC enforced in production"
      headerAction={
        <button
          onClick={() => exportLedgerCSV(state.ledger)}
          className="h-9 px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Export CSV</span>
        </button>
      }
    >
      {/* OVERVIEW & KPIS */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2.5 text-xs text-amber-900">
            <Shield className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Admin Preview Mode:</strong> All mutations persist live across Creator, Brand & Public Feed views. Production must enforce server-side RBAC on every admin endpoint.
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total GMV', val: formatINR(totalGMV) },
              { label: 'Net Platform Revenue', val: formatINR(netRevenue), accent: 'text-emerald-700' },
              { label: 'Locked in Escrow', val: formatINR(heldEscrow), accent: 'text-indigo-700' },
              { label: 'Active Creators / Brands', val: `${state.creators.length} / ${state.brands.length}` },
              { label: 'Pending KYC Approvals', val: String(pendingKycCount), accent: 'text-amber-700' },
              { label: 'Open Disputes', val: String(openDisputesCount), accent: 'text-rose-600' },
              { label: 'Reported Reels', val: String(openReportsCount), accent: 'text-rose-600' },
              { label: 'Commission Rate', val: `${state.settings.commissionPct}%` },
            ].map((k) => (
              <div key={k.label} className="bg-white border border-slate-200 rounded-2xl p-4">
                <p className="text-[11px] font-medium text-slate-500">{k.label}</p>
                <p className={`font-mono text-xl font-bold mt-1 tabular-nums ${k.accent || 'text-slate-900'}`}>
                  {k.val}
                </p>
              </div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-slate-900 mb-4">
                Monthly GMV vs Platform Commission (INR)
              </h3>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${formatCompactNumber(v)}`} />
                    <Tooltip formatter={(val) => formatINR(Number(val ?? 0))} />
                    <Bar dataKey="gmv" name="GMV" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="rev" name="Commission" fill="#10B981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col">
              <h3 className="text-sm font-bold text-slate-900 mb-2">Deal Type Breakdown</h3>
              <div className="h-[200px] flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={dealTypeData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={78} paddingAngle={4}>
                      {dealTypeData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-4 text-xs pt-2">
                {dealTypeData.map((d) => (
                  <span key={d.name} className="inline-flex items-center gap-1.5 text-slate-600">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                    {d.name} ({d.value})
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Urgent Action Queue */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Urgent Action Queue</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {openDisputesCount > 0 && (
                <div className="px-6 py-3.5 flex items-center justify-between gap-3">
                  <div className="text-xs">
                    <p className="font-bold text-rose-700">{openDisputesCount} Open Dispute(s) Requiring Arbitration</p>
                    <p className="text-slate-500 mt-0.5">24h triage SLA active</p>
                  </div>
                  <button onClick={() => setTab('disputes')} className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold">
                    Open Console
                  </button>
                </div>
              )}
              {pendingKycCount > 0 && (
                <div className="px-6 py-3.5 flex items-center justify-between gap-3">
                  <div className="text-xs">
                    <p className="font-bold text-amber-700">{pendingKycCount} Creator KYC / PAN Request(s)</p>
                    <p className="text-slate-500 mt-0.5">Payouts locked until approved</p>
                  </div>
                  <button onClick={() => { setUserTab('pending_kyc'); setTab('users'); }} className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold">
                    Review KYC
                  </button>
                </div>
              )}
              {openReportsCount > 0 && (
                <div className="px-6 py-3.5 flex items-center justify-between gap-3">
                  <div className="text-xs">
                    <p className="font-bold text-slate-900">{openReportsCount} Reported Reel(s) in Moderation Queue</p>
                    <p className="text-slate-500 mt-0.5">Check ASCI #ad & audio licensing</p>
                  </div>
                  <button onClick={() => { setModTab('reports'); setTab('moderation'); }} className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold">
                    Moderate
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* USERS & KYC QUEUE */}
      {tab === 'users' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['creators', 'All Creators'],
                  ['brands', 'All Brands'],
                  ['pending_kyc', `Pending KYC (${pendingKycCount})`],
                  ['verified', 'Verified'],
                  ['suspended', 'Suspended'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setUserTab(id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    userTab === id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search name, city, PAN..."
                className="w-full h-9 pl-9 pr-3 text-xs rounded-lg border border-slate-200 bg-white outline-none"
              />
            </div>
          </div>

          {userTab === 'brands' ? (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold">Brand</th>
                    <th className="text-left px-4 py-3 font-semibold">Type</th>
                    <th className="text-left px-4 py-3 font-semibold">City</th>
                    <th className="text-left px-4 py-3 font-semibold">GSTIN</th>
                    <th className="text-right px-4 py-3 font-semibold">Total Spent</th>
                    <th className="text-right px-4 py-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.brands.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-900">{b.businessName}</td>
                      <td className="px-4 py-3">{b.businessType}</td>
                      <td className="px-4 py-3">{b.city}</td>
                      <td className="px-4 py-3 font-mono">{b.gstin || '—'}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">{formatINR(b.totalSpent)}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => adminToggleSuspendBrand(b.id)}
                          className="text-xs font-semibold text-rose-600 hover:underline"
                        >
                          {b.suspended ? 'Unsuspend' : 'Suspend'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold">Creator</th>
                    <th className="text-left px-4 py-3 font-semibold">City / Niche</th>
                    <th className="text-left px-4 py-3 font-semibold">PAN</th>
                    <th className="text-right px-4 py-3 font-semibold">Auth Score</th>
                    <th className="text-left px-4 py-3 font-semibold">KYC Status</th>
                    <th className="text-right px-4 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCreators.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                          {c.displayName}
                          {c.verifiedBadge && <BadgeCheck className="w-3.5 h-3.5 text-indigo-600" />}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {c.city} · {c.primaryNiche}
                      </td>
                      <td className="px-4 py-3 font-mono">{c.kyc.panNumber || 'Missing'}</td>
                      <td
                        className={`px-4 py-3 text-right font-mono font-bold tabular-nums ${
                          c.metrics.authenticityScore < 70 ? 'text-rose-600' : 'text-emerald-700'
                        }`}
                      >
                        {c.metrics.authenticityScore}/100
                      </td>
                      <td className="px-4 py-3">
                        <StatusLabel
                          label={c.suspended ? 'Suspended' : c.kyc.status.replace('_', ' ')}
                          tone={
                            c.suspended
                              ? 'rose'
                              : c.kyc.status === 'verified'
                              ? 'emerald'
                              : 'amber'
                          }
                        />
                      </td>
                      <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => {
                            setInspectCreator(c);
                            setAdminNoteDraft(c.adminNote || '');
                          }}
                          className="text-indigo-600 font-semibold hover:underline"
                        >
                          Inspect
                        </button>
                        {c.kyc.status !== 'verified' && (
                          <button
                            onClick={() => adminApproveKyc(c.id)}
                            className="text-emerald-700 font-semibold hover:underline"
                          >
                            Approve
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* KYC Inspection Modal */}
          {inspectCreator && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <div onClick={() => setInspectCreator(null)} className="absolute inset-0 bg-slate-950/55 backdrop-blur-xs" />
              <div className="relative w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{inspectCreator.displayName}</h3>
                    <p className="text-xs text-slate-500">
                      {inspectCreator.city} · {inspectCreator.metrics.platform} OAuth Sync
                    </p>
                  </div>
                  <button onClick={() => setInspectCreator(null)} className="p-2 text-slate-400 hover:text-slate-700">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-6 space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div>
                      <p className="text-slate-500">PAN Number</p>
                      <p className="font-mono font-bold mt-0.5">{inspectCreator.kyc.panNumber || 'Not submitted'}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">UPI / Bank</p>
                      <p className="font-mono font-semibold mt-0.5">{inspectCreator.kyc.upiId || inspectCreator.kyc.bankAccountMasked || '—'}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Followers / Avg Views</p>
                      <p className="font-mono font-semibold mt-0.5">
                        {formatCompactNumber(inspectCreator.metrics.followers)} / {formatCompactNumber(inspectCreator.metrics.avgReelViews)}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Authenticity Score</p>
                      <p className={`font-mono font-bold mt-0.5 ${inspectCreator.metrics.authenticityScore < 70 ? 'text-rose-600' : 'text-emerald-700'}`}>
                        {inspectCreator.metrics.authenticityScore} / 100 {inspectCreator.metrics.authenticityScore < 70 && '(Warning)'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Admin Internal Note</label>
                    <div className="flex gap-2">
                      <input
                        value={adminNoteDraft}
                        onChange={(e) => setAdminNoteDraft(e.target.value)}
                        className="flex-1 h-9 px-3 rounded-lg border border-slate-200"
                      />
                      <button
                        onClick={() => adminUpdateCreatorNote(inspectCreator.id, adminNoteDraft)}
                        className="px-3 rounded-lg bg-slate-900 text-white font-semibold"
                      >
                        Save
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Reject KYC Reason (optional)</label>
                    <input
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="PAN mismatch or blurry document"
                      className="w-full h-9 px-3 rounded-lg border border-slate-200"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => {
                        adminApproveKyc(inspectCreator.id);
                        setInspectCreator(null);
                      }}
                      className="h-9 px-3.5 rounded-lg bg-emerald-600 text-white font-semibold"
                    >
                      Approve KYC
                    </button>
                    <button
                      onClick={() => {
                        adminRejectKyc(inspectCreator.id, rejectReason || 'Invalid PAN details');
                        setInspectCreator(null);
                      }}
                      className="h-9 px-3.5 rounded-lg bg-amber-600 text-white font-semibold"
                    >
                      Reject KYC
                    </button>
                    <button
                      onClick={() => adminToggleVerifiedBadge(inspectCreator.id)}
                      className="h-9 px-3.5 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-700 font-semibold"
                    >
                      Toggle Verified Badge
                    </button>
                    <button
                      onClick={() => {
                        adminToggleSuspendCreator(inspectCreator.id);
                        setInspectCreator(null);
                      }}
                      className="h-9 px-3.5 rounded-lg border border-rose-200 text-rose-700 font-semibold ml-auto"
                    >
                      {inspectCreator.suspended ? 'Unsuspend' : 'Suspend'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* REEL MODERATION */}
      {tab === 'moderation' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['reports', `User Reports (${openReportItems.length})`],
                ['public', 'Public Showcase'],
                ['pending', 'Pending Review'],
                ['hidden', 'Hidden / Removed'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setModTab(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  modTab === id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {modTab === 'reports' ? (
            <div className="space-y-3">
              {openReportItems.length === 0 ? (
                <div className="p-10 bg-white border border-slate-200 rounded-2xl text-center text-sm text-slate-500">
                  All user-reported reels have been resolved.
                </div>
              ) : (
                openReportItems.map((rep) => {
                  const reel = state.reels.find((r) => r.id === rep.reelId);
                  return (
                    <div key={rep.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1 max-w-2xl">
                        <div className="flex items-center gap-2 text-xs font-semibold text-rose-700">
                          <Flag className="w-3.5 h-3.5" />
                          <span>{rep.reason}</span>
                          <span className="text-slate-400">·</span>
                          <span className="text-slate-500">Reported by {rep.reportedByName}</span>
                        </div>
                        <p className="text-sm font-bold text-slate-900">{reel?.title || rep.reelId}</p>
                        <p className="text-xs text-slate-600">{rep.details}</p>
                        <p className="text-[11px] text-slate-500">
                          ASCI #ad tag: <strong>{reel?.asciDisclosure ? 'Present' : 'Missing'}</strong> · Brand Approved: <strong>{reel?.brandApproved ? 'Yes' : 'No'}</strong>
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 shrink-0">
                        <button
                          onClick={() => adminDismissReport(rep.id)}
                          className="h-8 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700"
                        >
                          Dismiss
                        </button>
                        <button
                          onClick={() => adminModerateReel(rep.reelId, 'hide', rep.reason)}
                          className="h-8 px-3 rounded-lg bg-amber-600 text-white text-xs font-semibold"
                        >
                          Hide from Feed
                        </button>
                        <button
                          onClick={() => adminModerateReel(rep.reelId, 'remove', rep.reason)}
                          className="h-8 px-3 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                        >
                          Takedown
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {state.reels
                .filter((r) => {
                  if (modTab === 'public') return r.visibility === 'public';
                  if (modTab === 'pending') return r.visibility === 'pending_review';
                  return r.visibility === 'hidden' || r.visibility === 'removed';
                })
                .map((r) => (
                  <div key={r.id} className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500">
                        {r.creatorDisplayName} · {r.niche} · {r.visibility}
                      </p>
                      <p className="text-sm font-bold text-slate-900 mt-1">{r.title}</p>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{r.caption}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                      <button
                        onClick={() => adminModerateReel(r.id, 'approve_feature')}
                        className="h-7 px-2.5 rounded-md bg-emerald-600 text-white text-[11px] font-semibold"
                      >
                        Approve & Feature
                      </button>
                      <button
                        onClick={() => adminModerateReel(r.id, 'hide')}
                        className="h-7 px-2.5 rounded-md border border-slate-200 text-slate-700 text-[11px] font-semibold"
                      >
                        Hide
                      </button>
                      <button
                        onClick={() => adminModerateReel(r.id, 'remove')}
                        className="h-7 px-2.5 rounded-md border border-rose-200 text-rose-700 text-[11px] font-semibold"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* DOUBLE-ENTRY ESCROW LEDGER */}
      {tab === 'ledger' && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900">
            Double-entry ledger & tax estimates shown for architecture preview. Connect Razorpay Route / Cashfree Easy Split nodal accounts + verify GST/TDS sections & rates with a Chartered Accountant before processing real money.
          </div>

          {/* Reconciliation summary bar */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
            <span className="font-semibold text-slate-700">Reconciliation:</span>
            <span className="font-mono tabular-nums">Total Inflow: <strong>{formatINR(totalGMV)}</strong></span>
            <span className="font-mono tabular-nums text-indigo-700">Held/Frozen: <strong>{formatINR(heldEscrow)}</strong></span>
            <span className="font-mono tabular-nums text-emerald-700">Released Net: <strong>{formatINR(releasedTotal)}</strong></span>
            <span className="font-mono tabular-nums text-rose-600">Refunded: <strong>{formatINR(refundedTotal)}</strong></span>
            <span className="font-mono tabular-nums text-slate-900">Platform Fees: <strong>{formatINR(netRevenue)}</strong></span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={ledgerSearch}
                onChange={(e) => setLedgerSearch(e.target.value)}
                placeholder="Search order ID, brand, split ref..."
                className="w-full h-9 pl-9 pr-3 text-xs rounded-lg border border-slate-200 bg-white outline-none"
              />
            </div>
            <button
              onClick={() => exportLedgerCSV(filteredLedger)}
              className="h-9 px-4 rounded-lg bg-slate-900 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Download CSV
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
            <table className="w-full text-[11px]">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="text-left px-3 py-3 font-semibold">Order</th>
                  <th className="text-left px-3 py-3 font-semibold">Brand → Creator</th>
                  <th className="text-left px-3 py-3 font-semibold">Format</th>
                  <th className="text-right px-3 py-3 font-semibold">Gross</th>
                  <th className="text-right px-3 py-3 font-semibold">Comm.</th>
                  <th className="text-right px-3 py-3 font-semibold">GST 18%</th>
                  <th className="text-right px-3 py-3 font-semibold">TDS</th>
                  <th className="text-right px-3 py-3 font-semibold">Net Payout</th>
                  <th className="text-left px-3 py-3 font-semibold">Status</th>
                  <th className="text-left px-3 py-3 font-semibold">Split Ref</th>
                  <th className="text-right px-3 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLedger.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="px-3 py-3 font-mono font-semibold">{l.orderId}</td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      {l.brandName} → {l.creatorName}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">{getDealTypeShort(l.dealType)}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">{formatINR(l.grossCampaignFee)}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">{formatINR(l.commissionAmount)}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">{formatINR(l.gstOnCommission)}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">{formatINR(l.tdsAmount)}</td>
                    <td className="px-3 py-3 text-right font-mono font-bold tabular-nums text-emerald-700">{formatINR(l.netCreatorPayout)}</td>
                    <td className="px-3 py-3 font-semibold">{l.escrowStatus}</td>
                    <td className="px-3 py-3 font-mono text-slate-500">{l.paSplitRef}</td>
                    <td className="px-3 py-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => adminLedgerAction(l.orderId, 'freeze')}
                        className="text-amber-700 font-semibold hover:underline"
                      >
                        Freeze
                      </button>
                      <button
                        onClick={() =>
                          openConfirm({
                            title: `Force Release Payout (${l.orderId})?`,
                            message: `Immediately release ${formatINR(l.netCreatorPayout)} to ${l.creatorName}.`,
                            confirmLabel: 'Force Release',
                            onConfirm: () => adminLedgerAction(l.orderId, 'force_release'),
                          })
                        }
                        className="text-emerald-700 font-semibold hover:underline"
                      >
                        Release
                      </button>
                      <button
                        onClick={() =>
                          openConfirm({
                            title: `Issue Refund (${l.orderId})?`,
                            message: `Refund campaign fee to ${l.brandName}.`,
                            confirmLabel: 'Issue Refund',
                            destructive: true,
                            onConfirm: () => adminLedgerAction(l.orderId, 'refund'),
                          })
                        }
                        className="text-rose-600 font-semibold hover:underline"
                      >
                        Refund
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SPLIT-SCREEN DISPUTE RESOLUTION CENTER */}
      {tab === 'disputes' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {disputedOrders.map((d) => (
              <button
                key={d.id}
                onClick={() => setSelectedDisputeId(d.id)}
                className={`px-3.5 py-2 rounded-xl border text-xs font-semibold ${
                  selectedDispute?.id === d.id
                    ? 'bg-rose-50 border-rose-400 text-rose-800'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                {d.id} · {d.brandName} ({d.disputeResolution ? 'Resolved' : '24h SLA'})
              </button>
            ))}
          </div>

          {selectedDispute ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Evidence bundle */}
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-rose-700 inline-flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {selectedDispute.disputeResolution ? 'Resolved Dispute' : 'Frozen in Escrow · 72h Arbitration SLA'}
                    </span>
                    <span className="font-mono text-sm font-bold tabular-nums">
                      {formatINR(selectedDispute.grossAmount)}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-2">
                    {selectedDispute.campaignTitle}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {selectedDispute.brandName} vs {selectedDispute.creatorDisplayName} · {getDealTypeShort(selectedDispute.dealType)}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-100 text-xs text-slate-700 space-y-1">
                  <p className="font-bold text-rose-900">Dispute Claim: {selectedDispute.disputeReason}</p>
                  <p>{selectedDispute.disputeEvidence}</p>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-900 mb-2">Immutable Chat Log</p>
                  <div className="space-y-2 max-h-48 overflow-y-auto p-3 rounded-xl bg-slate-50 border border-slate-200">
                    {state.messages
                      .filter((m) => m.threadId === selectedDispute.id)
                      .map((m) => (
                        <div key={m.id} className="text-xs">
                          <span className="font-bold text-slate-800">{m.senderName}: </span>
                          <span className="text-slate-600">{m.text}</span>
                        </div>
                      ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-900 mb-2">Order Audit Trail</p>
                  <div className="space-y-1.5 text-xs text-slate-600">
                    {selectedDispute.auditTrail.map((a) => (
                      <div key={a.id} className="flex justify-between gap-2">
                        <span><strong>{a.actor}:</strong> {a.summary}</span>
                        <span className="font-mono text-[10px] text-slate-400 shrink-0">{formatDateShort(a.timestamp)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Decision Panel */}
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                <h3 className="text-sm font-bold text-slate-900">Admin Arbitration Ruling</h3>

                {selectedDispute.disputeResolution ? (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1.5">
                    <p className="font-bold">Already Resolved</p>
                    <p>
                      Split: {selectedDispute.disputeResolution.creatorPct}% Creator ({formatINR(selectedDispute.disputeResolution.creatorAmount)}) / {selectedDispute.disputeResolution.brandPct}% Brand Refund ({formatINR(selectedDispute.disputeResolution.brandRefundAmount)})
                    </p>
                    <p className="text-emerald-800">Note: {selectedDispute.disputeResolution.internalNote}</p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs font-semibold">
                        <span>Creator Share: {splitPct}%</span>
                        <span>Brand Refund: {100 - splitPct}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={splitPct}
                        onChange={(e) => setSplitPct(Number(e.target.value))}
                        className="w-full pr-slider"
                      />
                      <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                          <p className="text-emerald-700">Creator Payout</p>
                          <p className="font-mono text-base font-bold text-emerald-900 tabular-nums mt-0.5">
                            {formatINR(Math.round((selectedDispute.creatorNetPayout * splitPct) / 100))}
                          </p>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <p className="text-slate-600">Brand Refund</p>
                          <p className="font-mono text-base font-bold text-slate-900 tabular-nums mt-0.5">
                            {formatINR(Math.round((selectedDispute.grossAmount * (100 - splitPct)) / 100))}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Mandatory Internal Resolution Note
                      </label>
                      <textarea
                        rows={3}
                        value={resolutionNote}
                        onChange={(e) => setResolutionNote(e.target.value)}
                        placeholder="Summarize evidence basis for this escrow split..."
                        className="w-full p-3 text-xs rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="space-y-2">
                      <button
                        onClick={() =>
                          adminResolveDispute(
                            selectedDispute.id,
                            'partial_split',
                            splitPct,
                            resolutionNote || `Partial split ${splitPct}/${100 - splitPct} based on draft evidence.`
                          )
                        }
                        className="w-full h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                      >
                        Apply Partial Split ({splitPct}% / {100 - splitPct}%)
                      </button>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() =>
                            adminResolveDispute(
                              selectedDispute.id,
                              'release_creator',
                              100,
                              resolutionNote || 'Released 100% to creator.'
                            )
                          }
                          className="h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                        >
                          Release 100% Creator
                        </button>
                        <button
                          onClick={() =>
                            adminResolveDispute(
                              selectedDispute.id,
                              'refund_brand',
                              0,
                              resolutionNote || 'Refunded 100% to brand.'
                            )
                          }
                          className="h-9 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                        >
                          Refund 100% Brand
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="p-10 bg-white border border-slate-200 rounded-2xl text-center text-sm text-slate-500">
              No active disputes.
            </div>
          )}
        </div>
      )}

      {/* LIVE REACTIVE PLATFORM SETTINGS */}
      {tab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <h3 className="text-sm font-bold text-slate-900">Commission, Fees & Tax Placeholders</h3>
            <p className="text-xs text-slate-500">
              Changes immediately update Landing Page Calculator, Escrow Checkout, and filters. Consult a CA before live tax enforcement.
            </p>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Commission %</label>
                <input
                  type="number"
                  min={0}
                  max={40}
                  value={state.settings.commissionPct}
                  onChange={(e) => adminUpdateSettings({ commissionPct: Number(e.target.value) })}
                  className="w-full h-10 px-3 font-mono rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Min Budget (₹)</label>
                <input
                  type="number"
                  min={100}
                  step={100}
                  value={state.settings.minBudget}
                  onChange={(e) => adminUpdateSettings({ minBudget: Number(e.target.value) })}
                  className="w-full h-10 px-3 font-mono rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Fee Mode</label>
                <select
                  value={state.settings.feeMode}
                  onChange={(e) => adminUpdateSettings({ feeMode: e.target.value as FeeMode })}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white"
                >
                  <option value="deduct_creator">Deduct from Creator</option>
                  <option value="add_brand">Add on Top for Brand</option>
                  <option value="split_50_50">Split 50/50</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Auto-Approve Timer</label>
                <select
                  value={state.settings.autoApproveHours}
                  onChange={(e) => adminUpdateSettings({ autoApproveHours: Number(e.target.value) as 48 | 72 })}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white"
                >
                  <option value={48}>48 hours</option>
                  <option value={72}>72 hours</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">GST Rate % (est.)</label>
                <input
                  type="number"
                  value={state.settings.gstRatePct}
                  onChange={(e) => adminUpdateSettings({ gstRatePct: Number(e.target.value) })}
                  className="w-full h-10 px-3 font-mono rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">TDS Rate % (with PAN)</label>
                <select
                  value={state.settings.tdsRatePct}
                  onChange={(e) => adminUpdateSettings({ tdsRatePct: Number(e.target.value) as 1 | 2 | 10 })}
                  className="w-full h-10 px-3 font-mono rounded-xl border border-slate-200 bg-white"
                >
                  <option value={1}>1%</option>
                  <option value={2}>2%</option>
                  <option value={10}>10%</option>
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="font-semibold text-slate-700">Show Site-Wide Alert Banner</span>
                <input
                  type="checkbox"
                  checked={state.settings.bannerEnabled}
                  onChange={(e) => adminUpdateSettings({ bannerEnabled: e.target.checked })}
                  className="rounded text-indigo-600"
                />
              </label>
              <input
                value={state.settings.bannerText}
                onChange={(e) => adminUpdateSettings({ bannerText: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-slate-200"
              />
            </div>

            <button
              onClick={resetDemoData}
              className="h-9 px-4 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50"
            >
              Reset All Demo Data
            </button>
          </div>

          {/* Catalog Managers */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-3">Categories / Niches</h3>
              <div className="flex flex-wrap gap-2 mb-3">
                {state.settings.categories.map((cat) => (
                  <span key={cat} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-medium text-slate-800">
                    {cat}
                    <button
                      onClick={() =>
                        adminUpdateSettings({
                          categories: state.settings.categories.filter((c) => c !== cat),
                        })
                      }
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="Add category..."
                  className="flex-1 h-9 px-3 text-xs rounded-lg border border-slate-200"
                />
                <button
                  onClick={() => {
                    if (!newCategory.trim()) return;
                    adminUpdateSettings({ categories: [...state.settings.categories, newCategory.trim()] });
                    setNewCategory('');
                  }}
                  className="h-9 px-3 rounded-lg bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 mb-3">Active Cities</h3>
              <div className="flex flex-wrap gap-2 mb-3">
                {state.settings.cities.map((city) => (
                  <span key={city} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-medium text-slate-800">
                    {city}
                    <button
                      onClick={() =>
                        adminUpdateSettings({
                          cities: state.settings.cities.filter((c) => c !== city),
                        })
                      }
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  placeholder="Add city..."
                  className="flex-1 h-9 px-3 text-xs rounded-lg border border-slate-200"
                />
                <button
                  onClick={() => {
                    if (!newCity.trim()) return;
                    adminUpdateSettings({ cities: [...state.settings.cities, newCity.trim()] });
                    setNewCity('');
                  }}
                  className="h-9 px-3 rounded-lg bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BROADCAST & AUDIT LOG */}
      {tab === 'broadcast' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Send Broadcast Announcement</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!bcTitle.trim() || !bcMsg.trim()) return;
                adminSendBroadcast({ audience: bcAudience, title: bcTitle, message: bcMsg });
                setBcTitle('');
                setBcMsg('');
              }}
              className="space-y-3"
            >
              <select
                value={bcAudience}
                onChange={(e) => setBcAudience(e.target.value as 'all_creators' | 'all_brands' | 'specific_user')}
                className="w-full h-10 px-3 text-xs rounded-xl border border-slate-200 bg-white"
              >
                <option value="all_creators">All Creators</option>
                <option value="all_brands">All Brands</option>
                <option value="specific_user">Specific User</option>
              </select>
              <input
                required
                value={bcTitle}
                onChange={(e) => setBcTitle(e.target.value)}
                placeholder="Announcement title..."
                className="w-full h-10 px-3 text-xs rounded-xl border border-slate-200"
              />
              <textarea
                required
                rows={3}
                value={bcMsg}
                onChange={(e) => setBcMsg(e.target.value)}
                placeholder="Message text..."
                className="w-full p-3 text-xs rounded-xl border border-slate-200"
              />
              <button type="submit" className="w-full h-10 rounded-xl bg-indigo-600 text-white text-xs font-semibold">
                Send Broadcast
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Immutable System Audit Log</h3>
            </div>
            <div className="divide-y divide-slate-100 max-h-[460px] overflow-y-auto">
              {state.adminLogs.map((log) => (
                <div key={log.id} className="px-6 py-3.5 text-xs flex justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-900">
                      <span className="uppercase text-[10px] font-mono text-indigo-600 mr-2">{log.category}</span>
                      {log.action}
                    </p>
                    <p className="text-slate-500 mt-0.5">{log.detail}</p>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400 shrink-0 tabular-nums">
                    {formatDateTime(log.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
