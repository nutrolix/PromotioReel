import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Globe,
  Lock,
  MessageSquarePlus,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCountdown, formatDateTime, formatINR, getOrderStatusMeta } from '../utils';
import { ReelVisualPlayer } from '../components/reel/ReelVisualPlayer';
import { BrandLogo, StatusLabel } from '../components/ui/Primitives';

interface PrivateReviewPageProps {
  token: string;
}

export const PrivateReviewPage: React.FC<PrivateReviewPageProps> = ({ token }) => {
  const {
    state,
    navigate,
    addReviewNote,
    requestOrderRevision,
    approveOrderDraft,
    approveLiveAndRelease,
    toggleOrderReelPublic,
    openConfirm,
    pushToast,
  } = useApp();

  const order =
    state.orders.find((o) => o.reviewToken === token) ||
    state.orders.find((o) => o.status === 'under_review') ||
    state.orders[0];

  const reel =
    state.reels.find((r) => r.reviewToken === token || r.id === order?.reelId) ||
    state.reels[0];

  const requiresPin = Boolean(order?.reviewPin || reel?.reviewPin);
  const expectedPin = order?.reviewPin || reel?.reviewPin || '';

  const [pinInput, setPinInput] = useState('');
  const [unlocked, setUnlocked] = useState(!requiresPin);
  const [noteTime, setNoteTime] = useState('0:12');
  const [noteText, setNoteText] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === expectedPin) {
      setUnlocked(true);
      pushToast('Review studio unlocked');
    } else {
      pushToast('Incorrect PIN', `Demo hint: enter ${expectedPin}`, 'error');
    }
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim() || !order) return;
    addReviewNote(order.id, noteTime || '0:05', noteText.trim(), 'brand');
    setNoteText('');
  };

  const handleVisibilityToggle = (nextPublic: boolean) => {
    if (!order) return;
    if (nextPublic) {
      openConfirm({
        title: 'Publish Reel to PromotionReel Public Feed?',
        message:
          'Making this reel public adds it immediately to the /reels Discovery Feed for social proof & creator portfolio showcase. Creator contact info remains strictly hidden.',
        confirmLabel: 'Approve & Publish Publicly',
        onConfirm: () => toggleOrderReelPublic(order.id, true),
      });
    } else {
      toggleOrderReelPublic(order.id, false);
    }
  };

  if (!order) return null;
  const statusMeta = getOrderStatusMeta(order.status);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto h-14 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => navigate(state.activeRoleView === 'guest' ? '/' : `/${state.activeRoleView}/dashboard`)}
              className="p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <BrandLogo />
            <span className="hidden sm:inline font-mono text-xs text-slate-400">
              /review/{token}
            </span>
          </div>
          <StatusLabel label={statusMeta.label} tone={statusMeta.tone} />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-7">
        {!unlocked ? (
          <div className="max-w-sm mx-auto mt-12 bg-white border border-slate-200 rounded-2xl p-7 text-center shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-bold text-slate-900">PIN-Protected Private Review</h1>
            <p className="text-xs text-slate-500 mt-1.5">
              Enter the 4-digit review PIN shared by {order.creatorDisplayName}.
            </p>
            <p className="mt-3 px-3 py-1.5 rounded-lg bg-indigo-50 text-[11px] font-medium text-indigo-700">
              Demo preview PIN: <span className="font-mono font-bold">{expectedPin}</span>
            </p>
            <form onSubmit={handleUnlock} className="mt-5 space-y-3">
              <input
                type="text"
                maxLength={4}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="w-full h-12 text-center font-mono text-2xl tracking-[0.4em] border border-slate-300 rounded-xl outline-none focus:border-indigo-500"
                autoFocus
              />
              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
              >
                Unlock Video Preview
              </button>
            </form>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* Private Video Stage */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="w-full max-w-[360px] aspect-[9/16] rounded-3xl overflow-hidden border border-slate-300 shadow-xl bg-slate-950">
                <ReelVisualPlayer
                  reel={{
                    title: order.campaignTitle,
                    visualSrc: order.draftVisualSrc || reel?.visualSrc,
                    visualGradient:
                      reel?.visualGradient ||
                      'linear-gradient(155deg, #312e81 0%, #4f46e5 50%, #09090b 100%)',
                    accentTone: reel?.accentTone || '#818CF8',
                    durationSec: reel?.durationSec || 30,
                    objectUrl: order.draftObjectUrl || reel?.objectUrl,
                    niche: order.niche,
                  }}
                  watermarked={order.watermarkedPreviewOnly}
                  watermarkText="BRAND REVIEW ONLY"
                  className="w-full h-full"
                />
              </div>
              <p className="text-xs text-slate-500 mt-3 text-center">
                {order.draftFileName || 'draft_preview.mp4'} · No WhatsApp compression
              </p>
            </div>

            {/* Review Controls & Public Showcase Toggle */}
            <div className="lg:col-span-7 space-y-5">
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Order {order.id} · {order.brandName} · Creator: {order.creatorDisplayName}
                    </p>
                    <h1 className="text-xl font-bold text-slate-900 mt-1">
                      {order.campaignTitle}
                    </h1>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-slate-500">Escrow Fee</p>
                    <p className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                      {formatINR(order.grossAmount)}
                    </p>
                  </div>
                </div>

                {order.autoReleaseDeadline && (
                  <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-100 flex items-center gap-2 text-xs font-medium text-amber-800">
                    <Clock className="w-4 h-4 shrink-0 text-amber-600" />
                    <span className="tabular-nums">
                      Auto-approve countdown: <strong>{formatCountdown(order.autoReleaseDeadline)}</strong> before automatic escrow release.
                    </span>
                  </div>
                )}

                {/* Signature Visibility Toggle */}
                <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {order.makePublicApproved ? (
                        <Globe className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <Lock className="w-4 h-4 text-slate-600 shrink-0" />
                      )}
                      <p className="text-sm font-bold text-slate-900">
                        {order.makePublicApproved
                          ? 'Published to Public Discovery Feed'
                          : 'Keep Private (Brand Only)'}
                      </p>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Default is OFF so secret launches stay private. Turning ON publishes live into /reels.
                    </p>
                  </div>

                  <button
                    onClick={() => handleVisibilityToggle(!order.makePublicApproved)}
                    className={`relative w-14 h-8 rounded-full transition-colors shrink-0 ${
                      order.makePublicApproved ? 'bg-emerald-500' : 'bg-slate-300'
                    }`}
                    role="switch"
                    aria-checked={order.makePublicApproved}
                    aria-label="Toggle public showcase visibility"
                  >
                    <span
                      className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white shadow transition-transform ${
                        order.makePublicApproved ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {order.makePublicApproved && (
                  <button
                    onClick={() => navigate('/reels')}
                    className="mt-3 text-xs font-semibold text-indigo-600 hover:underline"
                  >
                    View this reel live inside /reels →
                  </button>
                )}

                {/* Brand Decision Actions */}
                <div className="mt-5 pt-5 border-t border-slate-100 flex flex-wrap gap-2.5">
                  <button
                    onClick={() =>
                      requestOrderRevision(
                        order.id,
                        noteText.trim() || 'Please tighten intro hook & show logo clearer.'
                      )
                    }
                    disabled={order.revisionsUsed >= order.revisionsAllowed}
                    className="h-10 px-4 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 disabled:opacity-45 text-amber-900 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Request Revision ({order.revisionsAllowed - order.revisionsUsed} left)
                  </button>
                  <button
                    onClick={() => approveOrderDraft(order.id)}
                    className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Approve Draft
                  </button>
                  <button
                    onClick={() =>
                      openConfirm({
                        title: 'Approve Live URL & Release Escrow?',
                        message: `This will permanently release ${formatINR(
                          order.creatorNetPayout
                        )} net payout to ${order.creatorDisplayName} and mark Order ${order.id} as settled.`,
                        confirmLabel: 'Release Payment',
                        onConfirm: () => approveLiveAndRelease(order.id),
                      })
                    }
                    className="h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Approve & Release Payment
                  </button>
                </div>
              </div>

              {/* Timestamped Revision Notes */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <h2 className="text-sm font-bold text-slate-900 mb-4">
                  Timestamped Review Notes ({order.reviewNotes.length})
                </h2>

                <div className="space-y-2.5 max-h-56 overflow-y-auto mb-4">
                  {order.reviewNotes.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No notes yet. Add feedback below (e.g., 0:12 - Show logo clearer).
                    </p>
                  ) : (
                    order.reviewNotes.map((rn) => (
                      <div
                        key={rn.id}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3 text-xs"
                      >
                        <span className="font-mono font-bold text-indigo-700 shrink-0 tabular-nums">
                          {rn.timestampLabel}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-slate-800">{rn.note}</p>
                          <p className="text-[11px] text-slate-400 mt-1">
                            {rn.authorName} · {formatDateTime(rn.createdAt)}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleAddNote} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={noteTime}
                    onChange={(e) => setNoteTime(e.target.value)}
                    placeholder="0:12"
                    className="sm:w-20 h-10 px-3 font-mono text-xs rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
                  />
                  <input
                    type="text"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Add timestamped feedback note..."
                    className="flex-1 h-10 px-3 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5" />
                    Add Note
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
