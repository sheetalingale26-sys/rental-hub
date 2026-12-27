import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  Landmark,
  Loader2,
  Printer,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { Booking } from '../../types/rental';
import { formatINR, formatShortDate } from '../../utils/format';
import { ContactSellerActions, Modal } from '../ui/Primitives';

export type PaymentMethodId = 'UPI' | 'Card' | 'NetBanking' | 'Wallet';

export const CheckoutModal: React.FC<{
  open: boolean;
  onClose: () => void;
  title?: string;
  summary: {
    dressTitle: string;
    sellerName: string;
    sellerPhone: string;
    sellerWhatsapp: string;
    startDate: string;
    endDate: string;
    days: number;
    variantLabel?: string;
    fulfillmentLabel: string;
    rentalAmount: number;
    securityDeposit: number;
    deliveryFee: number;
    discount: number;
    totalPayable: number;
  };
  onExecute: (outcome: 'paid' | 'pending' | 'failed', method: PaymentMethodId) => Booking | void;
  onViewBookings: () => void;
}> = ({ open, onClose, title = 'Demo Checkout', summary, onExecute, onViewBookings }) => {
  const [method, setMethod] = useState<PaymentMethodId>('UPI');
  const [upiId, setUpiId] = useState('priya.sharma@okaxis');
  const [cardLast4, setCardLast4] = useState('4532 ···· ···· 8891');
  const [bank, setBank] = useState('HDFC Bank');
  const [simOutcome, setSimOutcome] = useState<'paid' | 'pending' | 'failed'>('paid');
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{
    outcome: 'paid' | 'pending' | 'failed';
    booking?: Booking;
    method: PaymentMethodId;
  } | null>(null);

  const handlePay = () => {
    setProcessing(true);
    window.setTimeout(() => {
      const booking = onExecute(simOutcome, method) || undefined;
      setProcessing(false);
      setResult({ outcome: simOutcome, booking, method });
    }, 900);
  };

  const resetAndClose = () => {
    setResult(null);
    setProcessing(false);
    onClose();
  };

  return (
    <Modal open={open} onClose={resetAndClose} title={title} size="lg">
      {!result ? (
        <div className="space-y-6">
          <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-900 dark:text-amber-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Simulated payment demo. No real money is charged, and no live card or bank credentials are transmitted.
            </span>
          </div>

          {/* Itemized Price Breakdown */}
          <div className="p-4 rounded-xl bg-[#F2F0EB]/70 dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] space-y-2.5 text-sm">
            <div className="pb-2 border-b border-[#E5E1D8] dark:border-[#28312C]">
              <p className="font-serif text-base font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                {summary.dressTitle}
              </p>
              <p className="text-xs text-[#5C574F] dark:text-[#A8A29A] mt-0.5">
                {summary.sellerName} · {formatShortDate(summary.startDate)} to {formatShortDate(summary.endDate)} ({summary.days} days)
                {summary.variantLabel ? ` · ${summary.variantLabel}` : ''}
              </p>
              <p className="text-xs text-[#5C574F] dark:text-[#A8A29A] mt-0.5">
                {summary.fulfillmentLabel}
              </p>
            </div>
            <div className="flex justify-between tabular-nums">
              <span className="text-[#5C574F] dark:text-[#A8A29A]">Rental amount</span>
              <span>{formatINR(summary.rentalAmount)}</span>
            </div>
            <div className="flex justify-between tabular-nums">
              <span className="text-[#5C574F] dark:text-[#A8A29A]">Refundable security deposit</span>
              <span>{formatINR(summary.securityDeposit)}</span>
            </div>
            <div className="flex justify-between tabular-nums">
              <span className="text-[#5C574F] dark:text-[#A8A29A]">Delivery / pickup fee</span>
              <span>{summary.deliveryFee === 0 ? 'Free' : formatINR(summary.deliveryFee)}</span>
            </div>
            {summary.discount > 0 && (
              <div className="flex justify-between tabular-nums text-[#1B4332] dark:text-[#52B788]">
                <span>Promo discount</span>
                <span>−{formatINR(summary.discount)}</span>
              </div>
            )}
            <div className="pt-2 border-t border-[#E5E1D8] dark:border-[#28312C] flex justify-between font-semibold text-base tabular-nums">
              <span>Total payable (Demo)</span>
              <span>{formatINR(summary.totalPayable)}</span>
            </div>
          </div>

          {/* Payment Method Picker */}
          <div>
            <p className="text-xs font-medium text-[#5C574F] dark:text-[#A8A29A] mb-2.5">
              Choose demo payment method
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {([
                ['UPI', Smartphone],
                ['Card', CreditCard],
                ['NetBanking', Landmark],
                ['Wallet', Wallet],
              ] as const).map(([id, Icon]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMethod(id)}
                  className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    method === id
                      ? 'bg-[#E8F2EC] dark:bg-[#1E2521] border-[#1B4332] dark:border-[#52B788] text-[#1B4332] dark:text-[#52B788]'
                      : 'bg-white dark:bg-[#161B18] border-[#E5E1D8] dark:border-[#28312C] text-[#5C574F] dark:text-[#A8A29A]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{id}</span>
                </button>
              ))}
            </div>

            <div className="mt-3">
              {method === 'UPI' && (
                <input
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okaxis"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] font-mono"
                />
              )}
              {method === 'Card' && (
                <input
                  value={cardLast4}
                  onChange={(e) => setCardLast4(e.target.value)}
                  placeholder="Mock card number"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] font-mono"
                />
              )}
              {method === 'NetBanking' && (
                <select
                  value={bank}
                  onChange={(e) => setBank(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                >
                  <option>HDFC Bank</option>
                  <option>ICICI Bank</option>
                  <option>State Bank of India</option>
                  <option>Axis Bank</option>
                  <option>Kotak Mahindra</option>
                </select>
              )}
              {method === 'Wallet' && (
                <p className="text-xs text-[#5C574F] dark:text-[#A8A29A] px-1">
                  Simulated Paytm / Amazon Pay / Mobikwik wallet authorisation.
                </p>
              )}
            </div>
          </div>

          {/* Demo Outcome Simulator */}
          <div>
            <p className="text-xs font-medium text-[#5C574F] dark:text-[#A8A29A] mb-2">
              Simulate gateway response
            </p>
            <div className="grid grid-cols-3 gap-2">
              {([
                ['paid', 'Success'],
                ['pending', 'Pending'],
                ['failed', 'Failure'],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSimOutcome(key)}
                  className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    simOutcome === key
                      ? key === 'paid'
                        ? 'bg-[#1B4332] text-white border-[#1B4332]'
                        : key === 'pending'
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-rose-700 text-white border-rose-700'
                      : 'border-[#E5E1D8] dark:border-[#28312C] text-[#5C574F] dark:text-[#A8A29A]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={resetAndClose}
              className="sm:flex-1 py-3 rounded-lg border border-[#E5E1D8] dark:border-[#28312C] text-sm font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={processing}
              onClick={handlePay}
              className="sm:flex-[2] inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] dark:hover:bg-[#52B788] text-white text-sm font-medium disabled:opacity-70 cursor-pointer"
            >
              {processing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Simulating {method}...
                </>
              ) : (
                `Pay ${formatINR(summary.totalPayable)} (Demo)`
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5 text-center py-2">
          {result.outcome === 'paid' && (
            <CheckCircle2 className="w-12 h-12 mx-auto text-[#1B4332] dark:text-[#52B788]" />
          )}
          {result.outcome === 'pending' && (
            <Clock className="w-12 h-12 mx-auto text-amber-600" />
          )}
          {result.outcome === 'failed' && (
            <AlertCircle className="w-12 h-12 mx-auto text-rose-600" />
          )}

          <div>
            <h3 className="font-serif text-2xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
              {result.outcome === 'paid'
                ? 'Booking Confirmed (Demo)'
                : result.outcome === 'pending'
                ? 'Payment Verification Pending'
                : 'Simulated Payment Failed'}
            </h3>
            <p className="text-sm text-[#5C574F] dark:text-[#A8A29A] mt-1">
              {result.outcome === 'paid'
                ? `Simulated ${result.method} payment of ${formatINR(summary.totalPayable)} completed.`
                : result.outcome === 'pending'
                ? 'Awaiting simulated bank webhook. Track status inside My Bookings.'
                : 'No amount was charged. You can retry with another simulated option.'}
            </p>
          </div>

          {result.booking && (
            <div className="text-left p-4 rounded-xl bg-[#F2F0EB]/70 dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] text-xs space-y-2 tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#5C574F] dark:text-[#A8A29A]">Booking ID</span>
                <span className="font-mono font-semibold">{result.booking.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C574F] dark:text-[#A8A29A]">Demo Payment Ref</span>
                <span className="font-mono">{result.booking.paymentRef}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C574F] dark:text-[#A8A29A]">Handover OTP</span>
                <span className="font-mono font-semibold text-[#1B4332] dark:text-[#52B788]">
                  {result.booking.otpCode}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C574F] dark:text-[#A8A29A]">Security Deposit</span>
                <span>{formatINR(summary.securityDeposit)} ({result.outcome === 'paid' ? 'Held in Demo' : 'Not Charged'})</span>
              </div>
            </div>
          )}

          <ContactSellerActions
            phone={summary.sellerPhone}
            whatsapp={summary.sellerWhatsapp}
            sellerName={summary.sellerName}
            dressTitle={summary.dressTitle}
          />

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            {result.outcome === 'failed' ? (
              <button
                onClick={() => setResult(null)}
                className="flex-1 py-2.5 rounded-lg bg-[#1B4332] text-white text-sm font-medium cursor-pointer"
              >
                Retry Demo Payment
              </button>
            ) : (
              <button
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-1.5 flex-1 py-2.5 rounded-lg border border-[#E5E1D8] dark:border-[#28312C] text-sm font-medium cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print Receipt
              </button>
            )}
            <button
              onClick={() => {
                resetAndClose();
                onViewBookings();
              }}
              className="flex-1 py-2.5 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] text-white text-sm font-medium cursor-pointer"
            >
              Go to My Bookings
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};
