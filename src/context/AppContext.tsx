import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { seedCurrentUser } from '../data/seedData';
import { loadAppState, resetAppState, saveAppState } from '../services/storageService';
import {
  AppState,
  AsciChecklist,
  BrandProfile,
  BroadcastNotification,
  CampaignBrief,
  CreatorProfile,
  DealType,
  LanguageCode,
  LedgerEntry,
  OrderRecord,
  OrderStatus,
  PlatformSettings,
  ReelItem,
  ReelReport,
  UserAccount,
  UserRole,
} from '../types';
import {
  calculateDealBreakdown,
  makeId,
  makeToken,
  sanitizePreFundedMessage,
} from '../utils';

export type ToastType = 'success' | 'info' | 'warning' | 'error';

export interface ToastItem {
  id: string;
  title: string;
  message?: string;
  type: ToastType;
}

export interface ConfirmModalConfig {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
}

interface AppContextValue {
  state: AppState;
  route: string;
  navigate: (path: string) => void;
  toasts: ToastItem[];
  pushToast: (title: string, message?: string, type?: ToastType) => void;
  dismissToast: (id: string) => void;
  confirmConfig: ConfirmModalConfig | null;
  openConfirm: (cfg: ConfirmModalConfig) => void;
  closeConfirm: () => void;
  authModalOpen: boolean;
  authModalPresetRole: UserRole | null;
  openAuthModal: (presetRole?: UserRole) => void;
  closeAuthModal: () => void;
  hireModalReel: ReelItem | null;
  openHireModal: (reel: ReelItem) => void;
  closeHireModal: () => void;
  reportModalReel: ReelItem | null;
  openReportModal: (reel: ReelItem) => void;
  closeReportModal: () => void;
  invoiceOrder: OrderRecord | null;
  openInvoiceModal: (order: OrderRecord) => void;
  closeInvoiceModal: () => void;
  legalModalKey: string | null;
  openLegalModal: (key: string) => void;
  closeLegalModal: () => void;
  activeCreator: CreatorProfile | undefined;
  activeBrand: BrandProfile | undefined;

  // Auth & Role Actions (authService)
  signInAsRole: (role: UserRole, name?: string, email?: string, phone?: string) => void;
  switchRoleView: (role: 'guest' | UserRole) => void;
  signOut: () => void;
  toggleLanguage: () => void;
  setLanguage: (lang: LanguageCode) => void;
  resetDemoData: () => void;

  // Creator Actions
  updateCreatorProfile: (creatorId: string, patch: Partial<CreatorProfile>) => void;
  simulateSocialOAuth: (creatorId: string, platform: 'Instagram' | 'YouTube') => void;
  submitCreatorKyc: (
    creatorId: string,
    payload: { panNumber: string; accountHolderName: string; bankAccountMasked: string; ifscCode: string; upiId: string; gstin?: string }
  ) => void;
  applyToCampaign: (
    campaignId: string,
    pitch: string,
    proposedRate: number,
    deliveryDays: number
  ) => void;
  createPrivateReviewReel: (payload: {
    title: string;
    caption: string;
    niche: string;
    dealType: DealType;
    pin?: string;
    watermarkedOnly: boolean;
    fileName?: string;
    objectUrl?: string;
    durationSec: number;
    requestShowcase: boolean;
  }) => ReelItem;
  submitOrderDraft: (
    orderId: string,
    payload: { fileName: string; objectUrl?: string; note?: string; pin?: string; watermarkedOnly: boolean }
  ) => void;
  submitLiveUrlAndAsci: (orderId: string, liveUrl: string, asci: AsciChecklist) => void;

  // Reel Actions (reelService)
  toggleReelLike: (reelId: string) => void;
  toggleReelSave: (reelId: string) => void;
  incrementReelView: (reelId: string) => void;
  toggleReelPortfolio: (reelId: string) => void;
  submitReelReport: (reelId: string, reason: ReelReport['reason'], details: string) => void;

  // Brand Actions (campaignService + escrowLedgerService)
  updateBrandProfile: (brandId: string, patch: Partial<BrandProfile>) => void;
  toggleSaveCreator: (creatorId: string) => void;
  createCampaign: (payload: Omit<CampaignBrief, 'id' | 'brandId' | 'brandName' | 'brandCity' | 'applications' | 'createdAt' | 'status'>) => CampaignBrief;
  createAndFundOrder: (payload: {
    campaignId?: string;
    campaignTitle: string;
    creatorId: string;
    dealType: DealType;
    grossAmount: number;
    paymentMethod: 'UPI' | 'Card' | 'NetBanking';
    niche: string;
    city: string;
  }) => OrderRecord;
  logCourierTracking: (orderId: string, courierName: string, trackingId: string) => void;
  addReviewNote: (orderId: string, timestampLabel: string, note: string, authorRole: 'brand' | 'creator' | 'admin') => void;
  requestOrderRevision: (orderId: string, note: string) => void;
  approveOrderDraft: (orderId: string) => void;
  approveLiveAndRelease: (orderId: string) => void;
  toggleOrderReelPublic: (orderId: string, makePublic: boolean) => void;
  raiseOrderDispute: (orderId: string, reason: string, evidence: string) => void;

  // Anti-Disintermediation Chat (chatService)
  sendChatMessage: (threadId: string, text: string, orderId?: string) => { warningTriggered: boolean; maskedCount: number };

