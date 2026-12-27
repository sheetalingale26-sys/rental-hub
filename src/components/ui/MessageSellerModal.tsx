import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MessageCircle, Phone, Send, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR, getCallUrl, getWhatsAppUrl } from '../../utils/format';
import { SafeImage } from './Primitives';

const QUICK_DOUBTS = [
  'Is blouse/hem alteration possible?',
  'Is it available for my event dates?',
  'Can we do a quick video drape check?',
];

export const MessageSellerModal: React.FC = () => {
  const {
    messageModal,
    closeMessageModal,
    sellers,
    dresses,
    conversations,
    user,
    sendDirectMessage,
    markConversationRead,
    navigate,
  } = useApp();

  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  const seller = messageModal
    ? sellers.find((s) => s.id === messageModal.sellerId)
    : undefined;
  const dress = messageModal?.dressId
    ? dresses.find((d) => d.id === messageModal.dressId)
    : undefined;

  const activeThread = useMemo(() => {
    if (!seller) return undefined;
    const buyerId = user?.id || 'usr-priya';
    return conversations.find(
      (c) => c.sellerId === seller.id && (c.buyerId === buyerId || c.buyerId === 'usr-priya')
    );
  }, [conversations, seller, user?.id]);

  useEffect(() => {
    if (activeThread && activeThread.unreadByBuyer > 0) {
      markConversationRead(activeThread.id, 'buyer');
    }
  }, [activeThread?.id, activeThread?.unreadByBuyer, markConversationRead]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages.length, messageModal?.sellerId]);

  if (!messageModal || !seller) return null;

  const handleSend = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    sendDirectMessage({
      sellerId: seller.id,
      dressId: dress?.id,
      conversationId: activeThread?.id,
      senderRole: 'buyer',
      text: clean,
    });
    setDraft('');
  };

  const waMsg = dress
    ? `Hi ${seller.displayName}, I have a question about "${dress.title}" on Rental Hub.`
    : `Hi ${seller.displayName}, I saw your profile on Rental Hub and had a quick doubt.`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      onClick={closeMessageModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg h-[82vh] sm:h-[600px] flex flex-col rounded-t-2xl sm:rounded-2xl overflow-hidden bg-[#FAF9F6] dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] shadow-2xl animate-fade-in-up"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3.5 bg-white dark:bg-[#121714] border-b border-[#E5E1D8] dark:border-[#28312C]">
          <button
            type="button"
            onClick={() => {
              closeMessageModal();
              navigate(
                seller.type === 'individual'
                  ? { page: 'seller', slug: seller.slug }
                  : { page: 'shop', slug: seller.slug }
              );
            }}
            className="flex items-center gap-3 min-w-0 text-left cursor-pointer"
          >
            <SafeImage
              src={seller.avatar}
              alt={seller.displayName}
              className="w-10 h-10 rounded-full object-cover object-top shrink-0 border border-[#E5E1D8] dark:border-[#28312C]"
              fallbackTitle={seller.displayName}
            />
            <div className="min-w-0">
              <p className="font-serif text-base font-semibold text-[#1C1B19] dark:text-[#F4F3EF] flex items-center gap-1 truncate">
                <span className="truncate">{seller.displayName}</span>
                {seller.verificationStatus === 'approved' && (
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#52B788] shrink-0" />
                )}
              </p>
              <p className="text-[11px] text-[#5C574F] dark:text-[#A8A29A] truncate">
                {seller.handle} · {seller.responseTime}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={getCallUrl(seller.phone)}
              aria-label={`Call ${seller.displayName}`}
              className="p-2 rounded-lg border border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF] hover:border-[#1B4332] dark:hover:border-[#52B788]"
            >
              <Phone className="w-4 h-4" />
            </a>
            <a
              href={getWhatsAppUrl(seller.whatsapp || seller.phone, waMsg)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp ${seller.displayName}`}
              className="p-2 rounded-lg bg-[#1F7A4D] text-white hover:bg-[#18603C]"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={closeMessageModal}
              aria-label="Close messages"
              className="p-2 rounded-lg text-[#5C574F] dark:text-[#A8A29A] hover:bg-[#F2F0EB] dark:hover:bg-[#1E2521] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Linked Outfit Strip (when asking about a specific dress) */}
        {dress && (
          <div className="flex items-center gap-3 px-4 py-2.5 bg-[#F2F0EB]/80 dark:bg-[#1B221E] border-b border-[#E5E1D8] dark:border-[#28312C]">
            <SafeImage
              src={dress.images[0]}
              alt={dress.title}
              className="w-10 h-12 rounded-md object-cover object-top shrink-0"
              fallbackTitle={dress.title}
            />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] uppercase tracking-wider font-medium text-[#5C574F] dark:text-[#A8A29A]">
                Asking about
              </p>
              <p className="text-xs font-medium text-[#1C1B19] dark:text-[#F4F3EF] truncate">
                {dress.title}
              </p>
            </div>
            <span className="text-xs font-semibold tabular-nums text-[#1B4332] dark:text-[#52B788] shrink-0">
              {formatINR(dress.weekendPrice)}
            </span>
          </div>
        )}

        {/* Messages Thread */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {!activeThread || activeThread.messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
              <SafeImage
                src={seller.avatar}
                alt={seller.displayName}
                className="w-14 h-14 rounded-full object-cover object-top mb-3 border border-[#E5E1D8] dark:border-[#28312C]"
                fallbackTitle={seller.displayName}
              />
              <p className="font-serif text-lg font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                Ask {seller.displayName.split(' ')[0]} a doubt
              </p>
              <p className="text-xs text-[#5C574F] dark:text-[#A8A29A] max-w-xs mt-1 mb-5">
                Check blouse margin, exact length with heels, available dates, or request a quick video drape check.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {QUICK_DOUBTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSend(q)}
                    className="px-3 py-1.5 rounded-lg border border-[#E5E1D8] dark:border-[#28312C] bg-white dark:bg-[#121714] text-xs text-[#1C1B19] dark:text-[#F4F3EF] hover:border-[#1B4332] dark:hover:border-[#52B788] transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {activeThread.messages.map((msg) => {
                const mine = msg.senderRole === 'buyer';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        mine
                          ? 'bg-[#1B4332] dark:bg-[#40916C] text-white rounded-br-sm'
                          : 'bg-white dark:bg-[#1E2521] border border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF] rounded-bl-sm'
                      }`}
                    >
                      {msg.dressTitle && (
                        <p
                          className={`text-[10px] mb-1 pb-1 border-b ${
                            mine
                              ? 'border-white/20 text-white/80'
                              : 'border-[#E5E1D8] dark:border-[#28312C] text-[#5C574F] dark:text-[#A8A29A]'
                          }`}
                        >
                          Re: {msg.dressTitle}
                        </p>
                      )}
                      <p>{msg.text}</p>
                    </div>
                    <span className="text-[10px] text-[#8B857B] mt-1 px-1 tabular-nums">
                      {mine ? 'You' : msg.senderName.split(' ')[0]} · {msg.timestamp}
                    </span>
                  </div>
                );
              })}
              <div ref={endRef} />
            </>
          )}
        </div>

        {/* Quick prompts bar when thread already exists */}
        {activeThread && activeThread.messages.length > 0 && (
          <div className="px-4 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar border-t border-[#E5E1D8]/70 dark:border-[#28312C]/70 bg-[#FAF9F6] dark:bg-[#161B18]">
            {QUICK_DOUBTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="px-2.5 py-1 rounded-md border border-[#E5E1D8] dark:border-[#28312C] bg-white dark:bg-[#121714] text-[11px] text-[#5C574F] dark:text-[#A8A29A] hover:text-[#1B4332] dark:hover:text-[#52B788] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(draft);
          }}
          className="px-3.5 py-3 bg-white dark:bg-[#121714] border-t border-[#E5E1D8] dark:border-[#28312C] flex items-center gap-2"
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Write a message to ${seller.displayName.split(' ')[0]}...`}
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] text-sm text-[#1C1B19] dark:text-[#F4F3EF] placeholder:text-[#8B857B] focus:outline-none focus:border-[#1B4332] dark:focus:border-[#52B788]"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Send message"
            className="p-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] disabled:opacity-40 text-white transition-colors cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
