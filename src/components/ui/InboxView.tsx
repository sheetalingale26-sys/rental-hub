import React, { useEffect, useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EmptyState, SafeImage } from './Primitives';

export const InboxView: React.FC<{
  role: 'buyer' | 'seller';
  sellerId?: string;
}> = ({ role, sellerId }) => {
  const {
    user,
    sellers,
    conversations,
    sendDirectMessage,
    markConversationRead,
    navigate,
  } = useApp();

  const threads = conversations.filter((c) =>
    role === 'seller'
      ? sellerId && c.sellerId === sellerId
      : c.buyerId === (user?.id || 'usr-priya') || c.buyerId === 'usr-priya'
  );

  const [selectedId, setSelectedId] = useState<string>(threads[0]?.id || '');
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (!threads.some((t) => t.id === selectedId)) {
      setSelectedId(threads[0]?.id || '');
    }
  }, [selectedId, threads]);

  const active = threads.find((t) => t.id === selectedId) || threads[0];

  useEffect(() => {
    if (!active) return;
    const unread = role === 'buyer' ? active.unreadByBuyer : active.unreadBySeller;
    if (unread > 0) {
      markConversationRead(active.id, role);
    }
  }, [active?.id, active?.unreadByBuyer, active?.unreadBySeller, role, markConversationRead]);

  if (threads.length === 0) {
    return (
      <EmptyState
        title="No messages yet"
        description={
          role === 'seller'
            ? 'Buyer doubts about fitting, dates, or blouse margins will appear here.'
            : 'Open any seller profile or outfit and tap Message to ask doubts directly.'
        }
        actionLabel={role === 'buyer' ? 'Browse Sellers' : undefined}
        onAction={role === 'buyer' ? () => navigate({ page: 'sellers' }) : undefined}
      />
    );
  }

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !draft.trim()) return;
    sendDirectMessage({
      sellerId: active.sellerId,
      conversationId: active.id,
      senderRole: role,
      text: draft,
    });
    setDraft('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] overflow-hidden min-h-[520px]">
      {/* Thread List */}
      <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E5E1D8] dark:border-[#242D28] overflow-y-auto max-h-[260px] lg:max-h-[560px]">
        <div className="px-4 py-3 border-b border-[#E5E1D8] dark:border-[#242D28] text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6B655D] dark:text-[#8E9691] flex items-center gap-1.5">
          <MessageSquare className="w-3.5 h-3.5" />
          Conversations ({threads.length})
        </div>
        <div className="divide-y divide-[#E5E1D8] dark:divide-[#242D28]">
          {threads.map((t) => {
            const partnerSeller = sellers.find((s) => s.id === t.sellerId);
            const name = role === 'seller' ? t.buyerName : partnerSeller?.displayName || 'Seller';
            const avatar = role === 'seller' ? t.buyerAvatar : partnerSeller?.avatar;
            const last = t.messages[t.messages.length - 1];
            const unread = role === 'buyer' ? t.unreadByBuyer : t.unreadBySeller;
            const isSelected = active?.id === t.id;

            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedId(t.id)}
                className={`w-full flex items-start gap-3 px-4 py-3.5 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#E8F2EC]/70 dark:bg-[#1C2520]'
                    : 'hover:bg-[#FAF9F6] dark:hover:bg-[#171E1A]'
                }`}
              >
                <SafeImage
                  src={avatar}
                  alt={name}
                  className="w-10 h-10 rounded-full object-cover object-top shrink-0"
                  fallbackTitle={name}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-[#1C1B19] dark:text-[#F4F3EF] truncate">
                      {name}
                    </p>
                    <span className="text-[10px] text-[#8B857B] shrink-0">{t.updatedAt}</span>
                  </div>
                  {t.dressTitle && (
                    <p className="text-[11px] text-[#1B4332] dark:text-[#52B788] truncate mt-0.5">
                      {t.dressTitle}
                    </p>
                  )}
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <p className="text-xs text-[#6B655D] dark:text-[#8E9691] truncate">
                      {last?.text || 'No messages yet'}
                    </p>
                    {unread > 0 && (
                      <span className="w-5 h-5 rounded-full bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E110F] text-[10px] font-bold flex items-center justify-center shrink-0">
                        {unread}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Active Chat Panel */}
      {active && (() => {
        const partnerSeller = sellers.find((s) => s.id === active.sellerId);
        const headerName = role === 'seller' ? active.buyerName : partnerSeller?.displayName || 'Seller';
        const headerMeta =
          role === 'seller'
            ? 'Buyer inquiry'
            : `${partnerSeller?.handle || ''} · ${partnerSeller?.city || ''}`;

        return (
          <div className="lg:col-span-8 flex flex-col min-h-[420px] max-h-[560px]">
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#E5E1D8] dark:border-[#242D28]">
              <div className="min-w-0">
                <p className="font-serif text-lg font-semibold text-[#1C1B19] dark:text-[#F4F3EF] truncate">
                  {headerName}
                </p>
                <p className="text-xs text-[#6B655D] dark:text-[#8E9691] truncate">{headerMeta}</p>
              </div>
              {active.dressId && (
                <button
                  type="button"
                  onClick={() => navigate({ page: 'dress', id: active.dressId! })}
                  className="text-xs font-medium text-[#1B4332] dark:text-[#52B788] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View outfit →
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-[#FAF9F6]/60 dark:bg-[#0E110F]/40">
              {active.messages.map((msg) => {
                const mine = msg.senderRole === role;
                return (
                  <div key={msg.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        mine
                          ? 'bg-[#1B4332] dark:bg-[#40916C] text-white rounded-br-sm'
                          : 'bg-white dark:bg-[#1E2521] border border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF] rounded-bl-sm'
                      }`}
                    >
                      <p>{msg.text}</p>
                    </div>
                    <span className="text-[10px] text-[#8B857B] mt-1 px-1 tabular-nums">
                      {mine ? 'You' : msg.senderName.split(' ')[0]} · {msg.timestamp}
                    </span>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleSend}
              className="px-4 py-3 border-t border-[#E5E1D8] dark:border-[#242D28] bg-white dark:bg-[#121714] flex items-center gap-2"
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={
                  role === 'seller'
                    ? `Reply to ${active.buyerName.split(' ')[0]}...`
                    : `Write a message to ${headerName.split(' ')[0]}...`
                }
                className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] text-sm text-[#1C1B19] dark:text-[#F4F3EF] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#52B788]"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] disabled:opacity-40 text-white text-xs font-semibold cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                Send
              </button>
            </form>
          </div>
        );
      })()}
    </div>
  );
};