  // Super Admin Actions (adminService)
  adminApproveKyc: (creatorId: string) => void;
  adminRejectKyc: (creatorId: string, reason: string) => void;
  adminToggleVerifiedBadge: (creatorId: string) => void;
  adminToggleSuspendCreator: (creatorId: string) => void;
  adminToggleSuspendBrand: (brandId: string) => void;
  adminUpdateCreatorNote: (creatorId: string, note: string) => void;
  adminModerateReel: (reelId: string, action: 'approve_feature' | 'hide' | 'remove' | 'restore', reason?: string) => void;
  adminDismissReport: (reportId: string) => void;
  adminLedgerAction: (orderId: string, action: 'freeze' | 'force_release' | 'refund') => void;
  adminResolveDispute: (
    orderId: string,
    decision: 'release_creator' | 'refund_brand' | 'partial_split',
    creatorPct: number,
    internalNote: string
  ) => void;
  adminUpdateSettings: (patch: Partial<PlatformSettings>) => void;
  adminSendBroadcast: (payload: Omit<BroadcastNotification, 'id' | 'createdAt' | 'sentBy'>) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const getInitialRoute = (): string => {
  const hash = window.location.hash.replace(/^#/, '');
  return hash || '/';
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [route, setRoute] = useState<string>(() => getInitialRoute());
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmConfig, setConfirmConfig] = useState<ConfirmModalConfig | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalPresetRole, setAuthModalPresetRole] = useState<UserRole | null>(null);
  const [hireModalReel, setHireModalReel] = useState<ReelItem | null>(null);
  const [reportModalReel, setReportModalReel] = useState<ReelItem | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<OrderRecord | null>(null);
  const [legalModalKey, setLegalModalKey] = useState<string | null>(null);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(getInitialRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((path: string) => {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    window.location.hash = normalized;
    setRoute(normalized);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((title: string, message?: string, type: ToastType = 'success') => {
    const id = makeId('TST');
    setToasts((prev) => [...prev.slice(-3), { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const openConfirm = useCallback((cfg: ConfirmModalConfig) => setConfirmConfig(cfg), []);
  const closeConfirm = useCallback(() => setConfirmConfig(null), []);
  const openAuthModal = useCallback((presetRole?: UserRole) => {
    setAuthModalPresetRole(presetRole || null);
    setAuthModalOpen(true);
  }, []);
  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);

  const activeCreator =
    state.creators.find((c) => c.id === state.currentUser?.creatorId) || state.creators[0];
  const activeBrand =
    state.brands.find((b) => b.id === state.currentUser?.brandId) || state.brands[0];

  // --- Auth & Role Switcher ---
  const signInAsRole = useCallback(
    (role: UserRole, name?: string, email?: string, phone?: string) => {
      const user: UserAccount = {
        ...seedCurrentUser,
        name: name || (role === 'admin' ? 'Super Admin' : role === 'brand' ? 'BrewHouse Cafe' : 'Ananya Kulkarni'),
        email: email || seedCurrentUser.email,
        phone: phone || seedCurrentUser.phone,
        primaryRole: role,
        activeRole: role,
        hasCreatorProfile: true,
        hasBrandProfile: true,
        creatorId: 'cr-ananya',
        brandId: 'br-brewhouse',
      };
      setState((prev) => ({
        ...prev,
        currentUser: user,
        activeRoleView: role,
      }));
      setAuthModalOpen(false);
      if (role === 'creator') navigate('/creator/dashboard');
      else if (role === 'brand') navigate('/brand/dashboard');
      else navigate('/admin');
      pushToast(`Signed in as ${role === 'admin' ? 'Super Admin' : role === 'brand' ? 'Brand Owner' : 'Creator'}`);
    },
    [navigate, pushToast]
  );

  const switchRoleView = useCallback(
    (role: 'guest' | UserRole) => {
      if (role === 'guest') {
        setState((prev) => ({ ...prev, currentUser: null, activeRoleView: 'guest' }));
        navigate('/');
        pushToast('Switched to public visitor view', undefined, 'info');
        return;
      }
      signInAsRole(role);
    },
    [navigate, pushToast, signInAsRole]
  );

  const signOut = useCallback(() => {
    setState((prev) => ({ ...prev, currentUser: null, activeRoleView: 'guest' }));
    navigate('/');
    pushToast('Signed out safely', undefined, 'info');
  }, [navigate, pushToast]);

  const toggleLanguage = useCallback(() => {
    setState((prev) => ({ ...prev, language: prev.language === 'EN' ? 'HI' : 'EN' }));
  }, []);

  const setLanguage = useCallback((lang: LanguageCode) => {
    setState((prev) => ({ ...prev, language: lang }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = resetAppState();
    setState(fresh);
    navigate('/');
    pushToast('Demo data reset to fresh Indian seed state', undefined, 'info');
  }, [navigate, pushToast]);

  // --- Creator Actions ---
  const updateCreatorProfile = useCallback(
    (creatorId: string, patch: Partial<CreatorProfile>) => {
      setState((prev) => ({
        ...prev,
        creators: prev.creators.map((c) => (c.id === creatorId ? { ...c, ...patch } : c)),
      }));
      pushToast('Creator profile updated');
    },
    [pushToast]
  );

  const simulateSocialOAuth = useCallback(
    (creatorId: string, platform: 'Instagram' | 'YouTube') => {
      // TODO(production): Replace with real Meta Instagram Graph API / YouTube Data API v3 OAuth PKCE flow
      setState((prev) => ({
        ...prev,
        creators: prev.creators.map((c) =>
          c.id === creatorId
            ? {
                ...c,
                verifiedBadge: true,
                metrics: {
                  ...c.metrics,
                  platform,
                  connected: true,
                  followers: c.metrics.followers + Math.floor(Math.random() * 650) + 120,
                  avgReelViews: Math.round(c.metrics.avgReelViews * 1.06),
                  engagementRate: Number(Math.min(11.4, c.metrics.engagementRate + 0.3).toFixed(1)),
                  authenticityScore: Math.max(88, c.metrics.authenticityScore),
                  lastSyncedAt: new Date().toISOString(),
                },
              }
            : c
        ),
      }));
      pushToast(`${platform} metrics synced`, 'Simulated OAuth PKCE sync complete', 'success');
    },
    [pushToast]
  );

  const submitCreatorKyc = useCallback(
    (
      creatorId: string,
      payload: {
        panNumber: string;
        accountHolderName: string;
        bankAccountMasked: string;
        ifscCode: string;
        upiId: string;
        gstin?: string;
      }
    ) => {
      setState((prev) => ({
        ...prev,
        creators: prev.creators.map((c) =>
          c.id === creatorId
            ? {
                ...c,
                kyc: {
                  ...c.kyc,
                  ...payload,
                  panNumber: payload.panNumber.toUpperCase(),
                  ifscCode: payload.ifscCode.toUpperCase(),
                  status: 'pending',
                  submittedAt: new Date().toISOString(),
                },
              }
            : c
        ),
      }));
      pushToast('KYC submitted for review', 'Added to Admin KYC Verification Queue', 'info');
    },
    [pushToast]
  );

  const applyToCampaign = useCallback(
    (campaignId: string, pitch: string, proposedRate: number, deliveryDays: number) => {
      const creator = activeCreator;
      if (!creator) return;
      setState((prev) => ({
        ...prev,
        campaigns: prev.campaigns.map((cmp) =>
          cmp.id === campaignId
            ? {
                ...cmp,
                applications: [
                  ...cmp.applications,
                  {
                    id: makeId('APP'),
                    campaignId,
                    creatorId: creator.id,
                    creatorName: creator.displayName,
                    creatorCity: creator.city,
                    creatorNiche: creator.primaryNiche,
                    creatorFollowers: creator.metrics.followers,
                    creatorEngagement: creator.metrics.engagementRate,
                    creatorAuthenticity: creator.metrics.authenticityScore,
                    pitch,
                    proposedRate,
                    deliveryDays,
                    status: 'applied',
                    createdAt: new Date().toISOString(),
                  },
                ],
              }
            : cmp
        ),
      }));
      pushToast('Application sent!', 'The brand will review your verified reach and pitch.');
    },
    [activeCreator, pushToast]
  );

  const createPrivateReviewReel = useCallback(
    (payload: {
      title: string;
      caption: string;
      niche: string;
      dealType: DealType;
      pin?: string;
      watermarkedOnly: boolean;
      fileName?: string;
      objectUrl?: string;
      durationSec: number;
      requestShowcase: boolean;
    }): ReelItem => {
      const creator = state.creators.find((c) => c.id === state.currentUser?.creatorId) || state.creators[0];
      const token = makeToken();
      const newReel: ReelItem = {
        id: makeId('REEL').toLowerCase(),
        title: payload.title,
        caption: payload.caption,
        creatorId: creator.id,
        creatorDisplayName: creator.displayName,
        creatorUsername: creator.username,
        creatorVerified: creator.verifiedBadge,
        brandName: 'Private Draft Review',
        niche: payload.niche,
        city: creator.city,
        dealType: payload.dealType,
        startingPrice: creator.rateCard.promotionReel.price,
        durationSec: payload.durationSec,
        visualGradient: 'linear-gradient(155deg, #312e81 0%, #4f46e5 48%, #09090b 100%)',
        accentTone: '#818CF8',
        hashtags: ['#ad', '#PrivateDraft'],
        asciDisclosure: true,
        brandApproved: false,
        visibility: payload.requestShowcase ? 'pending_review' : 'private',
        featuredOnHome: false,
        likes: 0,
        views: 1,
        likedByUser: false,
        savedByUser: false,
        reviewToken: token,
        reviewPin: payload.pin || undefined,
        watermarkedPreviewOnly: payload.watermarkedOnly,
        showOnPortfolio: payload.requestShowcase,
        createdAt: new Date().toISOString(),
        objectUrl: payload.objectUrl,
        fileName: payload.fileName,
      };
      setState((prev) => ({ ...prev, reels: [newReel, ...prev.reels] }));
      pushToast('Private review link ready', `promotionreel.com/review/${token}`);
      return newReel;
    },
    [state.creators, state.currentUser?.creatorId, pushToast]
  );

  const submitOrderDraft = useCallback(
    (
      orderId: string,
      payload: { fileName: string; objectUrl?: string; note?: string; pin?: string; watermarkedOnly: boolean }
    ) => {
      const now = new Date().toISOString();
      const autoReleaseDeadline = new Date(
        Date.now() + state.settings.autoApproveHours * 3600000
      ).toISOString();
      setState((prev) => {
        const order = prev.orders.find((o) => o.id === orderId);
        if (!order) return prev;
        const newReelId = order.reelId || makeId('REEL').toLowerCase();
        const reelExists = prev.reels.some((r) => r.id === newReelId);
        const updatedReels = reelExists
          ? prev.reels.map((r) =>
              r.id === newReelId
                ? {
                    ...r,
                    fileName: payload.fileName,
                    objectUrl: payload.objectUrl || r.objectUrl,
                    reviewPin: payload.pin || r.reviewPin,
                    watermarkedPreviewOnly: payload.watermarkedOnly,
                  }
                : r
            )
          : [
              {
                id: newReelId,
                title: order.campaignTitle,
                caption: payload.note || `Draft submitted for ${order.brandName}.`,
                creatorId: order.creatorId,
                creatorDisplayName: order.creatorDisplayName,
                creatorUsername:
                  prev.creators.find((c) => c.id === order.creatorId)?.username || 'creator',
                creatorVerified:
                  prev.creators.find((c) => c.id === order.creatorId)?.verifiedBadge || false,
                brandId: order.brandId,
                brandName: order.brandName,
                orderId: order.id,
                niche: order.niche,
                city: order.city,
                dealType: order.dealType,
                startingPrice: order.grossAmount,
                durationSec: 30,
                visualSrc: order.draftVisualSrc,
                visualGradient:
                  order.draftVisualGradient ||
                  'linear-gradient(155deg, #312e81 0%, #4f46e5 50%, #09090b 100%)',
                accentTone: '#6366F1',
                hashtags: ['#ad', '#PaidPartnership'],
                asciDisclosure: true,
                brandApproved: false,
                visibility: 'private',
                featuredOnHome: false,
                likes: 0,
                views: 1,
                likedByUser: false,
                savedByUser: false,
                reviewToken: order.reviewToken,
                reviewPin: payload.pin,
                watermarkedPreviewOnly: payload.watermarkedOnly,
                showOnPortfolio: false,
                createdAt: now,
                objectUrl: payload.objectUrl,
                fileName: payload.fileName,
              } as ReelItem,
              ...prev.reels,
            ];

        return {
          ...prev,
          reels: updatedReels,
          orders: prev.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status: 'under_review',
                  reelId: newReelId,
                  draftFileName: payload.fileName,
                  draftObjectUrl: payload.objectUrl || o.draftObjectUrl,
                  reviewPin: payload.pin || o.reviewPin,
                  watermarkedPreviewOnly: payload.watermarkedOnly,
                  autoReleaseDeadline,
                  updatedAt: now,
                  auditTrail: [
                    ...o.auditTrail,
                    {
                      id: makeId('AT'),
                      timestamp: now,
                      actor: o.creatorDisplayName,
                      actorRole: 'creator',
                      status: 'under_review',
                      summary: `Submitted draft ${payload.fileName}. ${state.settings.autoApproveHours}h auto-release countdown started.`,
                    },
                  ],
                }
              : o
          ),
          messages: [
            ...prev.messages,
            {
              id: makeId('MSG'),
              threadId: orderId,
              orderId,
              senderRole: 'system',
              senderName: 'PromotionReel Escrow',
              text: `Draft Submitted (${payload.fileName}) — ${state.settings.autoApproveHours}h auto-approve countdown active.`,
              isSystemEvent: true,
              createdAt: now,
            },
          ],
        };
      });
      pushToast('Draft submitted for private review', 'Auto-release countdown is now active');
    },
    [pushToast, state.settings.autoApproveHours]
  );

  const submitLiveUrlAndAsci = useCallback(
    (orderId: string, liveUrl: string, asci: AsciChecklist) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'live_link_submitted',
                livePostUrl: liveUrl,
                asciChecklist: asci,
                autoReleaseDeadline: new Date(
                  Date.now() + prev.settings.autoApproveHours * 3600000
                ).toISOString(),
                updatedAt: now,
                auditTrail: [
                  ...o.auditTrail,
                  {
                    id: makeId('AT'),
                    timestamp: now,
                    actor: o.creatorDisplayName,
                    actorRole: 'creator',
                    status: 'live_link_submitted',
                    summary: 'Submitted final live post URL & completed ASCI compliance checklist.',
                  },
                ],
              }
            : o
        ),
        messages: [
          ...prev.messages,
          {
            id: makeId('MSG'),
            threadId: orderId,
            orderId,
            senderRole: 'system',
            senderName: 'PromotionReel Escrow',
            text: `Live post URL submitted with ASCI #ad compliance verified. Awaiting final brand approval.`,
            isSystemEvent: true,
            createdAt: now,
          },
        ],
      }));
      pushToast('Live post link submitted', 'Brand notified to approve & release escrow');
    },
    [pushToast]
  );

  // --- Reel Actions ---
  const toggleReelLike = useCallback((reelId: string) => {
    setState((prev) => ({
      ...prev,
      reels: prev.reels.map((r) =>
        r.id === reelId
          ? {
              ...r,
              likedByUser: !r.likedByUser,
              likes: r.likedByUser ? Math.max(0, r.likes - 1) : r.likes + 1,
            }
          : r
      ),
    }));
  }, []);

  const toggleReelSave = useCallback(
    (reelId: string) => {
      setState((prev) => {
        const target = prev.reels.find((r) => r.id === reelId);
        if (target) {
          pushToast(target.savedByUser ? 'Removed from saved' : 'Reel saved to collection', undefined, 'info');
        }
        return {
          ...prev,
          reels: prev.reels.map((r) =>
            r.id === reelId ? { ...r, savedByUser: !r.savedByUser } : r
          ),
        };
      });
    },
    [pushToast]
  );

  const incrementReelView = useCallback((reelId: string) => {
    setState((prev) => ({
      ...prev,
      reels: prev.reels.map((r) => (r.id === reelId ? { ...r, views: r.views + 1 } : r)),
    }));
  }, []);

  const toggleReelPortfolio = useCallback(
    (reelId: string) => {
      setState((prev) => ({
        ...prev,
        reels: prev.reels.map((r) =>
          r.id === reelId ? { ...r, showOnPortfolio: !r.showOnPortfolio } : r
        ),
      }));
      pushToast('Portfolio visibility updated');
    },
    [pushToast]
  );

  const submitReelReport = useCallback(
    (reelId: string, reason: ReelReport['reason'], details: string) => {
      const report: ReelReport = {
        id: makeId('RPT').toLowerCase(),
        reelId,
        reportedByName: state.currentUser?.name || 'Community Member',
        reason,
        details,
        createdAt: new Date().toISOString(),
        status: 'open',
      };
      setState((prev) => ({
        ...prev,
        reports: [report, ...prev.reports],
      }));
      setReportModalReel(null);
      pushToast('Report sent to moderation', 'Thank you for keeping PromotionReel compliant.', 'warning');
    },
    [pushToast, state.currentUser?.name]
  );

  // --- Brand Actions ---
  const updateBrandProfile = useCallback(
    (brandId: string, patch: Partial<BrandProfile>) => {
      setState((prev) => ({
        ...prev,
        brands: prev.brands.map((b) => (b.id === brandId ? { ...b, ...patch } : b)),
      }));
      pushToast('Brand profile saved');
    },
    [pushToast]
  );

  const toggleSaveCreator = useCallback(
    (creatorId: string) => {
      setState((prev) => {
        const exists = prev.savedCreatorIds.includes(creatorId);
        pushToast(exists ? 'Removed from shortlist' : 'Creator saved to shortlist', undefined, 'info');
        return {
          ...prev,
          savedCreatorIds: exists
            ? prev.savedCreatorIds.filter((id) => id !== creatorId)
            : [...prev.savedCreatorIds, creatorId],
        };
      });
    },
    [pushToast]
  );

  const createCampaign = useCallback(
    (
      payload: Omit<
        CampaignBrief,
        'id' | 'brandId' | 'brandName' | 'brandCity' | 'applications' | 'createdAt' | 'status'
      >
    ): CampaignBrief => {
      const brand = state.brands.find((b) => b.id === state.currentUser?.brandId) || state.brands[0];
      const newCampaign: CampaignBrief = {
        ...payload,
        id: makeId('CMP').toLowerCase(),
        brandId: brand.id,
        brandName: brand.businessName,
        brandCity: brand.city,
        applications: [],
        status: 'open',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, campaigns: [newCampaign, ...prev.campaigns] }));
      pushToast(
        payload.visibility === 'public' ? 'Campaign live on Creator Board' : 'Private brief created',
        payload.title
      );
      return newCampaign;
    },
    [pushToast, state.brands, state.currentUser?.brandId]
  );

  const createAndFundOrder = useCallback(
    (payload: {
      campaignId?: string;
      campaignTitle: string;
      creatorId: string;
      dealType: DealType;
      grossAmount: number;
      paymentMethod: 'UPI' | 'Card' | 'NetBanking';
      niche: string;
      city: string;
    }): OrderRecord => {
      const brand = state.brands.find((b) => b.id === state.currentUser?.brandId) || state.brands[0];
      const creator = state.creators.find((c) => c.id === payload.creatorId) || state.creators[0];
      const hasPan = creator.kyc.status !== 'missing_pan' && Boolean(creator.kyc.panNumber);
      const breakdown = calculateDealBreakdown(payload.grossAmount, state.settings, hasPan);
      const now = new Date().toISOString();
      const orderId = makeId('ORD');
      const paSplitRef = `RZP-RUTE-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

      const order: OrderRecord = {
        id: orderId,
        campaignId: payload.campaignId || makeId('CMP').toLowerCase(),
        campaignTitle: payload.campaignTitle,
        brandId: brand.id,
        brandName: brand.businessName,
        creatorId: creator.id,
        creatorDisplayName: creator.displayName,
        dealType: payload.dealType,
        niche: payload.niche,
        city: payload.city,
        status: 'funded_escrow_hold',
        grossAmount: breakdown.grossAmount,
        commissionPct: breakdown.commissionPct,
        commissionAmount: breakdown.commissionAmount,
        feeMode: state.settings.feeMode,
        gstOnCommission: breakdown.gstOnCommission,
        tdsRatePct: breakdown.tdsRatePct,
        tdsAmount: breakdown.tdsAmount,
        brandTotalPayable: breakdown.brandTotalPayable,
        creatorNetPayout: breakdown.creatorNetPayout,
        paSplitRef,
        paymentMethod: payload.paymentMethod,
        reviewToken: makeToken(),
        watermarkedPreviewOnly: true,
        asciChecklist: { paidPartnershipTag: false, noCopyrightedAudio: false, briefPointsCovered: false },
        revisionsAllowed: state.settings.maxFreeRevisions,
        revisionsUsed: 0,
        reviewNotes: [],
        reviewWindowHours: state.settings.autoApproveHours,
        makePublicApproved: false,
        auditTrail: [
          {
            id: makeId('AT'),
            timestamp: now,
            actor: brand.businessName,
            actorRole: 'brand',
            status: 'funded_escrow_hold',
            summary: `Escrow funded ₹${breakdown.brandTotalPayable.toLocaleString('en-IN')} via ${payload.paymentMethod} (${paSplitRef}).`,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };

      const ledgerEntry: LedgerEntry = {
        id: makeId('LDG'),
        orderId,
        timestamp: now,
        brandName: brand.businessName,
        creatorName: creator.displayName,
        dealType: payload.dealType,
        entryType: 'escrow_inflow',
        grossCampaignFee: breakdown.grossAmount,
        commissionPct: breakdown.commissionPct,
        commissionAmount: breakdown.commissionAmount,
        gstOnCommission: breakdown.gstOnCommission,
        tdsAmount: breakdown.tdsAmount,
        netCreatorPayout: breakdown.creatorNetPayout,
        brandRefundAmount: 0,
        escrowStatus: 'Held',
        paSplitRef,
      };

      setState((prev) => ({
        ...prev,
        orders: [order, ...prev.orders],
        ledger: [ledgerEntry, ...prev.ledger],
        brands: prev.brands.map((b) =>
          b.id === brand.id ? { ...b, totalSpent: b.totalSpent + breakdown.brandTotalPayable } : b
        ),
        messages: [
          ...prev.messages,
          {
            id: makeId('MSG'),
            threadId: orderId,
            orderId,
            senderRole: 'system',
            senderName: 'PromotionReel Escrow',
            text: `Escrow Funded ₹${breakdown.brandTotalPayable.toLocaleString('en-IN')} via ${payload.paymentMethod}. Order ${orderId} is protected in nodal hold.`,
            isSystemEvent: true,
            createdAt: now,
          },
        ],
      }));
      pushToast(`Escrow funded (${orderId})`, 'Funds locked securely until approval or auto-release');
      return order;
    },
    [pushToast, state.brands, state.creators, state.currentUser?.brandId, state.settings]
  );

  const logCourierTracking = useCallback(
    (orderId: string, courierName: string, trackingId: string) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'product_shipped',
                courierName,
                trackingId,
                shippedAt: now,
                updatedAt: now,
                auditTrail: [
                  ...o.auditTrail,
                  {
                    id: makeId('AT'),
                    timestamp: now,
                    actor: o.brandName,
                    actorRole: 'brand',
                    status: 'product_shipped',
                    summary: `D2C shipment dispatched via ${courierName} (Tracking: ${trackingId}).`,
                  },
                ],
              }
            : o
        ),
        messages: [
          ...prev.messages,
          {
            id: makeId('MSG'),
            threadId: orderId,
            orderId,
            senderRole: 'system',
            senderName: 'PromotionReel Escrow',
            text: `Product Shipped via ${courierName} · Tracking ${trackingId}.`,
            isSystemEvent: true,
            createdAt: now,
          },
        ],
      }));
      pushToast('Courier tracking logged', `${courierName} · ${trackingId}`);
    },
    [pushToast]
  );

  const addReviewNote = useCallback(
    (orderId: string, timestampLabel: string, note: string, authorRole: 'brand' | 'creator' | 'admin') => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                reviewNotes: [
                  ...o.reviewNotes,
                  {
                    id: makeId('RN'),
                    timestampLabel,
                    note,
                    authorName:
                      authorRole === 'brand'
                        ? o.brandName
                        : authorRole === 'creator'
                        ? o.creatorDisplayName
                        : 'Super Admin',
                    authorRole,
                    createdAt: now,
                  },
                ],
                updatedAt: now,
              }
            : o
        ),
      }));
      pushToast('Timestamped note added', timestampLabel, 'info');
    },
    [pushToast]
  );

  const requestOrderRevision = useCallback(
    (orderId: string, note: string) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'revision_requested',
                revisionsUsed: Math.min(o.revisionsAllowed, o.revisionsUsed + 1),
                reviewNotes: note
                  ? [
                      ...o.reviewNotes,
                      {
                        id: makeId('RN'),
                        timestampLabel: 'Draft',
                        note,
                        authorName: o.brandName,
                        authorRole: 'brand',
                        createdAt: now,
                      },
                    ]
                  : o.reviewNotes,
                updatedAt: now,
                auditTrail: [
                  ...o.auditTrail,
                  {
                    id: makeId('AT'),
                    timestamp: now,
                    actor: o.brandName,
                    actorRole: 'brand',
                    status: 'revision_requested',
                    summary: `Requested revision #${o.revisionsUsed + 1}${note ? `: ${note}` : ''}.`,
                  },
                ],
              }
            : o
        ),
        messages: [
          ...prev.messages,
          {
            id: makeId('MSG'),
            threadId: orderId,
            orderId,
            senderRole: 'system',
            senderName: 'PromotionReel Escrow',
            text: `Revision Requested${note ? ` — "${note}"` : ''}.`,
            isSystemEvent: true,
            createdAt: now,
          },
        ],
      }));
      pushToast('Revision requested', 'Creator notified with feedback notes', 'warning');
    },
    [pushToast]
  );

  const approveOrderDraft = useCallback(
    (orderId: string) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'approved',
                updatedAt: now,
                auditTrail: [
                  ...o.auditTrail,
                  {
                    id: makeId('AT'),
                    timestamp: now,
                    actor: o.brandName,
                    actorRole: 'brand',
                    status: 'approved',
                    summary: 'Draft video approved. Creator cleared to post live & submit URL.',
                  },
                ],
              }
            : o
        ),
      }));
      pushToast('Draft approved', 'Creator can now publish live link');
    },
    [pushToast]
  );

  const approveLiveAndRelease = useCallback(
    (orderId: string) => {
      const now = new Date().toISOString();
      const utr = `UTR-${Math.floor(4290000000 + Math.random() * 999999)}`;
      setState((prev) => {
        const order = prev.orders.find((o) => o.id === orderId);
        if (!order) return prev;
        return {
          ...prev,
          orders: prev.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status: 'settled_released',
                  updatedAt: now,
                  auditTrail: [
                    ...o.auditTrail,
                    {
                      id: makeId('AT'),
                      timestamp: now,
                      actor: o.brandName,
                      actorRole: 'brand',
                      status: 'settled_released',
                      summary: `Approved final deliverable & released ₹${o.creatorNetPayout.toLocaleString('en-IN')} (${utr}).`,
                    },
                  ],
                }
              : o
          ),
          ledger: prev.ledger.map((l) =>
            l.orderId === orderId
              ? { ...l, entryType: 'release_payout', escrowStatus: 'Released', payoutRef: utr, timestamp: now }
              : l
          ),
          creators: prev.creators.map((c) =>
            c.id === order.creatorId ? { ...c, completedDeals: c.completedDeals + 1 } : c
          ),
          messages: [
            ...prev.messages,
            {
              id: makeId('MSG'),
              threadId: orderId,
              orderId,
              senderRole: 'system',
              senderName: 'PromotionReel Escrow',
              text: `Payment Released — ₹${order.creatorNetPayout.toLocaleString('en-IN')} settled to creator (${utr}).`,
              isSystemEvent: true,
              createdAt: now,
            },
          ],
        };
      });
      pushToast('Escrow released!', 'Net payout credited to creator ledger');
    },
    [pushToast]
  );

  const toggleOrderReelPublic = useCallback(
    (orderId: string, makePublic: boolean) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const order = prev.orders.find((o) => o.id === orderId);
        if (!order) return prev;
        return {
          ...prev,
          orders: prev.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  makePublicApproved: makePublic,
                  updatedAt: now,
                  auditTrail: [
                    ...o.auditTrail,
                    {
                      id: makeId('AT'),
                      timestamp: now,
                      actor: o.brandName,
                      actorRole: 'brand',
                      summary: makePublic
                        ? 'Approved & published reel to PromotionReel Public Discovery Feed.'
                        : 'Set reel visibility back to Private (Brand Only).',
                    },
                  ],
                }
              : o
          ),
          reels: prev.reels.map((r) =>
            r.id === order.reelId || r.orderId === orderId || r.reviewToken === order.reviewToken
              ? {
                  ...r,
                  brandApproved: makePublic,
                  visibility: makePublic ? 'public' : 'private',
                  showOnPortfolio: makePublic ? true : r.showOnPortfolio,
                }
              : r
          ),
          messages: [
            ...prev.messages,
            {
              id: makeId('MSG'),
              threadId: orderId,
              orderId,
              senderRole: 'system',
              senderName: 'PromotionReel Showcase',
              text: makePublic
                ? 'Reel Published to Public Discovery Feed (/reels). Contact details remain protected.'
                : 'Reel switched back to Private (Brand Only).',
              isSystemEvent: true,
              createdAt: now,
            },
          ],
        };
      });
      pushToast(
        makePublic ? 'Reel published to Discovery Feed!' : 'Reel set to Private',
        makePublic ? 'Visible immediately in /reels (contact hidden)' : 'Removed from public feed',
        makePublic ? 'success' : 'info'
      );
    },
    [pushToast]
  );

  const raiseOrderDispute = useCallback(
    (orderId: string, reason: string, evidence: string) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'disputed_funds_frozen',
                disputeReason: reason,
                disputeEvidence: evidence,
                disputeOpenedAt: now,
                updatedAt: now,
                auditTrail: [
                  ...o.auditTrail,
                  {
                    id: makeId('AT'),
                    timestamp: now,
                    actor: prev.currentUser?.name || 'User',
                    actorRole: prev.activeRoleView === 'guest' ? 'brand' : prev.activeRoleView,
                    status: 'disputed_funds_frozen',
                    summary: `Dispute raised: ${reason}. Escrow funds frozen immediately.`,
                  },
                ],
              }
            : o
        ),
        ledger: prev.ledger.map((l) =>
          l.orderId === orderId ? { ...l, entryType: 'freeze', escrowStatus: 'Frozen', timestamp: now } : l
        ),
        messages: [
          ...prev.messages,
          {
            id: makeId('MSG'),
            threadId: orderId,
            orderId,
            senderRole: 'system',
            senderName: 'PromotionReel Escrow',
            text: `Dispute Opened (${reason}) — Escrow funds frozen pending Admin arbitration.`,
            isSystemEvent: true,
            createdAt: now,
          },
        ],
      }));
      pushToast('Dispute filed & escrow frozen', 'Escalated to Admin Dispute Resolution Center', 'error');
    },
    [pushToast]
  );

  // --- Anti-Disintermediation Chat ---
  const sendChatMessage = useCallback(
    (threadId: string, text: string, orderId?: string) => {
      const relatedOrder = orderId ? state.orders.find((o) => o.id === orderId) : undefined;
      const isFunded =
        relatedOrder &&
        !['draft', 'pending_funding'].includes(relatedOrder.status);

      const sanitizedResult = isFunded
        ? { sanitized: text, warningTriggered: false, maskedCount: 0, reasons: [] }
        : sanitizePreFundedMessage(text);

      const senderRole: UserRole =
        state.activeRoleView === 'guest' ? 'brand' : state.activeRoleView;
      const senderName =
        senderRole === 'brand'
          ? activeBrand?.businessName || 'Brand'
          : senderRole === 'creator'
          ? activeCreator?.displayName || 'Creator'
          : 'Super Admin';

      setState((prev) => ({
        ...prev,
        messages: [
          ...prev.messages,
          {
            id: makeId('MSG'),
            threadId,
            orderId,
            senderRole,
            senderName,
            text: sanitizedResult.sanitized,
            warningTriggered: sanitizedResult.warningTriggered,
            maskedCount: sanitizedResult.maskedCount,
            createdAt: new Date().toISOString(),
          },
        ],
      }));

      if (sanitizedResult.warningTriggered) {
        pushToast(
          'Contact details hidden',
          'For escrow protection, phone/UPI/email/handles stay hidden until funded.',
          'warning'
        );
      }

      return {
        warningTriggered: sanitizedResult.warningTriggered,
        maskedCount: sanitizedResult.maskedCount,
      };
    },
    [activeBrand?.businessName, activeCreator?.displayName, pushToast, state.activeRoleView, state.orders]
  );

  // --- Admin Actions ---
  const addAdminLog = (
    prev: AppState,
    category: 'kyc' | 'moderation' | 'ledger' | 'dispute' | 'settings' | 'broadcast',
    action: string,
    detail: string
  ) => [
    {
      id: makeId('LOG'),
      timestamp: new Date().toISOString(),
      actor: 'Super Admin',
      category,
      action,
      detail,
    },
    ...prev.adminLogs,
  ];

  const adminApproveKyc = useCallback(
    (creatorId: string) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const target = prev.creators.find((c) => c.id === creatorId);
        return {
          ...prev,
          creators: prev.creators.map((c) =>
            c.id === creatorId
              ? { ...c, kyc: { ...c.kyc, status: 'verified', verifiedAt: now, rejectionReason: undefined } }
              : c
          ),
          adminLogs: addAdminLog(
            prev,
            'kyc',
            `Approved KYC for ${target?.displayName || creatorId}`,
            `PAN ${target?.kyc.panNumber || 'verified'} cleared for payouts.`
          ),
        };
      });
      pushToast('Creator KYC approved', 'Payout wallet unlocked');
    },
    [pushToast]
  );

  const adminRejectKyc = useCallback(
    (creatorId: string, reason: string) => {
      setState((prev) => {
        const target = prev.creators.find((c) => c.id === creatorId);
        return {
          ...prev,
          creators: prev.creators.map((c) =>
            c.id === creatorId
              ? { ...c, kyc: { ...c.kyc, status: 'rejected', rejectionReason: reason } }
              : c
          ),
          adminLogs: addAdminLog(prev, 'kyc', `Rejected KYC for ${target?.displayName || creatorId}`, reason),
        };
      });
      pushToast('KYC rejected', reason, 'warning');
    },
    [pushToast]
  );

  const adminToggleVerifiedBadge = useCallback(
    (creatorId: string) => {
      setState((prev) => {
        const target = prev.creators.find((c) => c.id === creatorId);
        const nextVal = !target?.verifiedBadge;
        return {
          ...prev,
          creators: prev.creators.map((c) =>
            c.id === creatorId ? { ...c, verifiedBadge: nextVal } : c
          ),
          reels: prev.reels.map((r) =>
            r.creatorId === creatorId ? { ...r, creatorVerified: nextVal } : r
          ),
          adminLogs: addAdminLog(
            prev,
            'kyc',
            `${nextVal ? 'Granted' : 'Revoked'} Verified Badge`,
            `${target?.displayName || creatorId}`
          ),
        };
      });
      pushToast('Verified badge updated');
    },
    [pushToast]
  );

  const adminToggleSuspendCreator = useCallback(
    (creatorId: string) => {
      setState((prev) => {
        const target = prev.creators.find((c) => c.id === creatorId);
        const nextVal = !target?.suspended;
        return {
          ...prev,
          creators: prev.creators.map((c) =>
            c.id === creatorId ? { ...c, suspended: nextVal } : c
          ),
          adminLogs: addAdminLog(
            prev,
            'kyc',
            `${nextVal ? 'Suspended' : 'Restored'} Creator Account`,
            `${target?.displayName || creatorId}`
          ),
        };
      });
      pushToast('Account status updated', undefined, 'info');
    },
    [pushToast]
  );

  const adminToggleSuspendBrand = useCallback(
    (brandId: string) => {
      setState((prev) => {
        const target = prev.brands.find((b) => b.id === brandId);
        const nextVal = !target?.suspended;
        return {
          ...prev,
          brands: prev.brands.map((b) => (b.id === brandId ? { ...b, suspended: nextVal } : b)),
          adminLogs: addAdminLog(
            prev,
            'kyc',
            `${nextVal ? 'Suspended' : 'Restored'} Brand Account`,
            `${target?.businessName || brandId}`
          ),
        };
      });
      pushToast('Brand status updated', undefined, 'info');
    },
    [pushToast]
  );

  const adminUpdateCreatorNote = useCallback(
    (creatorId: string, note: string) => {
      setState((prev) => ({
        ...prev,
        creators: prev.creators.map((c) => (c.id === creatorId ? { ...c, adminNote: note } : c)),
      }));
      pushToast('Admin note saved');
    },
    [pushToast]
  );

  const adminModerateReel = useCallback(
    (reelId: string, action: 'approve_feature' | 'hide' | 'remove' | 'restore', reason?: string) => {
      setState((prev) => {
        const target = prev.reels.find((r) => r.id === reelId);
        return {
          ...prev,
          reels: prev.reels.map((r) => {
            if (r.id !== reelId) return r;
            if (action === 'approve_feature') return { ...r, visibility: 'public', brandApproved: true, featuredOnHome: true };
            if (action === 'hide') return { ...r, visibility: 'hidden', featuredOnHome: false };
            if (action === 'remove') return { ...r, visibility: 'removed', featuredOnHome: false };
            return { ...r, visibility: 'public' };
          }),
          reports:
            action === 'hide' || action === 'remove'
              ? prev.reports.map((rep) => (rep.reelId === reelId ? { ...rep, status: 'action_taken' } : rep))
              : prev.reports,
          adminLogs: addAdminLog(
            prev,
            'moderation',
            `Reel moderation: ${action.replace('_', ' ')}`,
            `${target?.title || reelId}${reason ? ` · ${reason}` : ''}`
          ),
        };
      });
      pushToast('Reel moderation applied', action.replace('_', ' '));
    },
    [pushToast]
  );

  const adminDismissReport = useCallback(
    (reportId: string) => {
      setState((prev) => ({
        ...prev,
        reports: prev.reports.map((rep) =>
          rep.id === reportId ? { ...rep, status: 'dismissed' } : rep
        ),
        adminLogs: addAdminLog(prev, 'moderation', 'Dismissed Reel Report', reportId),
      }));
      pushToast('Report dismissed', undefined, 'info');
    },
    [pushToast]
  );

  const adminLedgerAction = useCallback(
    (orderId: string, action: 'freeze' | 'force_release' | 'refund') => {
      const now = new Date().toISOString();
      setState((prev) => {
        const order = prev.orders.find((o) => o.id === orderId);
        if (!order) return prev;
        const nextStatus: OrderStatus =
          action === 'freeze'
            ? 'disputed_funds_frozen'
            : action === 'force_release'
            ? 'settled_released'
            : 'cancelled_refunded';
        const nextEscrowStatus =
          action === 'freeze' ? 'Frozen' : action === 'force_release' ? 'Released' : 'Refunded';

        return {
          ...prev,
          orders: prev.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status: nextStatus,
                  updatedAt: now,
                  auditTrail: [
                    ...o.auditTrail,
                    {
                      id: makeId('AT'),
                      timestamp: now,
                      actor: 'Super Admin',
                      actorRole: 'admin',
                      status: nextStatus,
                      summary: `Admin ledger action: ${action.replace('_', ' ').toUpperCase()}.`,
                    },
                  ],
                }
              : o
          ),
          ledger: prev.ledger.map((l) =>
            l.orderId === orderId
              ? {
                  ...l,
                  escrowStatus: nextEscrowStatus,
                  entryType:
                    action === 'freeze'
                      ? 'freeze'
                      : action === 'force_release'
                      ? 'release_payout'
                      : 'refund',
                  brandRefundAmount: action === 'refund' ? order.brandTotalPayable : 0,
                  payoutRef: action === 'force_release' ? `UTR-ADM-${Date.now().toString().slice(-6)}` : l.payoutRef,
                  timestamp: now,
                }
              : l
          ),
          adminLogs: addAdminLog(
            prev,
            'ledger',
            `Ledger ${action.replace('_', ' ')} on ${orderId}`,
            `${order.brandName} → ${order.creatorDisplayName}`
          ),
        };
      });
      pushToast(`Ledger updated (${action.replace('_', ' ')})`, orderId);
    },
    [pushToast]
  );

  const adminResolveDispute = useCallback(
    (
      orderId: string,
      decision: 'release_creator' | 'refund_brand' | 'partial_split',
      creatorPct: number,
      internalNote: string
    ) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const order = prev.orders.find((o) => o.id === orderId);
        if (!order) return prev;
        const clampedCreatorPct =
          decision === 'release_creator' ? 100 : decision === 'refund_brand' ? 0 : creatorPct;
        const brandPct = 100 - clampedCreatorPct;
        const creatorGrossShare = Math.round((order.grossAmount * clampedCreatorPct) / 100);
        const creatorAmount = Math.round((order.creatorNetPayout * clampedCreatorPct) / 100);
        const brandRefundAmount = Math.round((order.grossAmount * brandPct) / 100);
        const nextStatus: OrderStatus =
          decision === 'release_creator'
            ? 'resolved_released'
            : decision === 'refund_brand'
            ? 'resolved_refunded'
            : 'resolved_partial_split';

        return {
          ...prev,
          orders: prev.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status: nextStatus,
                  updatedAt: now,
                  disputeResolution: {
                    decision,
                    creatorPct: clampedCreatorPct,
                    brandPct,
                    creatorAmount,
                    brandRefundAmount,
                    internalNote,
                    resolvedAt: now,
                    resolvedBy: 'Super Admin',
                  },
                  auditTrail: [
                    ...o.auditTrail,
                    {
                      id: makeId('AT'),
                      timestamp: now,
                      actor: 'Super Admin',
                      actorRole: 'admin',
                      status: nextStatus,
                      summary: `Dispute resolved (${clampedCreatorPct}% Creator / ${brandPct}% Brand). Note: ${internalNote}`,
                    },
                  ],
                }
              : o
          ),
          ledger: prev.ledger.map((l) =>
            l.orderId === orderId
              ? {
                  ...l,
                  escrowStatus:
                    decision === 'release_creator'
                      ? 'Released'
                      : decision === 'refund_brand'
                      ? 'Refunded'
                      : 'Partial Split',
                  entryType:
                    decision === 'release_creator'
                      ? 'release_payout'
                      : decision === 'refund_brand'
                      ? 'refund'
                      : 'partial_split',
                  netCreatorPayout: creatorAmount,
                  brandRefundAmount,
                  timestamp: now,
                }
              : l
          ),
          messages: [
            ...prev.messages,
            {
              id: makeId('MSG'),
              threadId: orderId,
              orderId,
              senderRole: 'system',
              senderName: 'Admin Arbitration',
              text: `Dispute Resolved — ${clampedCreatorPct}% Creator (₹${creatorAmount.toLocaleString('en-IN')}) / ${brandPct}% Brand Refund (₹${brandRefundAmount.toLocaleString('en-IN')}). Basis: ${internalNote}`,
              isSystemEvent: true,
              createdAt: now,
            },
          ],
          adminLogs: addAdminLog(
            prev,
            'dispute',
            `Resolved Dispute ${orderId}`,
            `Split ${clampedCreatorPct}%/${brandPct}% · Gross ₹${creatorGrossShare} · ${internalNote}`
          ),
        };
      });
      pushToast('Dispute resolved & ledger updated', orderId);
    },
    [pushToast]
  );

  const adminUpdateSettings = useCallback(
    (patch: Partial<PlatformSettings>) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch },
        adminLogs: addAdminLog(
          prev,
          'settings',
          'Updated Platform Settings',
          Object.keys(patch).join(', ')
        ),
      }));
      pushToast('Platform settings saved', 'Live across calculators, checkout & filters');
    },
    [pushToast]
  );

  const adminSendBroadcast = useCallback(
    (payload: Omit<BroadcastNotification, 'id' | 'createdAt' | 'sentBy'>) => {
      const note: BroadcastNotification = {
        ...payload,
        id: makeId('NTF').toLowerCase(),
        createdAt: new Date().toISOString(),
        sentBy: 'Super Admin',
      };
      setState((prev) => ({
        ...prev,
        notifications: [note, ...prev.notifications],
        adminLogs: addAdminLog(
          prev,
          'broadcast',
          `Broadcast sent (${payload.audience})`,
          payload.title
        ),
      }));
      pushToast('Announcement broadcast sent', payload.title);
    },
    [pushToast]
  );

  return (
    <AppContext.Provider
      value={{
        state,
        route,
        navigate,
        toasts,
        pushToast,
        dismissToast,
        confirmConfig,
        openConfirm,
        closeConfirm,
        authModalOpen,
        authModalPresetRole,
        openAuthModal,
        closeAuthModal,
        hireModalReel,
        openHireModal: setHireModalReel,
        closeHireModal: () => setHireModalReel(null),
        reportModalReel,
        openReportModal: setReportModalReel,
        closeReportModal: () => setReportModalReel(null),
        invoiceOrder,
        openInvoiceModal: setInvoiceOrder,
        closeInvoiceModal: () => setInvoiceOrder(null),
        legalModalKey,
        openLegalModal: setLegalModalKey,
        closeLegalModal: () => setLegalModalKey(null),
        activeCreator,
        activeBrand,
        signInAsRole,
        switchRoleView,
        signOut,
        toggleLanguage,
        setLanguage,
        resetDemoData,
        updateCreatorProfile,
        simulateSocialOAuth,
        submitCreatorKyc,
        applyToCampaign,
        createPrivateReviewReel,
        submitOrderDraft,
        submitLiveUrlAndAsci,
        toggleReelLike,
        toggleReelSave,
        incrementReelView,
        toggleReelPortfolio,
        submitReelReport,
        updateBrandProfile,
        toggleSaveCreator,
        createCampaign,
        createAndFundOrder,
        logCourierTracking,
        addReviewNote,
        requestOrderRevision,
        approveOrderDraft,
        approveLiveAndRelease,
        toggleOrderReelPublic,
        raiseOrderDispute,
        sendChatMessage,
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
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextValue => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
