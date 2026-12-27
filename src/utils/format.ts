import { BookingStatus, VerificationStatus } from '../types/rental';

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatShortDate(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function daysBetween(start: string, end: string): number {
  const a = new Date(start);
  const b = new Date(end);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 3;
  const diff = Math.ceil((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, diff);
}

export function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function getCallUrl(phone: string): string {
  const cleaned = phone.replace(/[^+\d]/g, '');
  return `tel:${cleaned}`;
}

export function getWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  const withCountry = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${withCountry}?text=${encodeURIComponent(message)}`;
}

export function generateOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function generateId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

export function bookingStatusMeta(status: BookingStatus): {
  label: string;
  tone: string;
} {
  switch (status) {
    case 'requested':
      return { label: 'Awaiting Seller Approval', tone: 'text-amber-700 dark:text-amber-400' };
    case 'approved':
      return { label: 'Approved · Pay to Confirm', tone: 'text-[#1B4332] dark:text-[#52B788]' };
    case 'payment_pending':
      return { label: 'Payment Verification Pending', tone: 'text-amber-700 dark:text-amber-400' };
    case 'confirmed':
      return { label: 'Confirmed (Demo)', tone: 'text-[#1B4332] dark:text-[#52B788]' };
    case 'dispatched':
      return { label: 'Dispatched', tone: 'text-sky-700 dark:text-sky-400' };
    case 'ready_for_pickup':
      return { label: 'Ready for Pickup', tone: 'text-sky-700 dark:text-sky-400' };
    case 'delivered':
    case 'picked_up':
      return { label: 'With Buyer', tone: 'text-[#1B4332] dark:text-[#52B788]' };
    case 'return_scheduled':
      return { label: 'Return Pickup Scheduled', tone: 'text-amber-700 dark:text-amber-400' };
    case 'returned':
      return { label: 'Returned & Inspected', tone: 'text-[#5C574F] dark:text-[#A8A29A]' };
    case 'rejected':
      return { label: 'Declined by Seller', tone: 'text-rose-700 dark:text-rose-400' };
    case 'cancelled':
      return { label: 'Cancelled', tone: 'text-rose-700 dark:text-rose-400' };
    default:
      return { label: status, tone: 'text-[#5C574F] dark:text-[#A8A29A]' };
  }
}

export function verificationMeta(status: VerificationStatus): {
  label: string;
  tone: string;
} {
  switch (status) {
    case 'approved':
      return { label: 'Verified', tone: 'text-[#1B4332] dark:text-[#52B788]' };
    case 'pending':
      return { label: 'Under Review', tone: 'text-amber-700 dark:text-amber-400' };
    case 'resubmit':
      return { label: 'Resubmission Requested', tone: 'text-amber-700 dark:text-amber-400' };
    case 'rejected':
      return { label: 'Rejected', tone: 'text-rose-700 dark:text-rose-400' };
    default:
      return { label: 'Unverified', tone: 'text-[#5C574F] dark:text-[#A8A29A]' };
  }
}

export function addDaysIso(baseIso: string, offset: number): string {
  const d = new Date(baseIso);
  if (Number.isNaN(d.getTime())) return baseIso;
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}
