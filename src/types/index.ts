export type UserRole = 'creator' | 'brand' | 'admin';

export type DealType = 'local_visit' | 'd2c_shipping' | 'digital_ugc';

export type KycStatus = 'verified' | 'pending' | 'rejected' | 'missing_pan';

export type OrderStatus =
  | 'draft'
  | 'pending_funding'
  | 'funded_escrow_hold'
  | 'product_shipped'
  | 'in_production'
  | 'draft_submitted'
  | 'under_review'
  | 'revision_requested'
  | 'live_link_submitted'
  | 'approved'
  | 'settled_released'
  | 'disputed_funds_frozen'
  | 'resolved_released'
  | 'resolved_partial_split'
  | 'resolved_refunded'
  | 'cancelled_refunded';

export type ReelVisibility = 'private' | 'pending_review' | 'public' | 'hidden' | 'removed';

export type FeeMode = 'deduct_creator' | 'add_brand' | 'split_50_50';

export type LanguageCode = 'EN' | 'HI';

export interface CreatorMetrics {
  platform: 'Instagram' | 'YouTube';
  connected: boolean;
  followers: number;
  avgReelViews: number;
  engagementRate: number;
  authenticityScore: number; // 0-100
  topCities: { city: string; pct: number }[];
  ageSplit: { range: string; pct: number }[];
  lastSyncedAt: string;
}

export interface RateCardItem {
  enabled: boolean;
  price: number;
}

export interface RateCard {
  promotionReel: RateCardItem;
  storySet: RateCardItem;
  collabPost: RateCardItem;
  localStoreVisit: RateCardItem;
  digitalUgcAd: RateCardItem;
  turnaroundDays: number;
  revisionsIncluded: number;
}

export interface KycDetails {
  status: KycStatus;
  panNumber?: string;
  accountHolderName?: string;
  bankAccountMasked?: string;
  ifscCode?: string;
  upiId?: string;
  gstin?: string;
  rejectionReason?: string;
  submittedAt?: string;
  verifiedAt?: string;
}

export interface CreatorProfile {
  id: string;
  userId: string;
  username: string;
  displayName: string; // Public alias / first name only (anti-leakage)
  avatarInitials: string;
  avatarColor: string;
  city: string;
  state: string;
  languages: string[];
  primaryNiche: string;
  secondaryNiche?: string;
  bio: string;
  verifiedBadge: boolean;
  suspended: boolean;
  completedDeals: number;
  rating: number;
  profileViews: number;
  portfolioLikes: number;
  metrics: CreatorMetrics;
  rateCard: RateCard;
  kyc: KycDetails;
  adminNote?: string;
  // Private contact info (NEVER shown publicly prior to Funded booking)
  privateContact: {
    phone: string;
    email: string;
    socialHandle: string;
  };
}

export interface BrandProfile {
  id: string;
  userId: string;
  businessName: string;
  businessType: 'Local Service Business' | 'D2C Online Brand' | 'Agency';
  city: string;
  locality: string;
  industry: string;
  website?: string;
  gstin?: string;
  billingAddress?: string;
  logoInitials: string;
  logoColor: string;
  verifiedBadge: boolean;
  suspended: boolean;
  totalSpent: number;
  privateContact: {
    phone: string;
    email: string;
  };
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  primaryRole: UserRole;
  activeRole: UserRole;
  hasCreatorProfile: boolean;
  hasBrandProfile: boolean;
  creatorId?: string;
  brandId?: string;
  dpdpConsented: boolean;
  dpdpConsentedAt?: string;
  createdAt: string;
}

export interface ReelReport {
  id: string;
  reelId: string;
  reportedByName: string;
  reason:
    | 'Copyright/Audio'
    | 'Misleading/Fake'
    | 'Missing #ad Disclosure'
    | 'Inappropriate Content'
    | 'Spam';
  details: string;
  createdAt: string;
  status: 'open' | 'dismissed' | 'action_taken';
}

export interface ReelItem {
  id: string;
  title: string;
  caption: string;
  creatorId: string;
  creatorDisplayName: string;
  creatorUsername: string;
  creatorVerified: boolean;
  brandId?: string;
  brandName: string;
  campaignId?: string;
  orderId?: string;
  niche: string;
  city: string;
  dealType: DealType;
  startingPrice: number;
  durationSec: number;
  visualSrc?: string; // Local generated image path
  visualGradient: string; // Styled fallback or atmospheric poster
  accentTone: string;
  hashtags: string[];
  asciDisclosure: boolean;
  brandApproved: boolean;
  visibility: ReelVisibility;
  featuredOnHome: boolean;
  likes: number;
  views: number;
  likedByUser: boolean;
  savedByUser: boolean;
  reviewToken?: string;
  reviewPin?: string;
  watermarkedPreviewOnly?: boolean;
  showOnPortfolio: boolean;
  createdAt: string;
  objectUrl?: string; // Local video object URL if uploaded in session
  fileName?: string;
}

export interface CampaignApplication {
  id: string;
  campaignId: string;
  creatorId: string;
  creatorName: string;
  creatorCity: string;
  creatorNiche: string;
  creatorFollowers: number;
  creatorEngagement: number;
  creatorAuthenticity: number;
  pitch: string;
  proposedRate: number;
  deliveryDays: number;
  status: 'applied' | 'shortlisted' | 'hired' | 'declined';
  createdAt: string;
}

