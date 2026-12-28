import { DealType, FeeMode, LedgerEntry, OrderStatus, PlatformSettings } from '../types';

export const formatINR = (amount: number): string => {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
};

export const formatCompactNumber = (num: number): string => {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(num);
};

export const formatDateShort = (iso: string): string => {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

export const formatDateTime = (iso: string): string => {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

export const formatCountdown = (deadlineIso?: string): string => {
  if (!deadlineIso) return '—';
  const diff = new Date(deadlineIso).getTime() - Date.now();
  if (diff <= 0) return 'Auto-release ready';
  const totalMinutes = Math.floor(diff / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${hours}h ${mins}m left`;
};

export interface FeeBreakdown {
  grossAmount: number;
  commissionPct: number;
  commissionAmount: number;
  creatorCommissionShare: number;
  brandCommissionShare: number;
  gstOnCommission: number;
  tdsRatePct: number;
  tdsAmount: number;
  brandTotalPayable: number;
  creatorNetPayout: number;
  platformNetRevenue: number;
}

/**
 * TODO(production): Replace with CA-verified server-side tax & commission engine.
 * TDS is strictly computed on the taxable creator fee excluding GST.
 */
export const calculateDealBreakdown = (
  grossAmount: number,
  settings: Pick<
    PlatformSettings,
    'commissionPct' | 'feeMode' | 'gstRatePct' | 'tdsRatePct' | 'missingPanTdsPct'
  >,
  hasPan = true
): FeeBreakdown => {
  const safeGross = Math.max(0, Math.round(grossAmount));
  const commissionAmount = Math.round((safeGross * settings.commissionPct) / 100);
  const gstOnCommission = Math.round((commissionAmount * settings.gstRatePct) / 100);

  let creatorCommissionShare = 0;
  let brandCommissionShare = 0;

  const feeMode: FeeMode = settings.feeMode;
  if (feeMode === 'deduct_creator') {
    creatorCommissionShare = commissionAmount;
  } else if (feeMode === 'add_brand') {
    brandCommissionShare = commissionAmount;
  } else {
    creatorCommissionShare = Math.round(commissionAmount / 2);
    brandCommissionShare = commissionAmount - creatorCommissionShare;
  }

  const tdsRatePct = hasPan ? settings.tdsRatePct : settings.missingPanTdsPct;
  const taxableCreatorFee = Math.max(0, safeGross - creatorCommissionShare);
  const tdsAmount = Math.round((taxableCreatorFee * tdsRatePct) / 100);

  const brandTotalPayable = safeGross + brandCommissionShare + gstOnCommission;
  const creatorNetPayout = Math.max(0, taxableCreatorFee - tdsAmount);

  return {
    grossAmount: safeGross,
    commissionPct: settings.commissionPct,
    commissionAmount,
    creatorCommissionShare,
    brandCommissionShare,
    gstOnCommission,
    tdsRatePct,
    tdsAmount,
    brandTotalPayable,
    creatorNetPayout,
    platformNetRevenue: commissionAmount,
  };
};

export interface SanitizeResult {
  sanitized: string;
  warningTriggered: boolean;
  maskedCount: number;
  reasons: string[];
}

/**
 * Anti-disintermediation regex sanitizer for chat before an order is Funded.
 * Masks phone numbers, emails, @handles, external URLs, UPI IDs, and direct-pay phrasing.
 */
export const sanitizePreFundedMessage = (input: string): SanitizeResult => {
  let sanitized = input;
  let maskedCount = 0;
  const reasons = new Set<string>();

  const replaceWithTag = (regex: RegExp, label: string, reason: string) => {
    sanitized = sanitized.replace(regex, () => {
      maskedCount += 1;
      reasons.add(reason);
      return `[Hidden: ${label}]`;
    });
  };

  // UPI IDs (e.g., name@okaxis, @ybl, @paytm, @upi, @ibl)
  replaceWithTag(
    /\b[\w.-]+@(okaxis|okhdfcbank|okicici|oksbi|ybl|ibl|axl|paytm|upi|apl|barodampay)\b/gi,
    'UPI ID',
    'UPI payment handle'
  );
  // Email addresses
  replaceWithTag(
    /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
    'Email',
    'Email address'
  );
  // External chat / web URLs
  replaceWithTag(
    /\b(https?:\/\/\S+|wa\.me\/\S*|t\.me\/\S*|instagram\.com\/\S*|bit\.ly\/\S*)/gi,
    'Link',
    'External link'
  );
  // Indian 10-digit mobile numbers (+91 optional, separators optional)
  replaceWithTag(
    /(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g,
    'Phone',
    'Phone number'
  );
  // Instagram / social @handles
  replaceWithTag(/(?<!\w)@[a-zA-Z0-9._]{3,30}\b/g, 'Handle', 'Social handle');
  // Off-platform direct-pay phrases
  replaceWithTag(
    /\b(call\s*me|direct\s*pay|gpay|google\s*pay|phonepe|whatsapp\s*me|dm\s*me\s*on)\b/gi,
    'Off-platform phrase',
    'Direct contact phrasing'
  );

  return {
    sanitized,
    warningTriggered: maskedCount > 0,
    maskedCount,
    reasons: Array.from(reasons),
  };
};

export const isValidPAN = (pan: string): boolean => /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan.trim().toUpperCase());

export const isValidGSTIN = (gstin: string): boolean =>
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gstin.trim().toUpperCase());

export const getDealTypeLabel = (dealType: DealType): string => {
  switch (dealType) {
    case 'local_visit':
      return 'Local In-Store Visit';
    case 'd2c_shipping':
      return 'D2C Product Shipping';
    case 'digital_ugc':
      return 'Digital UGC Video';
  }
};

export const getDealTypeShort = (dealType: DealType): string => {
  switch (dealType) {
    case 'local_visit':
      return 'Local Visit';
    case 'd2c_shipping':
      return 'D2C Shipping';
    case 'digital_ugc':
      return 'Digital UGC';
  }
};

export const getOrderStatusMeta = (
  status: OrderStatus
): { label: string; tone: 'indigo' | 'emerald' | 'amber' | 'rose' | 'slate' } => {
  switch (status) {
    case 'draft':
      return { label: 'Draft', tone: 'slate' };
    case 'pending_funding':
      return { label: 'Awaiting Funding', tone: 'amber' };
    case 'funded_escrow_hold':
      return { label: 'Funded (Escrow Hold)', tone: 'indigo' };
    case 'product_shipped':
      return { label: 'Product Shipped', tone: 'indigo' };
    case 'in_production':
      return { label: 'In Production', tone: 'indigo' };
    case 'draft_submitted':
      return { label: 'Draft Submitted', tone: 'amber' };
    case 'under_review':
      return { label: 'Under Brand Review', tone: 'amber' };
    case 'revision_requested':
      return { label: 'Revision Requested', tone: 'amber' };
    case 'live_link_submitted':
      return { label: 'Live URL Submitted', tone: 'indigo' };
    case 'approved':
      return { label: 'Approved', tone: 'emerald' };
    case 'settled_released':
    case 'resolved_released':
      return { label: 'Settled & Released', tone: 'emerald' };
    case 'disputed_funds_frozen':
      return { label: 'Disputed (Frozen)', tone: 'rose' };
    case 'resolved_partial_split':
      return { label: 'Resolved (Partial Split)', tone: 'emerald' };
    case 'resolved_refunded':
    case 'cancelled_refunded':
      return { label: 'Refunded', tone: 'slate' };
  }
};

export const ORDER_PIPELINE_STEPS: { key: OrderStatus[]; label: string }[] = [
  { key: ['funded_escrow_hold', 'product_shipped'], label: 'Funded' },
  { key: ['in_production'], label: 'In Production' },
  { key: ['draft_submitted', 'under_review', 'revision_requested'], label: 'Review' },
  { key: ['live_link_submitted'], label: 'Live Link' },
  { key: ['approved', 'settled_released', 'resolved_released', 'resolved_partial_split'], label: 'Released' },
];

export const getOrderPipelineIndex = (status: OrderStatus): number => {
  if (status === 'draft' || status === 'pending_funding') return -1;
  if (status === 'disputed_funds_frozen') return 2;
  if (status === 'resolved_refunded' || status === 'cancelled_refunded') return 0;
  return ORDER_PIPELINE_STEPS.findIndex((s) => s.key.includes(status));
};

export const exportLedgerCSV = (entries: LedgerEntry[]) => {
  const headers = [
    'Ledger ID',
    'Order ID',
    'Timestamp',
    'Brand',
    'Creator',
    'Deal Type',
    'Gross Campaign Fee (INR)',
    'Commission (%)',
    'Commission Amount (INR)',
    'GST 18% on Commission (INR)',
    'TDS Estimate (INR)',
    'Net Creator Payout (INR)',
    'Brand Refund (INR)',
    'Escrow Status',
    'PA Split Ref',
  ];

  const rows = entries.map((e) => [
    e.id,
    e.orderId,
    e.timestamp,
    `"${e.brandName.replace(/"/g, '""')}"`,
    `"${e.creatorName.replace(/"/g, '""')}"`,
    getDealTypeShort(e.dealType),
    e.grossCampaignFee,
    e.commissionPct,
    e.commissionAmount,
    e.gstOnCommission,
    e.tdsAmount,
    e.netCreatorPayout,
    e.brandRefundAmount,
    e.escrowStatus,
    e.paSplitRef,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `promotionreel-escrow-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const UI_COPY = {
  EN: {
    tagline: 'Verified Reels. Real Cash Deals. Escrow Protected.',
    exploreReels: 'Explore Reels',
    howItWorks: 'How It Works',
    dealFormats: 'Deal Formats',
    pricing: 'Pricing',
    getStarted: 'Get Started',
    joinCreator: 'Join as Creator (Free)',
    hireCreators: 'Hire Creators (Escrow Safe)',
    exploreBrandReels: 'Explore Brand Reels',
    feeCalculatorTitle: 'Transparent Escrow & Fee Calculator',
  },
  HI: {
    tagline: 'सत्यापित रील्स। असली कैश डील्स। एस्क्रो सुरक्षित।',
    exploreReels: 'रील्स देखें',
    howItWorks: 'कैसे काम करता है',
    dealFormats: 'डील प्रकार',
    pricing: 'कमीशन कैलकुलेटर',
    getStarted: 'शुरू करें',
    joinCreator: 'क्रिएटर जुड़ें (फ्री)',
    hireCreators: 'क्रिएटर बुक करें (सुरक्षित)',
    exploreBrandReels: 'ब्रांड रील्स देखें',
    feeCalculatorTitle: 'पारदर्शी एस्क्रो और शुल्क कैलकुलेटर',
  },
};

export const makeId = (prefix: string): string =>
  `${prefix}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

export const makeToken = (): string =>
  `pr-${Math.random().toString(36).slice(2, 7).toLowerCase()}`;
