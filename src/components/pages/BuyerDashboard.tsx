import React, { useEffect, useState } from 'react';
import {
  Bell,
  Camera,
  CreditCard,
  FileText,
  Heart,
  LayoutGrid,
  MapPin,
  MessageSquare,
  Printer,
  ShoppingBag,
  ShieldCheck,
  Store,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { IMAGES, INDIAN_CITIES } from '../../data/seedData';
import { Booking, SavedAddress, UserAccount } from '../../types/rental';
import { bookingStatusMeta, formatINR, formatShortDate } from '../../utils/format';
import { InteractiveMascot } from '../auth/InteractiveMascot';
import { WorkspaceNavItem, WorkspaceShell } from '../layout/WorkspaceSidebar';
import { InboxView } from '../ui/InboxView';
import { BackButton, ConfirmDialog, ContactSellerActions, EmptyState, Modal, SafeImage } from '../ui/Primitives';
import { CheckoutModal, PaymentMethodId } from './CheckoutModal';

const AVATAR_PRESETS = [
  { label: 'Ivory', src: IMAGES.ivorySaree },
  { label: 'Cobalt', src: IMAGES.sheetalCobaltLehenga },
  { label: 'Rose', src: IMAGES.meeraRoseSaree },
  { label: 'Sage', src: IMAGES.sageAnarkali },
  { label: 'Plum', src: IMAGES.ananyaPlumSaree },
  { label: 'Classic', src: IMAGES.champagneSherwani },
];

const STYLE_OPTIONS = [
  'Wedding',
  'Sangeet',
  'Reception',
  'Mehendi',
  'Cocktail',
  'Festive',
  'Indo-Western',
  'Minimalist',
];

const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'Free Size', '38', '40', '42'];

type BuyerTab = 'bookings' | 'payments' | 'messages' | 'favorites' | 'profile' | 'addresses' | 'notifications';

