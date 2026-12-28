import React, { useMemo, useState } from 'react';
import { AlertTriangle, Lock, Send, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateTime } from '../../utils';

interface AntiLeakageChatProps {
  threadId: string;
  orderId?: string;
  title: string;
  subtitle?: string;
}

export const AntiLeakageChat: React.FC<AntiLeakageChatProps> = ({
  threadId,
  orderId,
  title,
  subtitle,
}) => {
  const { state, sendChatMessage } = useApp();
  const [draft, setDraft] = useState('');
  const [lastWarning, setLastWarning] = useState(false);

  const threadMessages = useMemo(
    () =>
      state.messages
        .filter((m) => m.threadId === threadId)
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [state.messages, threadId]
  );

  const linkedOrder = orderId ? state.orders.find((o) => o.id === orderId) : undefined;
  const isFunded =
    linkedOrder && !['draft', 'pending_funding'].includes(linkedOrder.status);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    const res = sendChatMessage(threadId, draft.trim(), orderId);
    setLastWarning(res.warningTriggered);
    setDraft('');
  };

  const currentRole = state.activeRoleView === 'guest' ? 'brand' : state.activeRoleView;

  return (
    <div className="flex flex-col h-[520px] bg-white border border-slate-200 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h4 className="text-sm font-bold text-slate-900 truncate">{title}</h4>
          {subtitle && <p className="text-xs text-slate-500 truncate mt-0.5">{subtitle}</p>}
        </div>
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
            isFunded ? 'text-emerald-700' : 'text-amber-700'
          }`}
        >
          {isFunded ? <ShieldCheck className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
          {isFunded ? 'Escrow Funded · Logged' : 'Protected Pre-Funding'}
        </span>
      </div>

      {/* Protection banner */}
      {!isFunded ? (
        <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-100 flex items-start gap-2.5 text-xs text-amber-800">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <p className="leading-relaxed">
            For escrow & payment protection, contact details (phone numbers, emails, @handles, UPI IDs, WhatsApp links) are hidden until the campaign is funded.
          </p>
        </div>
      ) : (
        <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 text-xs text-slate-600">
          Messages in this funded order are archived as immutable dispute evidence.
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC]">
        {threadMessages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-center px-6">
            <p className="text-sm text-slate-500">
              No messages yet. Start discussing the reel brief, hook, or shooting timeline safely here.
            </p>
          </div>
        ) : (
          threadMessages.map((msg) => {
            if (msg.isSystemEvent || msg.senderRole === 'system') {
              return (
                <div key={msg.id} className="flex justify-center py-1">
                  <div className="max-w-md px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-center shadow-xs">
                    <p className="text-xs font-medium text-slate-700">{msg.text}</p>
                    <p className="text-[10px] text-slate-400 mt-1 tabular-nums">
                      {formatDateTime(msg.createdAt)}
                    </p>
                  </div>
                </div>
              );
            }

            const isMine = msg.senderRole === currentRole;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
              >
                <span className="text-[11px] font-medium text-slate-500 mb-1 px-1">
                  {msg.senderName}
                </span>
                <div
                  className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    isMine
                      ? 'bg-indigo-600 text-white rounded-br-sm'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                  {msg.warningTriggered && (
                    <p
                      className={`mt-1.5 text-[11px] ${
                        isMine ? 'text-amber-200' : 'text-amber-700'
                      }`}
                    >
                      {msg.maskedCount} contact item(s) masked automatically
                    </p>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 mt-1 px-1 tabular-nums">
                  {formatDateTime(msg.createdAt)}
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* Inline warning after send */}
      {lastWarning && !isFunded && (
        <div className="px-4 py-1.5 bg-amber-50 text-[11px] font-medium text-amber-800 border-t border-amber-100">
          Direct contact info was replaced with placeholders. Try booking via escrow to unlock full collaboration.
        </div>
      )}

      {/* Composer */}
      <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={
            isFunded
              ? 'Write a campaign update or note...'
              : 'Message safely (try typing a phone number or @handle to test sanitizer)...'
          }
          className="flex-1 h-10 px-3.5 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 outline-none transition-colors"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
};
