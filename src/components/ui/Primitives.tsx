import React, { useState } from 'react';
import { ArrowLeft, AlertTriangle, MessageCircle, MessageSquare, Phone, Sparkles, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getCallUrl, getWhatsAppUrl } from '../../utils/format';

export const SafeImage: React.FC<{
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}> = ({ src, alt, className = '', fallbackTitle }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F2F0EB] dark:bg-[#1E2521] text-[#5C574F] dark:text-[#A8A29A] p-4 text-center ${className}`}
      >
        <Sparkles className="w-6 h-6 mb-2 opacity-60" />
        <span className="text-xs font-medium line-clamp-2">{fallbackTitle || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
};

export const ToastStack: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto z-50 flex flex-col gap-2 sm:w-96 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 text-sm rounded-lg border shadow-lg animate-fade-in-up ${
            t.tone === 'success'
              ? 'bg-[#1B4332] text-[#FAF9F6] border-[#2D6A4F]'
              : t.tone === 'error'
              ? 'bg-rose-900 text-white border-rose-700'
              : 'bg-[#1C1B19] text-[#FAF9F6] dark:bg-[#1E2521] border-[#333] dark:border-[#28312C]'
          }`}
        >
          <span className="leading-snug">{t.message}</span>
          <button
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss notification"
            className="opacity-75 hover:opacity-100 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
}> = ({ open, onClose, title, size = 'md', children }) => {
  if (!open) return null;
  const maxW =
    size === 'sm'
      ? 'max-w-md'
      : size === 'lg'
      ? 'max-w-2xl'
      : size === 'xl'
      ? 'max-w-4xl'
      : 'max-w-lg';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxW} max-h-[90vh] overflow-y-auto rounded-xl bg-[#FAF9F6] dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] shadow-2xl animate-fade-in-up`}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#FAF9F6] dark:bg-[#161B18] border-b border-[#E5E1D8] dark:border-[#28312C]">
            <h3 className="font-serif text-xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
              {title}
            </h3>
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="p-1.5 rounded-md hover:bg-[#F2F0EB] dark:hover:bg-[#1E2521] text-[#5C574F] dark:text-[#A8A29A]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

export const ContactSellerActions: React.FC<{
  phone: string;
  whatsapp: string;
  sellerName: string;
  dressTitle?: string;
  compact?: boolean;
  labelPrefix?: string;
  sellerId?: string;
  dressId?: string;
}> = ({ phone, whatsapp, sellerName, dressTitle, compact = false, labelPrefix, sellerId, dressId }) => {
  const { openMessageModal } = useApp();
  const waMsg = dressTitle
    ? `Hi ${sellerName}, I found "${dressTitle}" on Rental Hub and would love to check availability & fitting details.`
    : `Hi ${sellerName}, I discovered your wardrobe on Rental Hub and would love to connect about renting an outfit.`;

  return (
    <div className={`flex items-center gap-2 flex-wrap ${compact ? '' : 'w-full'}`}>
      {sellerId && (
        <button
          type="button"
          onClick={() => openMessageModal(sellerId, dressId)}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#1B4332] dark:border-[#52B788] bg-[#E8F2EC] dark:bg-[#1E2521] text-[#1B4332] dark:text-[#52B788] hover:bg-[#1B4332] hover:text-white dark:hover:bg-[#40916C] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            compact ? 'px-3 py-2 text-xs font-semibold' : 'flex-1 min-w-[100px] px-4 py-2.5 text-sm font-medium min-h-[44px]'
          }`}
        >
          <MessageSquare className="w-4 h-4 shrink-0" />
          <span>Message</span>
        </button>
      )}
      <a
        href={getCallUrl(phone)}
        className={`inline-flex items-center justify-center gap-2 rounded-lg border border-[#E5E1D8] dark:border-[#28312C] bg-white dark:bg-[#1E2521] text-[#1C1B19] dark:text-[#F4F3EF] hover:border-[#1B4332] dark:hover:border-[#52B788] transition-colors whitespace-nowrap shrink-0 ${
          compact ? 'px-3 py-2 text-xs font-medium' : 'flex-1 min-w-[90px] px-4 py-2.5 text-sm font-medium min-h-[44px]'
        }`}
      >
        <Phone className="w-4 h-4 shrink-0" />
        <span>{labelPrefix ? `Call ${labelPrefix}` : 'Call'}</span>
      </a>
      <a
        href={getWhatsAppUrl(whatsapp || phone, waMsg)}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F7A4D] hover:bg-[#18603C] text-white transition-colors whitespace-nowrap shrink-0 ${
          compact ? 'px-3 py-2 text-xs font-medium' : 'flex-1 min-w-[110px] px-4 py-2.5 text-sm font-medium min-h-[44px]'
        }`}
      >
        <MessageCircle className="w-4 h-4 shrink-0" />
        <span>WhatsApp</span>
      </a>
    </div>
  );
};

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div className="flex flex-col items-center justify-center text-center py-16 px-6 rounded-xl border border-dashed border-[#D8D2C5] dark:border-[#28312C] bg-[#F2F0EB]/50 dark:bg-[#161B18]/60">
    <h3 className="font-serif text-xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF] mb-2">
      {title}
    </h3>
    <p className="text-sm text-[#5C574F] dark:text-[#A8A29A] max-w-md mb-6">{description}</p>
    {actionLabel && onAction && (
      <button
        onClick={onAction}
        className="px-5 py-2.5 text-sm font-medium rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] dark:hover:bg-[#52B788] text-white transition-colors"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export const BackButton: React.FC<{ label?: string; onClick?: () => void; className?: string }> = ({
  label = 'Back',
  onClick,
  className = '',
}) => {
  const { goBack } = useApp();
  return (
    <button
      type="button"
      onClick={onClick || goBack}
      className={`inline-flex items-center gap-1.5 text-xs font-medium text-[#5C574F] dark:text-[#A8A29A] hover:text-[#1C1B19] dark:hover:text-[#F4F3EF] transition-colors cursor-pointer py-1.5 pr-2 ${className}`}
    >
      <ArrowLeft className="w-4 h-4 shrink-0" />
      <span>{label}</span>
    </button>
  );
};

export const ConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({
  open,
  title,
  description,
  confirmLabel = 'Yes, Confirm',
  cancelLabel = 'Keep It',
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-xl bg-[#FAF9F6] dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] shadow-2xl p-6 animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-950/60 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="min-w-0 flex-1">
            <h3
              id="confirm-dialog-title"
              className="font-serif text-xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]"
            >
              {title}
            </h3>
            <p className="text-sm text-[#5C574F] dark:text-[#A8A29A] mt-1.5 leading-relaxed">
              {description}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-[#D8D2C5] dark:border-[#333D38] text-xs font-semibold text-[#1C1B19] dark:text-[#F4F3EF] hover:bg-[#F2F0EB] dark:hover:bg-[#1E2521] transition-colors cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onCancel();
            }}
            className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