export interface CampaignBrief {
  id: string;
  brandId: string;
  brandName: string;
  brandCity: string;
  title: string;
  goal: string;
  niche: string;
  city: string;
  dealType: DealType;
  storeAddress?: string;
  visitWindow?: string;
  productDetails?: string;
  courierSlaNote?: string;
  deliverables: string[];
  budgetPerCreator: number;
  creatorsNeeded: number;
  scriptPointers: string;
  dosAndDonts: string;
  requiredHashtags: string[];
  deadline: string;
  reviewWindowHours: 48 | 72;
  asciRequired: boolean;
  visibility: 'public' | 'invite_only';
  status: 'open' | 'filled' | 'closed';
  applications: CampaignApplication[];
  createdAt: string;
}

export interface AuditTrailEvent {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: UserRole | 'system';
  status?: OrderStatus;
  summary: string;
}

export interface ReviewNote {
  id: string;
  timestampLabel: string; // e.g., "0:12"
  note: string;
  authorName: string;
  authorRole: 'brand' | 'creator' | 'admin';
  createdAt: string;
}

export interface AsciChecklist {
  paidPartnershipTag: boolean;
  noCopyrightedAudio: boolean;
  briefPointsCovered: boolean;
}

export interface OrderRecord {
  id: string;
  campaignId: string;
  campaignTitle: string;
  brandId: string;
  brandName: string;
  creatorId: string;
  creatorDisplayName: string;
  dealType: DealType;
  niche: string;
  city: string;
  status: OrderStatus;
  grossAmount: number;
  commissionPct: number;
  commissionAmount: number;
  feeMode: FeeMode;
  gstOnCommission: number;
  tdsRatePct: number;
  tdsAmount: number;
  brandTotalPayable: number;
  creatorNetPayout: number;
  paSplitRef?: string;
  paymentMethod?: 'UPI' | 'Card' | 'NetBanking';
  reviewToken: string;
  reviewPin?: string;
  watermarkedPreviewOnly: boolean;
  reelId?: string;
  draftFileName?: string;
  draftObjectUrl?: string;
  draftVisualSrc?: string;
  draftVisualGradient?: string;
  livePostUrl?: string;
  asciChecklist: AsciChecklist;
  revisionsAllowed: number;
  revisionsUsed: number;
  reviewNotes: ReviewNote[];
  reviewWindowHours: 48 | 72;
  autoReleaseDeadline?: string; // ISO date string
  courierName?: string;
  trackingId?: string;
  shippedAt?: string;
  makePublicApproved: boolean;
  disputeReason?: string;
  disputeEvidence?: string;
  disputeOpenedAt?: string;
  disputeResolution?: {
    decision: 'release_creator' | 'refund_brand' | 'partial_split';
    creatorPct: number;
    brandPct: number;
    creatorAmount: number;
    brandRefundAmount: number;
    internalNote: string;
    resolvedAt: string;
    resolvedBy: string;
  };
  auditTrail: AuditTrailEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface LedgerEntry {
  id: string;
  orderId: string;
  timestamp: string;
  brandName: string;
  creatorName: string;
  dealType: DealType;
  entryType: 'escrow_inflow' | 'release_payout' | 'refund' | 'partial_split' | 'freeze';
  grossCampaignFee: number;
  commissionPct: number;
  commissionAmount: number;
  gstOnCommission: number;
  tdsAmount: number;
  netCreatorPayout: number;
  brandRefundAmount: number;
  escrowStatus: 'Held' | 'Released' | 'Refunded' | 'Frozen' | 'Partial Split';
  paSplitRef: string;
  payoutRef?: string;
}

export interface ChatMessage {
  id: string;
  threadId: string; // orderId or inquiryId
  orderId?: string;
  senderRole: UserRole | 'system';
  senderName: string;
  text: string;
  isSystemEvent?: boolean;
  warningTriggered?: boolean;
  maskedCount?: number;
  createdAt: string;
}

export interface BroadcastNotification {
  id: string;
  audience: 'all_creators' | 'all_brands' | 'specific_user';
  targetUserName?: string;
  title: string;
  message: string;
  createdAt: string;
  sentBy: string;
}

export interface SystemAuditLog {
  id: string;
  timestamp: string;
  actor: string;
  category: 'kyc' | 'moderation' | 'ledger' | 'dispute' | 'settings' | 'broadcast';
  action: string;
  detail: string;
}

export interface PlatformSettings {
  commissionPct: number;
  feeMode: FeeMode;
  minBudget: number;
  autoApproveHours: 48 | 72;
  maxFreeRevisions: number;
  maxVideoDurationSec: number;
  maxVideoResolution: string;
  requireAsciCheckbox: boolean;
  gstRatePct: number;
  tdsRatePct: 1 | 2 | 10;
  missingPanTdsPct: number;
  bannerEnabled: boolean;
  bannerText: string;
  referralRewardInr: number;
  categories: string[];
  cities: string[];
}

export interface AppState {
  currentUser: UserAccount | null;
  activeRoleView: 'guest' | UserRole;
  creators: CreatorProfile[];
  brands: BrandProfile[];
  reels: ReelItem[];
  reports: ReelReport[];
  campaigns: CampaignBrief[];
  orders: OrderRecord[];
  ledger: LedgerEntry[];
  messages: ChatMessage[];
  notifications: BroadcastNotification[];
  adminLogs: SystemAuditLog[];
  settings: PlatformSettings;
  savedCreatorIds: string[];
  language: LanguageCode;
}
