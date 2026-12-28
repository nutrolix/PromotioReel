import { createSeedState } from '../data/seedData';
import { AppState } from '../types';

const STORAGE_KEY = 'promotionreel_app_state_v1';

/**
 * TODO(production): Replace LocalStorage persistence with:
 * 1. Firebase Auth (Phone/Email OTP) + Firestore Security Rules
 * 2. Server-side RBAC enforcement for Admin routes & double-entry ledger updates
 * 3. Cloudflare R2 / Bunny Stream for zero/low-egress video hosting + 720p transcoding
 * 4. Razorpay Route (`on_hold: true`) / Cashfree Easy Split nodal escrow webhooks
 * 5. Meta Instagram Graph API & YouTube Data API v3 (OAuth PKCE token refresh)
 * 6. Formal DPDP consent audit logging & CA-verified GST/TDS engine
 */
export const loadAppState = (): AppState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.creators) || !Array.isArray(parsed.reels)) {
      const seeded = createSeedState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return parsed;
  } catch {
    return createSeedState();
  }
};

export const saveAppState = (state: AppState): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Handle quota exceeded silently in preview environments
  }
};

export const resetAppState = (): AppState => {
  const seeded = createSeedState();
  saveAppState(seeded);
  return seeded;
};