export const BuyerDashboard: React.FC<{
  initialTab?: 'overview' | BuyerTab;
}> = ({ initialTab = 'bookings' }) => {
  const {
    user,
    dresses,
    bookings,
    conversations,
    navigate,
    logout,
    toggleFavorite,
    updateProfile,
    addAddress,
    removeAddress,
    markNotificationsRead,
    settleBookingPayment,
    requestCancellation,
    requestExtension,
    pushToast,
  } = useApp();

  const resolvedInitial: BuyerTab = initialTab === 'overview' ? 'bookings' : initialTab;
  const [tab, setTab] = useState<BuyerTab>(resolvedInitial);
  const [payingBooking, setPayingBooking] = useState<Booking | null>(null);
  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);
  const [receiptBooking, setReceiptBooking] = useState<Booking | null>(null);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    cancelLabel?: string;
    onConfirm: () => void;
  } | null>(null);
  const [profileForm, setProfileForm] = useState<{
    name: string;
    phone: string;
    city: string;
    avatar: string;
    locality: string;
    whatsapp: string;
    bio: string;
    dateOfBirth: string;
    gender: NonNullable<UserAccount['gender']> | '';
    preferredSize: string;
    instagramHandle: string;
    emergencyContact: string;
    stylePreferences: string[];
  }>({
    name: user?.name || '',
    phone: user?.phone || '',
    city: user?.city || 'Mumbai',
    avatar: user?.avatar || IMAGES.ivorySaree,
    locality: user?.locality || '',
    whatsapp: user?.whatsapp || user?.phone || '',
    bio: user?.bio || '',
    dateOfBirth: user?.dateOfBirth || '',
    gender: user?.gender || '',
    preferredSize: user?.preferredSize || 'M',
    instagramHandle: user?.instagramHandle || '',
    emergencyContact: user?.emergencyContact || '',
    stylePreferences: user?.stylePreferences || [],
  });
  const [pinnyPop, setPinnyPop] = useState(0);
  const [newAddr, setNewAddr] = useState<{
    label: string;
    recipient: string;
    phone: string;
    alternatePhone: string;
    email: string;
    line1: string;
    landmark: string;
    locality: string;
    city: string;
    state: string;
    pincode: string;
    idType: NonNullable<SavedAddress['idType']> | '';
    idLast4: string;
    instructions: string;
    verifiedConsent: boolean;
  }>({
    label: 'Home',
    recipient: user?.name || '',
    phone: user?.phone || '',
    alternatePhone: '',
    email: user?.email || '',
    line1: '',
    landmark: '',
    locality: '',
    city: user?.city || 'Mumbai',
    state:
      INDIAN_CITIES.find((c) => c.name === (user?.city || 'Mumbai'))?.state ||
      'Maharashtra',
    pincode: '',
    idType: '',
    idLast4: '',
    instructions: '',
    verifiedConsent: false,
  });

  useEffect(() => {
    if (initialTab && initialTab !== 'overview') {
      setTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        city: user.city || 'Mumbai',
        avatar: user.avatar || IMAGES.ivorySaree,
        locality: user.locality || '',
        whatsapp: user.whatsapp || user.phone || '',
        bio: user.bio || '',
        dateOfBirth: user.dateOfBirth || '',
        gender: user.gender || '',
        preferredSize: user.preferredSize || 'M',
        instagramHandle: user.instagramHandle || '',
        emergencyContact: user.emergencyContact || '',
        stylePreferences: user.stylePreferences || [],
      });
      setNewAddr((prev) => ({
        ...prev,
        recipient: prev.recipient || user.name || '',
        phone: prev.phone || user.phone || '',
        email: prev.email || user.email || '',
        city: prev.city || user.city || 'Mumbai',
        state:
          prev.state ||
          INDIAN_CITIES.find((c) => c.name === (user.city || 'Mumbai'))?.state ||
          'Maharashtra',
      }));
    }
  }, [user]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      pushToast('Please choose a valid image file.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfileForm((prev) => ({ ...prev, avatar: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleStylePreference = (style: string) => {
    setProfileForm((prev) => ({
      ...prev,
      stylePreferences: prev.stylePreferences.includes(style)
        ? prev.stylePreferences.filter((s) => s !== style)
        : [...prev.stylePreferences, style],
    }));
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0E110F] flex items-center justify-center px-4 py-16">
        <div className="max-w-xl w-full">
          <BackButton label="Back" className="mb-4" />
          <EmptyState
            title="Sign in to view your account"
            description="Access your bookings, payments & refundable deposits, saved favourites, and Seller Studio from one account."
            actionLabel="Sign In"
            onAction={() => navigate({ page: 'login' })}
          />
        </div>
      </div>
    );
  }

  const myBookings = bookings.filter(
    (b) => b.status !== 'cancelled' && b.buyerId === user.id
  );
  const paymentRecords = myBookings.filter((b) =>
    ['paid', 'failed', 'refunded'].includes(b.paymentStatus) ||
    ['approved', 'payment_pending', 'confirmed', 'dispatched', 'ready_for_pickup', 'delivered', 'picked_up', 'returned'].includes(b.status)
  );
  const favDresses = dresses.filter((d) => user.favorites.includes(d.id));
  const unreadCount = user.notifications.filter((n) => !n.read).length;
  const unreadMessages = conversations
    .filter((c) => c.buyerId === user.id)
    .reduce((sum, c) => sum + c.unreadByBuyer, 0);

  const navItems: WorkspaceNavItem[] = [
    { key: 'bookings', label: 'Bookings', icon: ShoppingBag, badge: myBookings.length },
    { key: 'payments', label: 'Payments & Deposits', icon: CreditCard },
    { key: 'messages', label: 'Messages', icon: MessageSquare, badge: unreadMessages || undefined },
    { key: 'favorites', label: 'Favourites', icon: Heart, badge: favDresses.length },
    { key: 'profile', label: 'Profile', icon: UserIcon },
    { key: 'addresses', label: 'Addresses', icon: MapPin },
    { key: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
  ];

  const headerMeta: Record<BuyerTab, { title: string; subtitle: string }> = {
    bookings: {
      title: 'Bookings',
      subtitle: 'Track upcoming wedding rentals, pickup OTPs, and order history.',
    },
    payments: {
      title: 'Payments & Deposits',
      subtitle: 'Demo payment records, refundable security deposits, and downloadable receipts.',
    },
    messages: {
      title: 'Messages',
      subtitle: 'Chat directly with sellers about sizing, blouse margins, and booking dates.',
    },
    favorites: {
      title: 'Favourites',
      subtitle: 'Saved lehengas, sarees, gowns, and sherwanis ready to reserve.',
    },
    profile: {
      title: 'Profile',
      subtitle: 'Manage your contact details and preferred Indian city.',
    },
    addresses: {
      title: 'Addresses',
      subtitle: 'Saved doorstep delivery and return pickup locations.',
    },
    notifications: {
      title: 'Notifications',
      subtitle: 'Booking approvals, dispatch reminders, and deposit updates.',
    },
  };

  const receiptCode = (b: Booking) => `RH-RCP-${b.id.replace(/\D/g, '').slice(-4) || '9001'}`;

  const downloadReceipt = (b: Booking) => {
    const content = [
      'RENTAL HUB INDIA — DEMO RECEIPT',
      '================================',
      `Receipt No: ${receiptCode(b)}`,
      `Booking ID: ${b.id}`,
      `Date: ${b.createdAt}`,
      `Customer: ${b.buyerName}`,
      `Seller: ${b.sellerName}`,
      `Outfit: ${b.dressTitle} (${b.variantLabel})`,
      `Rental Period: ${b.startDate} to ${b.endDate} (${b.days} days)`,
      '--------------------------------',
      `Rental Fee: INR ${b.rentalAmount}`,
      `Refundable Deposit: INR ${b.securityDeposit}`,
      `Delivery Fee: INR ${b.deliveryFee}`,
      `Discount: -INR ${b.discount}`,
      `Total Paid (Demo): INR ${b.totalPayable}`,
      `Payment Status: ${b.paymentStatus.toUpperCase()} (SIMULATED DEMO)`,
      `Deposit Status: ${b.depositStatus.replace(/_/g, ' ').toUpperCase()}`,
      '================================',
      'Note: Simulated frontend demo receipt. No real charge occurred.',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${receiptCode(b)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    pushToast(`Downloaded demo receipt ${receiptCode(b)}`, 'success');
  };

  return (
    <WorkspaceShell
      subtitle="Customer Account"
      profileName={user.name}
      profileMeta={user.email}
      profileAvatar={user.avatar}
      workspaceItems={[
        {
          label: 'Customer Dashboard',
          icon: LayoutGrid,
          active: true,
          onClick: () => setTab('bookings'),
        },
        {
          label: user.individualSellerId || user.shopSellerId ? 'Seller Studio' : 'Become a Seller',
          icon: Store,
          onClick: () => navigate({ page: 'seller-studio' }),
        },
      ]}
      navItems={navItems}
      activeKey={tab}
      onSelect={(key) => {
        const next = key as BuyerTab;
        setTab(next);
        if (next === 'notifications') markNotificationsRead();
      }}
      onSignOut={logout}
      headerTitle={headerMeta[tab].title}
      headerSubtitle={headerMeta[tab].subtitle}
      headerRight={
        <button
          type="button"
          onClick={() => navigate({ page: 'marketplace' })}
          className="px-5 py-2.5 text-[11px] font-semibold tracking-[0.14em] uppercase border border-[#1C1B19] dark:border-[#6B7670] text-[#1C1B19] dark:text-[#F4F3EF] hover:bg-[#1B4332] hover:border-[#1B4332] hover:text-white dark:hover:bg-[#40916C] dark:hover:border-[#40916C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Browse Outfits
        </button>
      }
    >
      {/* MESSAGES TAB */}
      {tab === 'messages' && <InboxView role="buyer" />}

      {/* PAYMENTS & DEPOSITS TAB (Matches Screenshot Layout) */}
      {tab === 'payments' && (
        <div className="space-y-6">
          <div className="px-5 py-4 bg-[#F3F0EA] dark:bg-[#171C19] border border-[#E5E1D8] dark:border-[#242D28] text-sm text-[#4B463F] dark:text-[#C5C9C6]">
            All payment and refund statuses below are{' '}
            <strong className="font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
              simulated demo states
            </strong>
            . No real charges or bank transfers have occurred.
          </div>

          {paymentRecords.length === 0 ? (
            <EmptyState
              title="No payment records yet"
              description="Once you reserve an outfit, your rental fee, refundable deposit, and demo receipts will appear here."
              actionLabel="Browse Outfits"
              onAction={() => navigate({ page: 'marketplace' })}
            />
          ) : (
            <div className="bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-[#E5E1D8] dark:border-[#242D28] text-[10px] font-semibold tracking-[0.16em] uppercase text-[#6B655D] dark:text-[#8E9691] bg-[#FAF9F6]/80 dark:bg-[#161C19]">
                    <th className="px-6 py-4">Receipt / Outfit</th>
                    <th className="px-4 py-4">Rental</th>
                    <th className="px-4 py-4">Deposit</th>
                    <th className="px-4 py-4">Total Paid</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#242D28] tabular-nums">
                  {paymentRecords.map((b) => {
                    const isPaid = b.paymentStatus === 'paid';
                    const isFailed = b.paymentStatus === 'failed';
                    return (
                      <tr key={b.id} className="hover:bg-[#FAF9F6]/60 dark:hover:bg-[#171E1A]/60 transition-colors">
                        <td className="px-6 py-5">
                          <p className="font-medium text-sm text-[#1C1B19] dark:text-[#F4F3EF]">
                            {b.dressTitle}
                          </p>
                          <p className="font-mono text-xs text-[#6B655D] dark:text-[#8E9691] mt-1">
                            {receiptCode(b)}
                          </p>
                        </td>
                        <td className="px-4 py-5 font-mono text-sm text-[#1C1B19] dark:text-[#F4F3EF]">
                          {formatINR(b.rentalAmount)}
                        </td>
                        <td className="px-4 py-5">
                          <p className="font-mono text-sm text-[#1C1B19] dark:text-[#F4F3EF]">
                            {formatINR(b.securityDeposit)}
                          </p>
                          <p className="text-[11px] text-[#6B655D] dark:text-[#8E9691] mt-0.5 capitalize">
                            {b.depositStatus === 'refunded_demo'
                              ? 'Refunded (Demo)'
                              : b.depositStatus === 'pending_return'
                              ? 'Refund Pending'
                              : 'Refundable'}
                          </p>
                        </td>
                        <td className="px-4 py-5 font-mono text-sm font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                          {formatINR(b.totalPayable)}
                        </td>
                        <td className="px-4 py-5">
                          <span
                            className={`inline-flex px-2.5 py-1 text-[10px] font-semibold tracking-[0.08em] uppercase border ${
                              isPaid
                                ? 'bg-[#E6EFE9] dark:bg-[#192A21] text-[#1B4332] dark:text-[#74C69D] border-[#C5D8CB] dark:border-[#2C4A3A]'
                                : isFailed
                                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60'
                                : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'
                            }`}
                          >
                            {isPaid ? 'Paid (Demo)' : isFailed ? 'Failed (Demo)' : 'Pending'}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-right">
                          {isPaid ? (
                            <button
                              type="button"
                              onClick={() => setReceiptBooking(b)}
                              className="inline-flex items-center gap-2 px-4 py-2 text-[11px] font-semibold tracking-[0.12em] uppercase border border-[#D8D2C5] dark:border-[#333D38] text-[#1C1B19] dark:text-[#F4F3EF] hover:border-[#1B4332] dark:hover:border-[#52B788] transition-colors cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              Receipt
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPayingBooking(b)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 text-[11px] font-semibold tracking-[0.1em] uppercase bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] text-white transition-colors cursor-pointer"
                            >
                              {isFailed ? 'Retry' : 'Pay Now'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* BOOKINGS TAB */}
      {tab === 'bookings' && (
        myBookings.length === 0 ? (
          <EmptyState
            title="No bookings yet"
            description="Browse lehengas, sarees, gowns, and sherwanis to book your first rental."
            actionLabel="Explore Marketplace"
            onAction={() => navigate({ page: 'marketplace' })}
          />
        ) : (
          <div className="space-y-4">
            {myBookings.map((b) => {
              const meta = bookingStatusMeta(b.status);
              return (
                <div
                  key={b.id}
                  className="p-5 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] space-y-4"
                >
                  <div className="flex flex-col sm:flex-row gap-4">
                    <SafeImage
                      src={b.dressImage}
                      alt={b.dressTitle}
                      className="w-20 h-24 object-cover object-top shrink-0 bg-[#F2F0EB]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className={`text-xs font-semibold ${meta.tone}`}>{meta.label}</span>
                        <span className="font-mono text-xs text-[#6B655D] dark:text-[#8E9691]">{b.id}</span>
                      </div>
                      <h3 className="font-serif text-xl font-medium mt-0.5 text-[#1C1B19] dark:text-[#F4F3EF]">
                        {b.dressTitle}
                      </h3>
                      <p className="text-xs text-[#6B655D] dark:text-[#8E9691] mt-0.5">
                        {b.sellerName} · {formatShortDate(b.startDate)} – {formatShortDate(b.endDate)}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-xs tabular-nums">
                        <span>Total: <strong>{formatINR(b.totalPayable)}</strong></span>
                        <span>Deposit: <strong>{formatINR(b.securityDeposit)}</strong> ({b.depositStatus.replace(/_/g, ' ')})</span>
                        <span>OTP: <strong className="font-mono text-[#1B4332] dark:text-[#52B788]">{b.otpCode}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3.5 border-t border-[#E5E1D8] dark:border-[#242D28] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <ContactSellerActions
                      phone={b.sellerPhone}
                      whatsapp={b.sellerWhatsapp}
                      sellerName={b.sellerName}
                      dressTitle={b.dressTitle}
                      compact
                    />
                    <div className="flex flex-wrap gap-2">
                      {(b.status === 'approved' || (b.status === 'payment_pending' && b.paymentStatus === 'failed')) && (
                        <button
                          onClick={() => setPayingBooking(b)}
                          className="px-4 py-2 bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-medium cursor-pointer"
                        >
                          {b.paymentStatus === 'failed' ? 'Retry Payment' : `Pay ${formatINR(b.totalPayable)}`}
                        </button>
                      )}
                      {b.paymentStatus === 'paid' && (
                        <button
                          onClick={() => setReceiptBooking(b)}
                          className="px-3.5 py-2 border border-[#D8D2C5] dark:border-[#333D38] text-xs font-medium cursor-pointer"
                        >
                          Receipt
                        </button>
                      )}
                      {['delivered', 'picked_up'].includes(b.status) && !b.extensionRequested && (
                        <button
                          onClick={() => requestExtension(b.id, 'Extend +2 days')}
                          className="px-3.5 py-2 border border-[#D8D2C5] dark:border-[#333D38] text-xs font-medium cursor-pointer"
                        >
                          Request Extension
                        </button>
                      )}
                      {['requested', 'approved'].includes(b.status) && (
                        <button
                          onClick={() =>
                            setConfirmState({
                              title: 'Cancel this booking?',
                              description: `Are you sure you want to cancel "${b.dressTitle}" (${b.id})? Once confirmed, it will be removed from your bookings list.`,
                              confirmLabel: 'Yes, Cancel Booking',
                              cancelLabel: 'Keep Booking',
                              onConfirm: () => requestCancellation(b.id, 'Event date changed'),
                            })
                          }
                          className="px-3.5 py-2 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-400 text-xs font-medium cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        onClick={() => setDetailBooking(b)}
                        className="px-3.5 py-2 border border-[#D8D2C5] dark:border-[#333D38] text-xs font-medium cursor-pointer"
                      >
                        Timeline
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {/* FAVOURITES TAB */}
      {tab === 'favorites' && (
        favDresses.length === 0 ? (
          <EmptyState
            title="No saved outfits yet"
            description="Tap the heart icon on any dress to save it here for quick comparison."
            actionLabel="Browse Outfits"
            onAction={() => navigate({ page: 'marketplace' })}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {favDresses.map((dress) => (
              <div key={dress.id} className="group flex flex-col">
                <div className="relative aspect-[3/4] overflow-hidden bg-[#F2F0EB] dark:bg-[#161B18] mb-3">
                  <button onClick={() => navigate({ page: 'dress', id: dress.id })} className="w-full h-full block cursor-pointer">
                    <SafeImage src={dress.images[0]} alt={dress.title} className="w-full h-full object-cover object-top" />
                  </button>
                  <button
                    onClick={() =>
                      setConfirmState({
                        title: 'Remove from favourites?',
                        description: `Are you sure you want to remove "${dress.title}" from your saved outfits?`,
                        confirmLabel: 'Yes, Remove',
                        cancelLabel: 'Keep Saved',
                        onConfirm: () => toggleFavorite(dress.id),
                      })
                    }
                    aria-label="Remove favourite"
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/90 dark:bg-[#0E110F]/85 cursor-pointer"
                  >
                    <Heart className="w-4 h-4 fill-[#1B4332] text-[#1B4332] dark:fill-[#52B788] dark:text-[#52B788]" />
                  </button>
                </div>
                <button
                  onClick={() => navigate({ page: 'dress', id: dress.id })}
                  className="font-serif text-lg font-medium text-left hover:text-[#1B4332] dark:hover:text-[#74C69D] cursor-pointer"
                >
                  {dress.title}
                </button>
                <p className="text-sm tabular-nums text-[#6B655D] dark:text-[#8E9691]">
                  {formatINR(dress.weekendPrice)} / 3 days · {dress.locality}
                </p>
              </div>
            ))}
          </div>
        )
      )}

      {/* ADDRESSES TAB */}
      {tab === 'addresses' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="space-y-4">
            {user.addresses.length === 0 ? (
              <div className="p-8 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] flex flex-col items-center text-center">
                <div className="mb-2">
                  <InteractiveMascot
                    mood="happy"
                    popTrigger={pinnyPop}
                    compact
                  />
                </div>
                <h3 className="font-serif text-2xl font-medium text-[#1C1B19] dark:text-[#F4F3EF] mt-1">
                  Hi {user.name.split(' ')[0]}! Pinny is ready
                </h3>
                <p className="text-sm text-[#6B655D] dark:text-[#8E9691] max-w-sm mt-2 leading-relaxed">
                  No delivery address saved yet. Add your verified doorstep location on the right so sellers can confirm your identity and arrange smooth delivery &amp; pickup.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPinnyPop((p) => p + 1)}
                    className="px-4 py-2 text-xs font-semibold tracking-[0.1em] uppercase border border-[#1B4332] dark:border-[#52B788] text-[#1B4332] dark:text-[#74C69D] hover:bg-[#1B4332] hover:text-white dark:hover:bg-[#40916C] dark:hover:text-white transition-colors cursor-pointer"
                  >
                    Say Hi to Pinny
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'marketplace' })}
                    className="px-4 py-2 text-xs font-semibold tracking-[0.1em] uppercase text-[#6B655D] dark:text-[#A6ADA8] hover:text-[#1B4332] dark:hover:text-[#74C69D] transition-colors cursor-pointer"
                  >
                    Explore Outfits →
                  </button>
                </div>
                <div className="mt-6 pt-5 border-t border-[#E5E1D8] dark:border-[#242D28] w-full flex items-center justify-center gap-2 text-xs text-[#6B655D] dark:text-[#8E9691]">
                  <ShieldCheck className="w-4 h-4 text-[#1B4332] dark:text-[#52B788] shrink-0" />
                  <span>Your contact &amp; ID proof stay private until you book</span>
                </div>
              </div>
            ) : (
              user.addresses.map((a) => (
                <div
                  key={a.id}
                  className="p-5 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] flex items-start justify-between gap-3"
                >
                  <div className="text-sm space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] bg-[#E6EFE9] dark:bg-[#192A21] text-[#1B4332] dark:text-[#74C69D] border border-[#C5D8CB] dark:border-[#2C4A3A]">
                        {a.label}
                      </span>
                      <p className="font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                        {a.recipient}
                      </p>
                      {a.verifiedConsent && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#1B4332] dark:text-[#74C69D]">
                          <ShieldCheck className="w-3.5 h-3.5" /> Verified
                        </span>
                      )}
                    </div>
                    <p className="text-[#4B463F] dark:text-[#C5C9C6]">
                      {a.line1}
                      {a.landmark ? `, Near ${a.landmark}` : ''}
                    </p>
                    <p className="text-[#6B655D] dark:text-[#8E9691]">
                      {[a.locality, a.city, a.state].filter(Boolean).join(', ')} — {a.pincode}
                    </p>
                    <p className="text-xs text-[#6B655D] dark:text-[#8E9691]">
                      Phone: {a.phone}
                      {a.alternatePhone ? ` · Alt: ${a.alternatePhone}` : ''}
                      {a.email ? ` · ${a.email}` : ''}
                    </p>
                    {a.idType && (
                      <p className="text-xs text-[#1B4332] dark:text-[#74C69D] font-medium">
                        ID: {a.idType}
                        {a.idLast4 ? ` (ending ${a.idLast4})` : ''}
                      </p>
                    )}
                    {a.instructions && (
                      <p className="text-xs text-[#6B655D] dark:text-[#8E9691] italic">
                        “{a.instructions}”
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmState({
                        title: 'Delete this address?',
                        description: `Are you sure you want to remove "${a.label}" (${a.line1}, ${a.city}) from your saved addresses?`,
                        confirmLabel: 'Yes, Delete',
                        cancelLabel: 'Keep Address',
                        onConfirm: () => removeAddress(a.id),
                      })
                    }
                    className="p-1.5 text-[#6B655D] hover:text-rose-600 cursor-pointer shrink-0"
                    aria-label="Remove address"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newAddr.recipient.trim()) {
                pushToast('Please enter the recipient full name.', 'error');
                return;
              }
              if (!newAddr.phone.trim()) {
                pushToast('Please enter a valid contact phone number.', 'error');
                return;
              }
              if (!newAddr.email.trim() || !newAddr.email.includes('@')) {
                pushToast('Please enter a valid email address.', 'error');
                return;
              }
              if (!newAddr.line1.trim()) {
                pushToast('Please enter your building, flat, or street address.', 'error');
                return;
              }
              if (newAddr.pincode.length !== 6) {
                pushToast('Please enter a valid 6-digit pincode.', 'error');
                return;
              }
              if (!newAddr.verifiedConsent) {
                pushToast('Please confirm that this address belongs to you.', 'error');
                return;
              }
              addAddress({
                label: newAddr.label.trim() || 'Home',
                recipient: newAddr.recipient.trim(),
                phone: newAddr.phone.trim(),
                alternatePhone: newAddr.alternatePhone.trim() || undefined,
                email: newAddr.email.trim(),
                line1: newAddr.line1.trim(),
                landmark: newAddr.landmark.trim() || undefined,
                locality: newAddr.locality.trim(),
                city: newAddr.city,
                state: newAddr.state.trim() || undefined,
                pincode: newAddr.pincode,
                idType: newAddr.idType || undefined,
                idLast4: newAddr.idLast4.trim() || undefined,
                instructions: newAddr.instructions.trim() || undefined,
                verifiedConsent: true,
              });
              setPinnyPop((p) => p + 1);
              setNewAddr((prev) => ({
                ...prev,
                alternatePhone: '',
                line1: '',
                landmark: '',
                locality: '',
                pincode: '',
                idType: '',
                idLast4: '',
                instructions: '',
                verifiedConsent: false,
              }));
            }}
            className="p-6 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] space-y-4"
          >
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                Add delivery address
              </h3>
              <p className="text-xs text-[#6B655D] dark:text-[#8E9691] mt-0.5">
                Provide complete contact &amp; verification details so sellers know this is a genuine doorstep.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#6B655D] dark:text-[#8E9691] mb-1">
                  Address Label
                </label>
                <select
                  value={newAddr.label}
                  onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
                >
                  <option value="Home">Home</option>
                  <option value="Work / Office">Work / Office</option>
                  <option value="Event Venue">Event Venue</option>
                  <option value="Family Home">Family Home</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6B655D] dark:text-[#8E9691] mb-1">
                  6-Digit Pincode *
                </label>
                <input
                  value={newAddr.pincode}
                  inputMode="numeric"
                  maxLength={6}
                  onChange={(e) =>
                    setNewAddr({
                      ...newAddr,
                      pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                    })
                  }
                  placeholder="e.g. 400050"
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#6B655D] dark:text-[#8E9691] mb-1">
                  Recipient Full Name *
                </label>
                <input
                  value={newAddr.recipient}
                  onChange={(e) => setNewAddr({ ...newAddr, recipient: e.target.value })}
                  placeholder="Full name as on ID"
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6B655D] dark:text-[#8E9691] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={newAddr.email}
                  onChange={(e) => setNewAddr({ ...newAddr, email: e.target.value })}
                  placeholder="you@example.com"
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#6B655D] dark:text-[#8E9691] mb-1">
                  Primary Phone / WhatsApp *
                </label>
                <input
                  type="tel"
                  value={newAddr.phone}
                  onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                  placeholder="+91 98XXXXXXXX"
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6B655D] dark:text-[#8E9691] mb-1">
                  Alternate Phone (Optional)
                </label>
                <input
                  type="tel"
                  value={newAddr.alternatePhone}
                  onChange={(e) => setNewAddr({ ...newAddr, alternatePhone: e.target.value })}
                  placeholder="Backup contact number"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#6B655D] dark:text-[#8E9691] mb-1">
                Building / Flat / Street Address *
              </label>
              <input
                value={newAddr.line1}
                onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
                placeholder="House/Flat no., building name, road"
                required
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#6B655D] dark:text-[#8E9691] mb-1">
                  Nearby Landmark *
                </label>
                <input
                  value={newAddr.landmark}
                  onChange={(e) => setNewAddr({ ...newAddr, landmark: e.target.value })}
                  placeholder="e.g. Near Metro Gate 2"
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6B655D] dark:text-[#8E9691] mb-1">
                  Area / Locality *
                </label>
                <input
                  value={newAddr.locality}
                  onChange={(e) => setNewAddr({ ...newAddr, locality: e.target.value })}
                  placeholder="e.g. Indiranagar / Bandra"
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#6B655D] dark:text-[#8E9691] mb-1">
                  City *
                </label>
                <select
                  value={newAddr.city}
                  onChange={(e) => {
                    const selected = INDIAN_CITIES.find((c) => c.name === e.target.value);
                    setNewAddr({
                      ...newAddr,
                      city: e.target.value,
                      state: selected?.state || newAddr.state,
                    });
                  }}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
                >
                  {INDIAN_CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#6B655D] dark:text-[#8E9691] mb-1">
                  State
                </label>
                <input
                  value={newAddr.state}
                  onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                  placeholder="e.g. Maharashtra"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
                />
              </div>
            </div>

            <div className="p-3.5 bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28] space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1B4332] dark:text-[#74C69D]">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Identity verification (optional quick check)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#6B655D] dark:text-[#8E9691] mb-1">
                    ID Proof Type
                  </label>
                  <select
                    value={newAddr.idType}
                    onChange={(e) =>
                      setNewAddr({
                        ...newAddr,
                        idType: e.target.value as NonNullable<SavedAddress['idType']> | '',
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]"
                  >
                    <option value="">Select ID type</option>
                    <option value="Aadhaar Card">Aadhaar Card</option>
                    <option value="PAN Card">PAN Card</option>
                    <option value="Passport">Passport</option>
                    <option value="Driving Licence">Driving Licence</option>
                    <option value="Voter ID">Voter ID</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#6B655D] dark:text-[#8E9691] mb-1">
                    Last 4 Digits / ID Ref
                  </label>
                  <input
                    value={newAddr.idLast4}
                    maxLength={12}
                    onChange={(e) => setNewAddr({ ...newAddr, idLast4: e.target.value })}
                    placeholder="e.g. 4829"
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#6B655D] dark:text-[#8E9691] mb-1">
                Delivery / Gate Instructions (Optional)
              </label>
              <textarea
                rows={2}
                value={newAddr.instructions}
                onChange={(e) => setNewAddr({ ...newAddr, instructions: e.target.value })}
                placeholder="Tower/floor, guard intercom, or preferred pickup time"
                className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28] resize-none"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#4B463F] dark:text-[#C5C9C6] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={newAddr.verifiedConsent}
                onChange={(e) =>
                  setNewAddr({ ...newAddr, verifiedConsent: e.target.checked })
                }
                required
                className="mt-0.5 accent-[#1B4332]"
              />
              <span>
                I confirm this address is genuine and belongs to me, and I am reachable here for outfit delivery and return pickup.
              </span>
            </label>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] dark:hover:bg-[#52B788] text-white text-xs font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer"
            >
              Save Verified Address
            </button>
          </form>
        </div>
      )}

      {/* NOTIFICATIONS TAB */}
      {tab === 'notifications' && (
        <div className="space-y-3 max-w-2xl">
          {user.notifications.map((n) => (
            <div key={n.id} className="p-5 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]">
              <div className="flex justify-between gap-2 text-sm font-semibold">
                <span>{n.title}</span>
                <span className="text-xs font-normal text-[#6B655D] dark:text-[#8E9691]">{n.date}</span>
              </div>
              <p className="text-sm text-[#6B655D] dark:text-[#8E9691] mt-1">{n.body}</p>
            </div>
          ))}
        </div>
      )}

      {/* PROFILE TAB */}
      {tab === 'profile' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateProfile({
              ...profileForm,
              gender: profileForm.gender || undefined,
            });
          }}
          className="max-w-3xl space-y-6"
        >
          {/* Avatar Card */}
          <div className="p-6 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="relative shrink-0">
                <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#1B4332] dark:border-[#52B788] bg-[#F2F0EB] dark:bg-[#1A211D]">
                  <SafeImage
                    src={profileForm.avatar}
                    alt={profileForm.name || 'Profile avatar'}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <label
                  title="Upload profile photo"
                  className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] text-white flex items-center justify-center border-2 border-white dark:border-[#121714] cursor-pointer shadow"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="flex-1 min-w-0">
                <h2 className="font-serif text-lg font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                  Profile Photo &amp; Avatar
                </h2>
                <p className="text-xs text-[#6B655D] dark:text-[#8E9691] mt-0.5">
                  Upload your own photo or pick an avatar so sellers recognize you during pickups and chats.
                </p>

                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] text-white cursor-pointer transition-colors">
                    <Camera className="w-3.5 h-3.5" /> Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="sr-only"
                    />
                  </label>
                  {AVATAR_PRESETS.map((preset) => {
                    const selected = profileForm.avatar === preset.src;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setProfileForm((prev) => ({ ...prev, avatar: preset.src }))}
                        title={`Use ${preset.label} avatar`}
                        className={`w-9 h-9 rounded-full overflow-hidden border-2 transition-all cursor-pointer ${
                          selected
                            ? 'border-[#1B4332] dark:border-[#52B788] scale-105 ring-2 ring-[#52B788]/30'
                            : 'border-[#E5E1D8] dark:border-[#28312C] hover:border-[#1B4332]/60'
                        }`}
                      >
                        <SafeImage src={preset.src} alt={preset.label} className="w-full h-full object-cover object-top" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Personal & Contact Info */}
          <div className="p-6 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] space-y-4">
            <div>
              <h2 className="font-serif text-lg font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                Personal &amp; Contact Details
              </h2>
              <p className="text-xs text-[#6B655D] dark:text-[#8E9691] mt-0.5">
                Used for booking confirmations, pickup coordination, and deposit refunds.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5">Full name</label>
                <input
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">Email address</label>
                <input
                  value={user.email}
                  disabled
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F2F0EB] dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#242D28] text-[#6B655D] dark:text-[#8E9691] cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">Phone (for delivery &amp; seller contact)</label>
                <input
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder="+91 98200 00000"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">WhatsApp number</label>
                <input
                  value={profileForm.whatsapp}
                  onChange={(e) => setProfileForm({ ...profileForm, whatsapp: e.target.value })}
                  placeholder="+91 98200 00000"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">Date of birth</label>
                <input
                  type="date"
                  value={profileForm.dateOfBirth}
                  onChange={(e) => setProfileForm({ ...profileForm, dateOfBirth: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">Gender</label>
                <select
                  value={profileForm.gender}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      gender: e.target.value as typeof profileForm.gender,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
                >
                  <option value="">Select</option>
                  <option value="Woman">Woman</option>
                  <option value="Man">Man</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
            </div>
          </div>

          {/* Location & Delivery */}
          <div className="p-6 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] space-y-4">
            <h2 className="font-serif text-lg font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
              Location &amp; Alternate Contact
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5">Preferred city</label>
                <select
                  value={profileForm.city}
                  onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
                >
                  {INDIAN_CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                  {!INDIAN_CITIES.some((c) => c.name === profileForm.city) && profileForm.city && (
                    <option value={profileForm.city}>{profileForm.city}</option>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">Locality / Neighbourhood</label>
                <input
                  value={profileForm.locality}
                  onChange={(e) => setProfileForm({ ...profileForm, locality: e.target.value })}
                  placeholder="e.g. Bandra West, Indiranagar"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1.5">Alternate / Emergency contact (optional)</label>
                <input
                  value={profileForm.emergencyContact}
                  onChange={(e) => setProfileForm({ ...profileForm, emergencyContact: e.target.value })}
                  placeholder="Name & phone in case you’re busy on event day"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
                />
              </div>
            </div>
          </div>

          {/* Style & Fit Preferences */}
          <div className="p-6 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] space-y-4">
            <h2 className="font-serif text-lg font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
              Style &amp; Fit Preferences
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5">Usual outfit size</label>
                <select
                  value={profileForm.preferredSize}
                  onChange={(e) => setProfileForm({ ...profileForm, preferredSize: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
                >
                  {SIZE_OPTIONS.map((sz) => (
                    <option key={sz} value={sz}>
                      {sz}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">Instagram handle (optional)</label>
                <input
                  value={profileForm.instagramHandle}
                  onChange={(e) => setProfileForm({ ...profileForm, instagramHandle: e.target.value })}
                  placeholder="@yourhandle"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-2">Occasions &amp; styles you love</label>
              <div className="flex flex-wrap gap-2">
                {STYLE_OPTIONS.map((style) => {
                  const active = profileForm.stylePreferences.includes(style);
                  return (
                    <button
                      key={style}
                      type="button"
                      onClick={() => toggleStylePreference(style)}
                      className={`px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1B4332] dark:bg-[#40916C] border-[#1B4332] dark:border-[#40916C] text-white'
                          : 'bg-[#FAF9F6] dark:bg-[#0E110F] border-[#E5E1D8] dark:border-[#28312C] text-[#5C574F] dark:text-[#A8A29A] hover:border-[#1B4332] dark:hover:border-[#52B788]'
                      }`}
                    >
                      {style}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5">Bio / Fit note for sellers (optional)</label>
              <textarea
                rows={3}
                value={profileForm.bio}
                onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                placeholder="e.g. Height 5'4&quot;, usually wear 3-inch heels with lehengas. Prefer breathable silk or chanderi fabrics."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#242D28]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] text-white text-xs font-semibold tracking-[0.1em] uppercase cursor-pointer"
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() =>
                  setProfileForm({
                    name: user.name || '',
                    phone: user.phone || '',
                    city: user.city || 'Mumbai',
                    avatar: user.avatar || IMAGES.ivorySaree,
                    locality: user.locality || '',
                    whatsapp: user.whatsapp || user.phone || '',
                    bio: user.bio || '',
                    dateOfBirth: user.dateOfBirth || '',
                    gender: user.gender || '',
                    preferredSize: user.preferredSize || 'M',
                    instagramHandle: user.instagramHandle || '',
                    emergencyContact: user.emergencyContact || '',
                    stylePreferences: user.stylePreferences || [],
                  })
                }
                className="px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] border border-[#D8D2C5] dark:border-[#28312C] text-[#5C574F] dark:text-[#A8A29A] hover:text-[#1C1B19] dark:hover:text-[#F4F3EF] cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Payment Modal */}
      {payingBooking && (
        <CheckoutModal
          open
          title="Complete Booking Payment (Demo)"
          onClose={() => setPayingBooking(null)}
          summary={{
            dressTitle: payingBooking.dressTitle,
            sellerName: payingBooking.sellerName,
            sellerPhone: payingBooking.sellerPhone,
            sellerWhatsapp: payingBooking.sellerWhatsapp,
            startDate: payingBooking.startDate,
            endDate: payingBooking.endDate,
            days: payingBooking.days,
            variantLabel: payingBooking.variantLabel,
            fulfillmentLabel: payingBooking.deliveryAddress || `Pickup · ${payingBooking.pickupSlot || 'Scheduled'}`,
            rentalAmount: payingBooking.rentalAmount,
            securityDeposit: payingBooking.securityDeposit,
            deliveryFee: payingBooking.deliveryFee,
            discount: payingBooking.discount,
            totalPayable: payingBooking.totalPayable,
          }}
          onExecute={(outcome, method: PaymentMethodId) => {
            settleBookingPayment(payingBooking.id, outcome, method);
          }}
          onViewBookings={() => setTab('payments')}
        />
      )}

      {/* Booking Timeline Modal */}
      <Modal
        open={Boolean(detailBooking)}
        onClose={() => setDetailBooking(null)}
        title={detailBooking ? `Booking ${detailBooking.id}` : ''}
      >
        {detailBooking && (
          <div className="space-y-4">
            <div className="text-sm">
              <p className="font-serif text-lg font-semibold">{detailBooking.dressTitle}</p>
              <p className="text-xs text-[#6B655D] dark:text-[#8E9691] mt-0.5">
                Verification OTP: <strong className="font-mono text-[#1B4332] dark:text-[#52B788]">{detailBooking.otpCode}</strong>
              </p>
            </div>
            <div className="space-y-3 border-l border-[#E5E1D8] dark:border-[#242D28] pl-4">
              {detailBooking.timeline.map((ev, i) => (
                <div key={i} className="text-xs">
                  <p className="font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">{ev.label}</p>
                  <p className="text-[#6B655D] dark:text-[#8E9691]">{ev.detail}</p>
                  <p className="text-[11px] opacity-70 mt-0.5">{ev.timestamp}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* Printable / Downloadable Receipt Modal */}
      <Modal
        open={Boolean(receiptBooking)}
        onClose={() => setReceiptBooking(null)}
        title={receiptBooking ? `Demo Receipt · ${receiptCode(receiptBooking)}` : ''}
      >
        {receiptBooking && (
          <div className="space-y-5 text-sm">
            <div className="p-4 bg-[#F3F0EA] dark:bg-[#171C19] border border-[#E5E1D8] dark:border-[#242D28] text-xs text-[#4B463F] dark:text-[#C5C9C6]">
              Simulated demo receipt. No real payment or bank settlement occurred.
            </div>
            <div className="space-y-2 border-b border-[#E5E1D8] dark:border-[#242D28] pb-4">
              <p className="font-serif text-xl font-semibold">{receiptBooking.dressTitle}</p>
              <p className="text-xs text-[#6B655D] dark:text-[#8E9691]">
                Seller: {receiptBooking.sellerName} · Booking {receiptBooking.id}
              </p>
              <p className="text-xs text-[#6B655D] dark:text-[#8E9691]">
                Dates: {formatShortDate(receiptBooking.startDate)} – {formatShortDate(receiptBooking.endDate)} ({receiptBooking.days} days)
              </p>
            </div>
            <div className="space-y-2 tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#6B655D] dark:text-[#8E9691]">Rental Fee</span>
                <span className="font-mono">{formatINR(receiptBooking.rentalAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B655D] dark:text-[#8E9691]">Refundable Security Deposit</span>
                <span className="font-mono">{formatINR(receiptBooking.securityDeposit)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B655D] dark:text-[#8E9691]">Delivery Fee</span>
                <span className="font-mono">{formatINR(receiptBooking.deliveryFee)}</span>
              </div>
              {receiptBooking.discount > 0 && (
                <div className="flex justify-between text-[#1B4332] dark:text-[#74C69D]">
                  <span>Discount</span>
                  <span className="font-mono">−{formatINR(receiptBooking.discount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-3 border-t border-[#E5E1D8] dark:border-[#242D28] text-base font-semibold">
                <span>Total Paid (Demo)</span>
                <span className="font-mono">{formatINR(receiptBooking.totalPayable)}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => downloadReceipt(receiptBooking)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold tracking-[0.1em] uppercase cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" /> Download Receipt
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#D8D2C5] dark:border-[#333D38] text-xs font-semibold tracking-[0.1em] uppercase cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Print
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        description={confirmState?.description || ''}
        confirmLabel={confirmState?.confirmLabel}
        cancelLabel={confirmState?.cancelLabel}
        onConfirm={() => confirmState?.onConfirm()}
        onCancel={() => setConfirmState(null)}
      />
    </WorkspaceShell>
  );
};
