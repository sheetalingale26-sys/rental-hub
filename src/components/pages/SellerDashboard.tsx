import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Archive,
  BarChart3,
  Camera,
  ExternalLink,
  ImagePlus,
  LayoutDashboard,
  LayoutGrid,
  Mail,
  MapPin,
  MessageSquare,
  Package,
  Pencil,
  Plus,
  ShieldCheck,
  Store,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  CATEGORY_ANALYTICS,
  CUSTOM_CATEGORY_VALUE,
  IMAGES,
  INDIAN_CITIES,
  MEN_OUTFIT_CATEGORIES,
  MONTHLY_ANALYTICS,
  PRESET_OUTFIT_CATEGORIES,
  SEED_PAYOUTS,
  WOMEN_OUTFIT_CATEGORIES,
} from '../../data/seedData';
import { Booking, DressCategory, DressListing, SellerType } from '../../types/rental';
import {
  bookingStatusMeta,
  formatINR,
  formatShortDate,
  verificationMeta,
} from '../../utils/format';
import { InteractiveMascot } from '../auth/InteractiveMascot';
import { WorkspaceNavItem, WorkspaceShell } from '../layout/WorkspaceSidebar';
import { InboxView } from '../ui/InboxView';
import { BackButton, ConfirmDialog, ContactSellerActions, EmptyState, Modal, SafeImage } from '../ui/Primitives';

type SellerTab = 'overview' | 'listings' | 'bookings' | 'messages' | 'earnings' | 'payouts';

export const SellerDashboard: React.FC = () => {
  const {
    theme,
    user,
    sellers,
    dresses,
    bookings,
    payouts,
    conversations,
    navigate,
    logout,
    activateSellerProfile,
    updateSellerProfile,
    addSellerPost,
    addSellerHighlight,
    submitVerificationDocs,
    saveDressListing,
    toggleDressArchive,
    updateBookingStatus,
    requestPayout,
    pushToast,
  } = useApp();

  const [tab, setTab] = useState<SellerTab>('overview');
  const [inspectSellerId, setInspectSellerId] = useState<string>('');
  const [showActivationForm, setShowActivationForm] = useState(false);
  const [activationMode, setActivationMode] = useState<SellerType>('individual');

  const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];
  const VIEW_SLOTS = ['Front View', 'Back View', 'Detail / Work', 'Full Look'] as const;

  // Listing modal state
  const [listingModalOpen, setListingModalOpen] = useState(false);
  const [editingListingId, setEditingListingId] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    cancelLabel?: string;
    onConfirm: () => void;
  } | null>(null);
  const [customerInfoBooking, setCustomerInfoBooking] = useState<Booking | null>(null);
  const [customCategory, setCustomCategory] = useState('');
  const [listingForm, setListingForm] = useState({
    title: '',
    category: 'Lehenga' as DressCategory,
    occasion: 'Sangeet & Wedding',
    brand: '',
    color: 'Emerald Green',
    sizes: ['S', 'M'] as string[],
    weekendPrice: 3500,
    rentalPricePerDay: 1400,
    securityDeposit: 4000,
    retailValue: 45000,
    description: '',
    viewImages: ['', '', '', ''] as string[],
  });

  // Activation form
  const [actForm, setActForm] = useState({
    displayName: user?.name || '',
    handle: `@${(user?.name || 'wardrobe').toLowerCase().replace(/\s+/g, '.')}`,
    city: user?.city || 'Mumbai',
    locality: 'Bandra West',
    phone: user?.phone || '+919820000000',
    whatsapp: user?.phone || '+919820000000',
    bio: '',
  });

  // Edit Profile modal
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [editProfileForm, setEditProfileForm] = useState({
    type: 'individual' as SellerType,
    displayName: '',
    handle: '',
    bio: '',
    city: 'Mumbai',
    locality: '',
    phone: '',
    whatsapp: '',
    deliveryFee: 200,
    pickupHours: '11:00 AM – 7:30 PM',
    avatar: IMAGES.sageAnarkali,
    coverImage: IMAGES.heroLehenga,
  });

  // Story highlight creator inside Edit Profile modal
  const [hlForm, setHlForm] = useState({
    title: '',
    caption: '',
    coverImage: IMAGES.ivorySaree,
  });
  const [pinnyPop, setPinnyPop] = useState(0);

  // Payout form state
  const [payoutAmount, setPayoutAmount] = useState('');
  const [payoutMethod, setPayoutMethod] = useState<'UPI' | 'Bank Transfer'>('UPI');
  const [payoutDest, setPayoutDest] = useState('');

  // Quick verification modal
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [docType, setDocType] = useState('PAN + Address Proof');
  const [docName, setDocName] = useState('');

  // Only show the logged-in user's OWN seller profile(s) — never another user's account!
  const ownSellers = useMemo(() => {
    if (!user) return [];
    return sellers.filter(
      (s) =>
        s.id === user.individualSellerId ||
        s.id === user.shopSellerId ||
        s.ownerUserId === user.id
    );
  }, [sellers, user]);

  const seller = useMemo(() => {
    if (showActivationForm) return undefined;
    if (inspectSellerId) {
      const found = ownSellers.find((s) => s.id === inspectSellerId);
      if (found) return found;
    }
    return ownSellers[0];
  }, [inspectSellerId, ownSellers, showActivationForm]);

  const myListings = useMemo(
    () =>
      seller
        ? dresses
            .filter((d) => d.sellerId === seller.id)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        : [],
    [dresses, seller]
  );
  const myBookings = useMemo(
    () => (seller ? bookings.filter((b) => b.sellerId === seller.id) : []),
    [bookings, seller]
  );
  const myPayouts = useMemo(
    () => (seller ? payouts.filter((p) => p.sellerId === seller.id) : []),
    [payouts, seller]
  );

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0E110F] flex items-center justify-center px-4 py-16">
        <div className="max-w-xl w-full">
          <BackButton label="Back" className="mb-4" />
          <EmptyState
            title="Sign in to access Seller Studio"
            description="Manage your listings, bookings, 10% fee breakdowns, and payouts from one clean dashboard."
            actionLabel="Sign In"
            onAction={() => navigate({ page: 'login' })}
          />
        </div>
      </div>
    );
  }

  // Per-seller earnings math
  const paidBookings = myBookings.filter((b) => b.paymentStatus === 'paid');
  const grossEarnings =
    (seller?.historicalGross ?? 0) + paidBookings.reduce((sum, b) => sum + b.rentalAmount, 0);
  const platformFees = Math.round(grossEarnings * 0.1);
  const netEarnings = Math.max(0, grossEarnings - platformFees);
  const pendingClearance =
    seller?.pendingClearance ??
    myBookings
      .filter((b) =>
        ['approved', 'payment_pending', 'confirmed', 'dispatched', 'ready_for_pickup', 'delivered', 'picked_up'].includes(b.status)
      )
      .reduce((sum, b) => sum + Math.max(0, b.rentalAmount - b.platformFee), 0);
  const withdrawnTotal = myPayouts
    .filter((p) => p.status !== 'failed')
    .reduce((sum, p) => sum + p.amount, 0);
  const sessionNewWithdrawn = myPayouts
    .filter((p) => p.status !== 'failed' && !SEED_PAYOUTS.some((sp) => sp.id === p.id))
    .reduce((sum, p) => sum + p.amount, 0);
  const withdrawableBalance =
    seller?.withdrawableSeed !== undefined
      ? Math.max(0, seller.withdrawableSeed - sessionNewWithdrawn)
      : Math.max(0, Math.round(netEarnings * 0.45) - withdrawnTotal);
  const repeatRate = seller?.repeatRate ?? 0;
  const emptyMonthly = [
    { month: 'Jul', revenue: 0, bookings: 0, fee: 0 },
    { month: 'Aug', revenue: 0, bookings: 0, fee: 0 },
    { month: 'Sep', revenue: 0, bookings: 0, fee: 0 },
    { month: 'Oct', revenue: 0, bookings: 0, fee: 0 },
    { month: 'Nov', revenue: 0, bookings: 0, fee: 0 },
    { month: 'Dec', revenue: 0, bookings: 0, fee: 0 },
  ];
  const monthlyData = seller?.monthlyAnalytics?.length
    ? seller.monthlyAnalytics
    : seller
    ? emptyMonthly
    : MONTHLY_ANALYTICS.map((m) => ({ ...m, revenue: 0, bookings: 0, fee: 0 }));
  const categoryData = seller?.categoryAnalytics?.length
    ? seller.categoryAnalytics
    : seller
    ? []
    : CATEGORY_ANALYTICS.map((c) => ({ ...c, earnings: 0 }));

  const readImageFile = (file: File | undefined, cb: (url: string) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') cb(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const toggleListingSize = (sz: string) => {
    setListingForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(sz)
        ? prev.sizes.length > 1
          ? prev.sizes.filter((s) => s !== sz)
          : prev.sizes
        : [...prev.sizes, sz],
    }));
  };

  const openEditProfile = () => {
    if (!seller) return;
    setEditProfileForm({
      type: seller.type,
      displayName: seller.displayName,
      handle: seller.handle,
      bio: seller.bio,
      city: seller.city,
      locality: seller.locality,
      phone: seller.phone,
      whatsapp: seller.whatsapp,
      deliveryFee: seller.deliveryFee,
      pickupHours: seller.pickupHours || '11:00 AM – 7:30 PM',
      avatar: seller.avatar,
      coverImage: seller.coverImage,
    });
    setHlForm({ title: '', caption: '', coverImage: seller.coverImage || IMAGES.ivorySaree });
    setEditProfileOpen(true);
  };

  const openNewListing = () => {
    setEditingListingId(null);
    setCustomCategory('');
    setListingForm({
      title: '',
      category: 'Lehenga',
      occasion: 'Sangeet & Wedding',
      brand: '',
      color: 'Emerald Green',
      sizes: seller?.type === 'shop' ? ['XS', 'S', 'M', 'L'] : ['S', 'M'],
      weekendPrice: 3800,
      rentalPricePerDay: 1450,
      securityDeposit: 4000,
      retailValue: 48000,
      description: '',
      viewImages: ['', '', '', ''],
    });
    setListingModalOpen(true);
  };

  const openEditListing = (d: DressListing) => {
    setEditingListingId(d.id);
    const isPreset = PRESET_OUTFIT_CATEGORIES.includes(d.category);
    setCustomCategory(isPreset ? '' : d.category);
    setListingForm({
      title: d.title,
      category: isPreset ? d.category : CUSTOM_CATEGORY_VALUE,
      occasion: d.occasion,
      brand: d.brand,
      color: d.color,
      sizes: d.sizes.length ? d.sizes : ['M'],
      weekendPrice: d.weekendPrice,
      rentalPricePerDay: d.rentalPricePerDay,
      securityDeposit: d.securityDeposit,
      retailValue: d.retailValue,
      description: d.description,
      viewImages: [d.images[0] || '', d.images[1] || '', d.images[2] || '', d.images[3] || ''],
    });
    setListingModalOpen(true);
  };

  const submitListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!seller) return;
    if (listingForm.category === CUSTOM_CATEGORY_VALUE && !customCategory.trim()) {
      pushToast('Please enter a name for your new category.', 'error');
      return;
    }
    const resolvedCategory: DressCategory =
      listingForm.category === CUSTOM_CATEGORY_VALUE
        ? customCategory.trim()
        : listingForm.category;
    const sizeArr = listingForm.sizes.length ? listingForm.sizes : ['M'];
    const finalImgs = listingForm.viewImages.filter(Boolean);
    const imagesToSave = finalImgs.length ? finalImgs : [IMAGES.heroLehenga];
    const saved = saveDressListing({
      id: editingListingId || undefined,
      sellerId: seller.id,
      sellerType: seller.type,
      title: listingForm.title.trim(),
      category: resolvedCategory,
      occasion: listingForm.occasion,
      brand: listingForm.brand || seller.displayName,
      condition: 'Pristine',
      description: listingForm.description || 'Professionally steam-finished before dispatch.',
      rentalPricePerDay: Number(listingForm.rentalPricePerDay),
      weekendPrice: Number(listingForm.weekendPrice),
      securityDeposit: Number(listingForm.securityDeposit),
      retailValue: Number(listingForm.retailValue),
      color: listingForm.color,
      sizes: sizeArr,
      variants:
        seller.type === 'shop'
          ? sizeArr.map((sz, i) => ({
              id: `v-${i}-${sz}`,
              size: sz,
              color: listingForm.color,
              stock: 2,
            }))
          : undefined,
      packages: [
        { id: 'pkg-3', label: '3-Day Weekend', days: 3, price: Number(listingForm.weekendPrice) },
        { id: 'pkg-5', label: '5-Day Extended', days: 5, price: Math.round(Number(listingForm.weekendPrice) * 1.48) },
      ],
      flexibleDates: true,
      images: imagesToSave,
      localPreviewOnly: imagesToSave.some((u) => u.startsWith('data:')),
      city: seller.city,
      locality: seller.locality,
      careNotes: 'Steam finished before handover. Dry cleaning included.',
      cancellationPolicy: 'Free cancellation up to 5 days prior.',
      blockedDates: [],
      status: 'active',
    });
    if (!editingListingId) {
      addSellerPost(seller.id, {
        image: imagesToSave[0],
        caption: `${listingForm.title.trim()} — sizes ${sizeArr.join(', ')} · ₹${Number(listingForm.weekendPrice).toLocaleString('en-IN')} / 3 days.`,
        linkedDressId: saved.id,
        tag: listingForm.category,
      });
    }
    setListingModalOpen(false);
  };

  const unreadMessages = seller
    ? conversations
        .filter((c) => c.sellerId === seller.id)
        .reduce((sum, c) => sum + c.unreadBySeller, 0)
    : 0;

  const navItems: WorkspaceNavItem[] = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'listings', label: 'Listings', icon: Store, badge: myListings.length },
    { key: 'bookings', label: 'Bookings', icon: Package, badge: myBookings.length },
    { key: 'messages', label: 'Messages', icon: MessageSquare, badge: unreadMessages || undefined },
    { key: 'earnings', label: 'Earnings', icon: BarChart3 },
    { key: 'payouts', label: 'Payouts', icon: Wallet },
  ];

  const headerMeta: Record<SellerTab, { title: string; subtitle: string }> = {
    overview: {
      title: seller ? seller.displayName : 'Activate Seller Profile',
      subtitle: seller
        ? `${seller.type === 'shop' ? 'Rental Shop' : 'Individual Seller'} · ${seller.locality}, ${seller.city} · ${seller.handle}`
        : 'Start renting out your wardrobe or boutique collection.',
    },
    listings: {
      title: 'Listings',
      subtitle: 'Add new outfits, edit ₹ pricing & deposits, or pause items.',
    },
    bookings: {
      title: 'Bookings',
      subtitle: 'Approve requests, contact buyers directly, and confirm returns.',
    },
    messages: {
      title: 'Messages',
      subtitle: 'Answer buyer doubts about fitting, blouse margins, and availability.',
    },
    earnings: {
      title: 'Earnings & Fees',
      subtitle: 'Transparent 10% platform fee deduction on every completed rental.',
    },
    payouts: {
      title: 'Payouts',
      subtitle: 'Request demo UPI or bank transfers and track payout status.',
    },
  };

  return (
    <WorkspaceShell
      subtitle="Seller Studio"
      profileName={seller ? seller.displayName : user.name}
      profileMeta={seller ? `${seller.city} · ${seller.type === 'shop' ? 'Shop' : 'Individual'}` : user.email}
      profileAvatar={seller ? seller.avatar : user.avatar}
      workspaceItems={[
        {
          label: 'Customer Dashboard',
          icon: LayoutGrid,
          onClick: () => navigate({ page: 'account', tab: 'bookings' }),
        },
        {
          label: 'Seller Studio',
          icon: Store,
          active: true,
          onClick: () => setTab('overview'),
        },
      ]}
      sidebarExtra={
        ownSellers.length > 0 ? (
          <div className="space-y-1.5 pt-2 border-t border-[#E5E1D8] dark:border-[#242D28]">
            <label
              htmlFor="sidebar-seller-select"
              className="block text-[10px] font-semibold tracking-[0.16em] uppercase text-[#6B655D] dark:text-[#8E9691]"
            >
              My Storefronts ({ownSellers.length})
            </label>
            <select
              id="sidebar-seller-select"
              value={showActivationForm ? '__activate__' : seller?.id || ''}
              onChange={(e) => {
                const val = e.target.value;
                if (val === '__activate__') {
                  setShowActivationForm(true);
                } else {
                  setShowActivationForm(false);
                  setInspectSellerId(val);
                }
              }}
              className="w-full px-2.5 py-2 text-xs font-medium bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF] cursor-pointer"
            >
              {ownSellers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.displayName} · {s.type === 'shop' ? 'Shop' : 'Individual'}
                </option>
              ))}
              {ownSellers.length < 2 && (
                <option value="__activate__">+ Add Another Profile</option>
              )}
            </select>
          </div>
        ) : undefined
      }
      navItems={navItems}
      activeKey={tab}
      onSelect={(key) => {
        setShowActivationForm(false);
        setTab(key as SellerTab);
      }}
      onSignOut={logout}
      headerTitle={headerMeta[tab].title}
      headerSubtitle={headerMeta[tab].subtitle}
      headerRight={
        seller && !showActivationForm ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openEditProfile}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-[11px] font-semibold tracking-[0.12em] uppercase border border-[#D8D2C5] dark:border-[#333D38] text-[#1C1B19] dark:text-[#F4F3EF] hover:border-[#1B4332] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" /> Edit Profile
            </button>
            <button
              type="button"
              onClick={() =>
                navigate(
                  seller.type === 'individual'
                    ? { page: 'seller', slug: seller.slug }
                    : { page: 'shop', slug: seller.slug }
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-[11px] font-semibold tracking-[0.12em] uppercase border border-[#D8D2C5] dark:border-[#333D38] text-[#1C1B19] dark:text-[#F4F3EF] hover:border-[#1B4332] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Storefront <ExternalLink className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={openNewListing}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-[11px] font-semibold tracking-[0.12em] uppercase bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Outfit
            </button>
          </div>
        ) : undefined
      }
    >
      {/* Pinny Welcome + Own Seller Profile Builder (never shows someone else's account) */}
      {!seller || showActivationForm ? (
        <div className="space-y-6">
          {/* Same Dashboard KPI Overview — starting cleanly at ₹0 */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
            {[
              { label: 'Gross Sales', value: formatINR(0) },
              { label: 'Your Net (90%)', value: formatINR(0), accent: true },
              { label: 'Withdrawable', value: formatINR(0) },
              { label: 'Active Outfits', value: '0' },
            ].map((k) => (
              <div
                key={k.label}
                className="p-5 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]"
              >
                <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#6B655D] dark:text-[#8E9691]">
                  {k.label}
                </p>
                <p
                  className={`font-serif text-2xl sm:text-3xl font-semibold mt-2 ${
                    k.accent
                      ? 'text-[#1B4332] dark:text-[#52B788]'
                      : 'text-[#1C1B19] dark:text-[#F4F3EF]'
                  }`}
                >
                  {k.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] overflow-hidden">
            {/* Pinny Welcome Panel */}
            <div className="lg:col-span-5 bg-[#F2F0EB] dark:bg-[#141A16] p-7 sm:p-8 flex flex-col items-center justify-center text-center border-b lg:border-b-0 lg:border-r border-[#E5E1D8] dark:border-[#242D28]">
              <InteractiveMascot
                mood="happy"
                emailLength={actForm.displayName.length}
                popTrigger={pinnyPop}
                compact
              />
              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                Welcome, {user.name.split(' ')[0]}!
              </h2>
              <p className="text-xs text-[#5C574F] dark:text-[#A8A29A] mt-1.5 max-w-xs leading-relaxed">
                I’m Pinny! Build your own seller profile below. Choose whether you are an <strong>Individual Seller</strong> (listed in Sellers &amp; Home) or a <strong>Rental Shop</strong> (listed in Lookbooks &amp; Home).
              </p>
              <button
                type="button"
                onClick={() => setPinnyPop((p) => p + 1)}
                className="mt-4 px-3.5 py-1.5 rounded-lg text-xs font-medium border border-[#D8D2C5] dark:border-[#28312C] text-[#1B4332] dark:text-[#74C69D] hover:bg-white dark:hover:bg-[#1E2521] cursor-pointer"
              >
                Say hi to Pinny
              </button>
            </div>

            {/* Edit / Create Own Profile Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const created = activateSellerProfile(activationMode, {
                  ...actForm,
                  autoApprove: true,
                });
                setShowActivationForm(false);
                setInspectSellerId(created.id);
                setPinnyPop((p) => p + 1);
              }}
              className="lg:col-span-7 p-6 sm:p-8 space-y-4"
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1B4332] dark:text-[#74C69D] mb-1">
                  Set Up Your Storefront
                </p>
                <h3 className="font-serif text-2xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                  Create Your Seller Profile
                </h3>
                <p className="text-xs text-[#6B655D] dark:text-[#8E9691] mt-1">
                  After saving, use <strong>Edit Profile</strong> anytime to add Story Highlights, outfits, and photos.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {([
                  ['individual', 'Individual Seller', 'Appears in Sellers & Home'],
                  ['shop', 'Rental Shop', 'Appears in Lookbooks & Home'],
                ] as const).map(([t, label, desc]) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setActivationMode(t)}
                    className={`p-3 text-left border cursor-pointer transition-colors ${
                      activationMode === t
                        ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#40916C] dark:border-[#40916C]'
                        : 'border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF] hover:border-[#1B4332]/50'
                    }`}
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.08em]">{label}</p>
                    <p className={`text-[11px] mt-0.5 ${activationMode === t ? 'text-white/85' : 'text-[#6B655D] dark:text-[#8E9691]'}`}>
                      {desc}
                    </p>
                  </button>
                ))}
              </div>

              <input
                required
                value={actForm.displayName}
                onChange={(e) => setActForm({ ...actForm, displayName: e.target.value })}
                placeholder={activationMode === 'individual' ? 'Your display name' : 'Your rental shop name'}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  value={actForm.handle}
                  onChange={(e) => setActForm({ ...actForm, handle: e.target.value })}
                  placeholder="@yourhandle"
                  className="px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                />
                <input
                  required
                  value={actForm.phone}
                  onChange={(e) => setActForm({ ...actForm, phone: e.target.value })}
                  placeholder="+91 98200 00000"
                  className="px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                />
              </div>
              <textarea
                rows={2}
                value={actForm.bio}
                onChange={(e) => setActForm({ ...actForm, bio: e.target.value })}
                placeholder="Short bio describing your wardrobe or boutique style..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={actForm.city}
                  onChange={(e) => setActForm({ ...actForm, city: e.target.value })}
                  className="px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                >
                  {INDIAN_CITIES.map((c) => (
                    <option key={c.name} value={c.name}>{c.name}</option>
                  ))}
                </select>
                <input
                  value={actForm.locality}
                  onChange={(e) => setActForm({ ...actForm, locality: e.target.value })}
                  placeholder="Area / Locality"
                  className="px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] text-white text-xs font-semibold tracking-[0.12em] uppercase cursor-pointer"
              >
                Publish My {activationMode === 'individual' ? 'Seller Profile' : 'Rental Shop'}
              </button>
            </form>
          </div>
        </div>
      ) : (
        <>
          {/* Verification Notice / Rejection Notification */}
          {seller.verificationStatus === 'rejected' ? (
            <div className="mb-6 px-5 py-4 bg-rose-50 dark:bg-rose-950/35 border border-rose-300 dark:border-rose-800/70 text-xs text-rose-900 dark:text-rose-200 flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="font-semibold text-sm text-rose-800 dark:text-rose-200">
                  Notification: Your seller profile was rejected by Admin
                  {seller.rejectedAt ? ` (${formatShortDate(seller.rejectedAt)})` : ''}
                </p>
                <p className="text-rose-700 dark:text-rose-300">
                  {seller.verificationNote
                    ? `Reason: ${seller.verificationNote}`
                    : 'Your verification was declined. Please update your details and resubmit your documents.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setVerifyOpen(true)}
                className="px-3.5 py-2 bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer shrink-0"
              >
                Resubmit Docs →
              </button>
            </div>
          ) : (
            seller.verificationStatus !== 'approved' && (
              <div className="mb-6 px-5 py-3.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
                <span>
                  Verification: <strong>{verificationMeta(seller.verificationStatus).label}</strong>.{' '}
                  {seller.verificationStatus === 'resubmit' && seller.verificationNote
                    ? seller.verificationNote
                    : 'Submit documents to start accepting bookings.'}
                </span>
                <button
                  type="button"
                  onClick={() => setVerifyOpen(true)}
                  className="font-semibold underline cursor-pointer"
                >
                  Submit docs →
                </button>
              </div>
            )
          )}

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]">
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#6B655D] dark:text-[#8E9691]">Gross Sales</p>
                  <p className="font-mono tabular-nums text-2xl font-semibold mt-1.5">{formatINR(grossEarnings)}</p>
                </div>
                <div className="p-5 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]">
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#6B655D] dark:text-[#8E9691]">Your Net (90%)</p>
                  <p className="font-mono tabular-nums text-2xl font-semibold text-[#1B4332] dark:text-[#74C69D] mt-1.5">{formatINR(netEarnings)}</p>
                </div>
                <div className="p-5 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]">
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#6B655D] dark:text-[#8E9691]">Withdrawable</p>
                  <p className="font-mono tabular-nums text-2xl font-semibold mt-1.5">{formatINR(withdrawableBalance)}</p>
                </div>
                <div className="p-5 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]">
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#6B655D] dark:text-[#8E9691]">Active Outfits</p>
                  <p className="font-mono tabular-nums text-2xl font-semibold mt-1.5">
                    {myListings.filter((l) => l.status === 'active').length}
                  </p>
                </div>
              </div>

              {(() => {
                const isHighSales = grossEarnings >= 10000;
                const isGrowingSales = grossEarnings > 0 && grossEarnings < 10000;
                const pinnyMood = isHighSales ? 'happy' : isGrowingSales ? 'idle' : 'encourage';
                const pinnyTitle = isHighSales
                  ? 'Amazing sales!'
                  : isGrowingSales
                  ? 'Nice start!'
                  : 'Try better!';
                const pinnyNote = isHighSales
                  ? 'Your outfits are getting lots of love — keep going!'
                  : isGrowingSales
                  ? 'A few more listings or highlights can boost your sales.'
                  : 'Add outfits & story highlights to get your first booking.';

                return (
                  <div className="p-6 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <h2 className="font-serif text-xl font-semibold">Recent Revenue (₹)</h2>
                      <button
                        onClick={() => setTab('earnings')}
                        className="text-xs font-semibold text-[#1B4332] dark:text-[#74C69D] hover:underline cursor-pointer"
                      >
                        See 10% fee breakdown →
                      </button>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                      <div className="lg:col-span-9 h-56 w-full min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={monthlyData}>
                            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                            <YAxis
                              tick={{ fontSize: 11 }}
                              tickFormatter={(v) =>
                                v === 0
                                  ? '₹0'
                                  : v < 1000
                                  ? `₹${Math.round(v)}`
                                  : `₹${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k`
                              }
                            />
                            <Tooltip
                              formatter={(value) => formatINR(Number(value ?? 0))}
                              contentStyle={{
                                backgroundColor: theme === 'dark' ? '#161B18' : '#FFFFFF',
                                borderColor: theme === 'dark' ? '#28312C' : '#E5E1D8',
                                borderRadius: '4px',
                                color: theme === 'dark' ? '#F4F3EF' : '#1C1B19',
                              }}
                            />
                            <Area
                              type="monotone"
                              dataKey="revenue"
                              stroke={theme === 'dark' ? '#52B788' : '#1B4332'}
                              fill="#52B788"
                              fillOpacity={0.2}
                              strokeWidth={2.2}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="lg:col-span-3 flex flex-col items-center justify-center text-center p-4 bg-[#F7F5F0] dark:bg-[#151B17] border border-[#E5E1D8] dark:border-[#242D28]">
                        <InteractiveMascot
                          mood={pinnyMood}
                          popTrigger={pinnyPop}
                          compact
                        />
                        <p className="mt-1 font-serif text-base font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                          {pinnyTitle}
                        </p>
                        <p className="text-[11px] leading-relaxed text-[#6B655D] dark:text-[#8E9691] mt-1 max-w-[190px]">
                          {pinnyNote}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setPinnyPop((p) => p + 1);
                            if (!isHighSales) {
                              openNewListing();
                            }
                          }}
                          className="mt-3 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] border border-[#D8D2C5] dark:border-[#2E3832] text-[#1B4332] dark:text-[#74C69D] hover:border-[#1B4332] dark:hover:border-[#52B788] transition-colors cursor-pointer"
                        >
                          {isHighSales ? 'Celebrate!' : '+ Add Outfit'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* LISTINGS */}
          {tab === 'listings' && (
            myListings.length === 0 ? (
              <EmptyState
                title="No outfits listed yet"
                description="Add your first outfit with ₹ rental price and refundable deposit."
                actionLabel="Add First Outfit"
                onAction={openNewListing}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {myListings.map((d) => (
                  <div
                    key={d.id}
                    className="bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] flex flex-col"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-[#F2F0EB]">
                      <SafeImage src={d.images[0]} alt={d.title} className="w-full h-full object-cover object-top" />
                    </div>
                    <div className="p-4 flex flex-col flex-1 gap-1.5">
                      <p className="text-[10px] uppercase tracking-[0.14em] text-[#6B655D] dark:text-[#8E9691]">
                        {d.status} · {d.category}
                      </p>
                      <h3 className="font-serif text-lg font-medium line-clamp-1">{d.title}</h3>
                      <p className="text-xs font-mono tabular-nums text-[#4B463F] dark:text-[#C5C9C6]">
                        {formatINR(d.weekendPrice)} / 3d · Deposit {formatINR(d.securityDeposit)}
                      </p>
                      <div className="mt-auto pt-3 flex gap-2">
                        <button
                          onClick={() => openEditListing(d)}
                          className="flex-1 py-2 border border-[#D8D2C5] dark:border-[#333D38] text-xs font-medium cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => {
                            if (d.status === 'active') {
                              setConfirmState({
                                title: 'Archive this listing?',
                                description: `Are you sure you want to archive "${d.title}"? Buyers will no longer see it in the marketplace until you restore it.`,
                                confirmLabel: 'Yes, Archive',
                                cancelLabel: 'Keep Active',
                                onConfirm: () => toggleDressArchive(d.id),
                              });
                            } else {
                              toggleDressArchive(d.id);
                            }
                          }}
                          className="px-3 py-2 border border-[#D8D2C5] dark:border-[#333D38] text-xs cursor-pointer"
                          aria-label="Archive listing"
                        >
                          <Archive className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {/* BOOKINGS */}
          {tab === 'bookings' && (
            myBookings.length === 0 ? (
              <EmptyState title="No bookings yet" description="Incoming rental requests and confirmed orders appear here." />
            ) : (
              <div className="space-y-4">
                {myBookings.map((b) => {
                  const meta = bookingStatusMeta(b.status);
                  return (
                    <div
                      key={b.id}
                      className="p-5 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] space-y-3"
                    >
                      <div className="flex flex-wrap justify-between gap-2 text-xs">
                        <span className={`font-semibold ${meta.tone}`}>{meta.label}</span>
                        <span className="font-mono text-[#6B655D]">{b.id} · OTP {b.otpCode}</span>
                      </div>
                      <p className="font-serif text-lg font-medium">{b.dressTitle}</p>
                      <p className="text-xs text-[#6B655D] dark:text-[#8E9691] tabular-nums">
                        Buyer: <strong>{b.buyerName}</strong> · {formatShortDate(b.startDate)} – {formatShortDate(b.endDate)} · Rental {formatINR(b.rentalAmount)} (10% fee {formatINR(b.platformFee)})
                      </p>
                      {(b.buyerEmail || b.buyerLocation || b.buyerIdType) && (
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#5C574F] dark:text-[#A8A29A] bg-[#FAF9F6] dark:bg-[#0E110F] px-3 py-2 border border-[#E5E1D8] dark:border-[#242D28]">
                          {b.buyerIdType && (
                            <span className="inline-flex items-center gap-1 font-medium text-[#1B4332] dark:text-[#74C69D]">
                              <ShieldCheck className="w-3.5 h-3.5" /> {b.buyerIdType} {b.buyerIdNumber ? `(${b.buyerIdNumber})` : 'Verified'}
                            </span>
                          )}
                          {b.buyerEmail && (
                            <span className="inline-flex items-center gap-1">
                              <Mail className="w-3 h-3" /> {b.buyerEmail}
                            </span>
                          )}
                          {b.buyerLocation && (
                            <span className="inline-flex items-center gap-1 truncate max-w-full">
                              <MapPin className="w-3 h-3 shrink-0" /> {b.buyerLocation}
                            </span>
                          )}
                        </div>
                      )}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-[#E5E1D8] dark:border-[#242D28]">
                        <div className="flex flex-wrap items-center gap-2">
                          <ContactSellerActions
                            phone={b.buyerPhone}
                            whatsapp={b.buyerPhone}
                            sellerName={b.buyerName}
                            dressTitle={b.dressTitle}
                            compact
                            labelPrefix="Buyer"
                          />
                          <button
                            type="button"
                            onClick={() => setCustomerInfoBooking(b)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] border border-[#1B4332]/40 dark:border-[#52B788]/40 text-[#1B4332] dark:text-[#74C69D] hover:bg-[#E8F2EC] dark:hover:bg-[#1E2521] cursor-pointer transition-colors"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" /> Customer &amp; ID Proof
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {b.status === 'requested' && (
                            <>
                              <button
                                onClick={() => updateBookingStatus(b.id, 'approved', 'Seller approved dates')}
                                className="px-3.5 py-2 bg-[#1B4332] text-white text-xs font-medium cursor-pointer"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() =>
                                  setConfirmState({
                                    title: 'Decline booking request?',
                                    description: `Are you sure you want to decline ${b.buyerName}’s request for "${b.dressTitle}" (${b.id})?`,
                                    confirmLabel: 'Yes, Decline',
                                    cancelLabel: 'Go Back',
                                    onConfirm: () => updateBookingStatus(b.id, 'rejected', 'Dates unavailable'),
                                  })
                                }
                                className="px-3.5 py-2 border border-rose-300 text-rose-700 text-xs font-medium cursor-pointer"
                              >
                                Decline
                              </button>
                            </>
                          )}
                          {b.status === 'confirmed' && (
                            <button
                              onClick={() =>
                                updateBookingStatus(
                                  b.id,
                                  b.fulfillmentMethod === 'pickup' ? 'ready_for_pickup' : 'dispatched'
                                )
                              }
                              className="px-3.5 py-2 bg-[#1B4332] text-white text-xs font-medium cursor-pointer"
                            >
                              Mark {b.fulfillmentMethod === 'pickup' ? 'Ready' : 'Dispatched'}
                            </button>
                          )}
                          {['dispatched', 'ready_for_pickup'].includes(b.status) && (
                            <button
                              onClick={() =>
                                updateBookingStatus(
                                  b.id,
                                  b.fulfillmentMethod === 'pickup' ? 'picked_up' : 'delivered'
                                )
                              }
                              className="px-3.5 py-2 bg-[#1B4332] text-white text-xs font-medium cursor-pointer"
                            >
                              Handed Over
                            </button>
                          )}
                          {['delivered', 'picked_up'].includes(b.status) && (
                            <button
                              onClick={() => updateBookingStatus(b.id, 'returned', 'Received & passed inspection')}
                              className="px-3.5 py-2 bg-[#1B4332] text-white text-xs font-medium cursor-pointer"
                            >
                              Confirm Return
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}

          {/* EARNINGS */}
          {tab === 'messages' && <InboxView role="seller" sellerId={seller.id} />}

          {tab === 'earnings' && (
            <div className="space-y-7">
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="p-4 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]">
                  <p className="text-[10px] uppercase tracking-[0.12em] text-[#6B655D]">Gross</p>
                  <p className="font-mono tabular-nums text-xl font-semibold mt-1">{formatINR(grossEarnings)}</p>
                </div>
                <div className="p-4 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]">
                  <p className="text-[10px] uppercase tracking-[0.12em] text-[#6B655D]">10% Fee</p>
                  <p className="font-mono tabular-nums text-xl font-semibold text-amber-700 dark:text-amber-400 mt-1">
                    −{formatINR(platformFees)}
                  </p>
                </div>
                <div className="p-4 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]">
                  <p className="text-[10px] uppercase tracking-[0.12em] text-[#6B655D]">Net (90%)</p>
                  <p className="font-mono tabular-nums text-xl font-semibold text-[#1B4332] dark:text-[#74C69D] mt-1">
                    {formatINR(netEarnings)}
                  </p>
                </div>
                <div className="p-4 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]">
                  <p className="text-[10px] uppercase tracking-[0.12em] text-[#6B655D]">Pending</p>
                  <p className="font-mono tabular-nums text-xl font-semibold mt-1">{formatINR(pendingClearance)}</p>
                </div>
                <div className="p-4 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]">
                  <p className="text-[10px] uppercase tracking-[0.12em] text-[#6B655D]">Repeat Rate</p>
                  <p className="font-mono tabular-nums text-xl font-semibold mt-1">{repeatRate}%</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 p-5 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]">
                  <h3 className="font-serif text-lg font-semibold mb-4">Monthly Revenue (₹)</h3>
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v / 1000}k`} />
                        <Tooltip
                          formatter={(value) => formatINR(Number(value ?? 0))}
                          contentStyle={{
                            backgroundColor: theme === 'dark' ? '#161B18' : '#FFFFFF',
                            borderColor: theme === 'dark' ? '#28312C' : '#E5E1D8',
                            borderRadius: '4px',
                            color: theme === 'dark' ? '#F4F3EF' : '#1C1B19',
                          }}
                        />
                        <Area type="monotone" dataKey="revenue" stroke={theme === 'dark' ? '#52B788' : '#1B4332'} fill="#52B788" fillOpacity={0.22} strokeWidth={2.2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="lg:col-span-5 p-5 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]">
                  <h3 className="font-serif text-lg font-semibold mb-4">By Category (₹)</h3>
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={categoryData}>
                        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                        <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v / 1000}k`} />
                        <Tooltip
                          formatter={(value) => formatINR(Number(value ?? 0))}
                          contentStyle={{
                            backgroundColor: theme === 'dark' ? '#161B18' : '#FFFFFF',
                            borderColor: theme === 'dark' ? '#28312C' : '#E5E1D8',
                            borderRadius: '4px',
                            color: theme === 'dark' ? '#F4F3EF' : '#1C1B19',
                          }}
                        />
                        <Bar dataKey="earnings" fill={theme === 'dark' ? '#40916C' : '#2D6A4F'} radius={[3, 3, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] overflow-x-auto">
                <table className="w-full text-sm text-left min-w-[580px]">
                  <thead className="bg-[#FAF9F6] dark:bg-[#161C19] text-[10px] font-semibold tracking-[0.14em] uppercase text-[#6B655D]">
                    <tr>
                      <th className="px-5 py-3.5">Booking</th>
                      <th className="px-5 py-3.5">Outfit</th>
                      <th className="px-5 py-3.5 text-right">Gross</th>
                      <th className="px-5 py-3.5 text-right">10% Fee</th>
                      <th className="px-5 py-3.5 text-right">Your Net</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#242D28] tabular-nums">
                    {myBookings.map((b) => (
                      <tr key={b.id}>
                        <td className="px-5 py-3.5 font-mono text-xs">{b.id}</td>
                        <td className="px-5 py-3.5 max-w-[240px] truncate">{b.dressTitle}</td>
                        <td className="px-5 py-3.5 text-right font-mono">{formatINR(b.rentalAmount)}</td>
                        <td className="px-5 py-3.5 text-right font-mono text-amber-700 dark:text-amber-400">−{formatINR(b.platformFee)}</td>
                        <td className="px-5 py-3.5 text-right font-mono font-semibold text-[#1B4332] dark:text-[#74C69D]">
                          {formatINR(b.rentalAmount - b.platformFee)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PAYOUTS */}
          {tab === 'payouts' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const amt = Number(payoutAmount);
                  if (amt > withdrawableBalance) {
                    pushToast('Amount exceeds your withdrawable balance.', 'error');
                    return;
                  }
                  const res = requestPayout(
                    seller.id,
                    amt,
                    payoutMethod,
                    payoutDest || seller.upiId || seller.bankLabel || ''
                  );
                  if (!res.ok) pushToast(res.error || 'Could not submit request.', 'error');
                  else setPayoutAmount('');
                }}
                className="lg:col-span-5 p-6 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] space-y-4 h-fit"
              >
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#6B655D]">Available (Demo)</p>
                  <p className="font-mono tabular-nums text-3xl font-semibold text-[#1B4332] dark:text-[#74C69D] mt-1">
                    {formatINR(withdrawableBalance)}
                  </p>
                </div>
                <input
                  type="number"
                  min={500}
                  max={withdrawableBalance}
                  required
                  value={payoutAmount}
                  onChange={(e) => setPayoutAmount(e.target.value)}
                  placeholder="Amount (₹)"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] font-mono"
                />
                <select
                  value={payoutMethod}
                  onChange={(e) => setPayoutMethod(e.target.value as 'UPI' | 'Bank Transfer')}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                >
                  <option value="UPI">UPI Instant (Demo)</option>
                  <option value="Bank Transfer">Bank Transfer (Demo)</option>
                </select>
                <input
                  value={payoutDest}
                  onChange={(e) => setPayoutDest(e.target.value)}
                  placeholder={seller.upiId || seller.bankLabel || 'name@okaxis'}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                />
                <button
                  type="submit"
                  className="w-full py-3 bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold tracking-[0.12em] uppercase cursor-pointer"
                >
                  Request Payout (Demo)
                </button>
              </form>

              <div className="lg:col-span-7 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] divide-y divide-[#E5E1D8] dark:divide-[#242D28]">
                <div className="px-6 py-4 text-[10px] font-semibold tracking-[0.16em] uppercase text-[#6B655D]">
                  Payout History
                </div>
                {myPayouts.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[#6B655D]">No payout requests yet.</div>
                ) : (
                  myPayouts.map((p) => (
                    <div key={p.id} className="px-6 py-4 flex items-center justify-between gap-4 text-sm">
                      <div>
                        <p className="font-medium">{p.method} · {p.destination}</p>
                        <p className="text-xs text-[#6B655D]">{p.id} · {p.requestedAt}</p>
                      </div>
                      <div className="text-right tabular-nums">
                        <p className="font-mono font-semibold">{formatINR(p.amount)}</p>
                        <p
                          className={`text-xs font-medium capitalize ${
                            p.status === 'processed'
                              ? 'text-[#1B4332] dark:text-[#74C69D]'
                              : p.status === 'failed'
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {p.status}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* Add / Edit Listing Modal with 4 Dress Views, Budget & Size Picker */}
      <Modal
        open={listingModalOpen}
        onClose={() => setListingModalOpen(false)}
        title={editingListingId ? 'Edit Outfit Listing' : 'Add New Outfit'}
        size="lg"
      >
        <form onSubmit={submitListing} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium mb-1">Outfit title</label>
              <input required placeholder="e.g. Emerald Mirrorwork Lehenga" value={listingForm.title} onChange={(e) => setListingForm({ ...listingForm, title: e.target.value })} className="w-full px-3 py-2 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
            </div>
            <div>
              <label className="block text-[11px] font-medium mb-1">Category</label>
              <select
                value={listingForm.category}
                onChange={(e) => {
                  const next = e.target.value;
                  setListingForm({ ...listingForm, category: next as DressCategory });
                  if (next !== CUSTOM_CATEGORY_VALUE) setCustomCategory('');
                }}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
              >
                <optgroup label="Women's Collection">
                  {WOMEN_OUTFIT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </optgroup>
                <optgroup label="Men's Collection">
                  {MEN_OUTFIT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </optgroup>
                <optgroup label="Custom">
                  <option value={CUSTOM_CATEGORY_VALUE}>+ Add new category...</option>
                </optgroup>
              </select>
            </div>
          </div>

          {listingForm.category === CUSTOM_CATEGORY_VALUE && (
            <div className="flex items-center gap-2">
              <input
                type="text"
                required
                autoFocus
                placeholder="Enter new category (e.g. Pathani Suit, Tuxedo, Dhoti Set)"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                className="flex-1 px-3 py-2 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#1B4332] dark:border-[#52B788]"
              />
              <button
                type="button"
                onClick={() => {
                  setListingForm({ ...listingForm, category: 'Men Collection' });
                  setCustomCategory('');
                }}
                className="px-3 py-2 text-xs font-medium text-[#6B655D] hover:text-[#1C1B19] dark:hover:text-[#F4F3EF] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#6B655D] mb-1">3-Day Budget (₹)</label>
              <input type="number" required value={listingForm.weekendPrice} onChange={(e) => setListingForm({ ...listingForm, weekendPrice: Number(e.target.value) })} className="w-full px-3 py-2 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] font-mono" />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#6B655D] mb-1">Per Day (₹)</label>
              <input type="number" required value={listingForm.rentalPricePerDay} onChange={(e) => setListingForm({ ...listingForm, rentalPricePerDay: Number(e.target.value) })} className="w-full px-3 py-2 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] font-mono" />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#6B655D] mb-1">Deposit (₹)</label>
              <input type="number" required value={listingForm.securityDeposit} onChange={(e) => setListingForm({ ...listingForm, securityDeposit: Number(e.target.value) })} className="w-full px-3 py-2 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] font-mono" />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#6B655D] mb-1">Retail Value (₹)</label>
              <input type="number" required value={listingForm.retailValue} onChange={(e) => setListingForm({ ...listingForm, retailValue: Number(e.target.value) })} className="w-full px-3 py-2 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] font-mono" />
            </div>
          </div>

          {/* 4 Labeled Multiple Dress Views */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-semibold">Multiple Views of the Dress</label>
              <button
                type="button"
                onClick={() =>
                  setListingForm((prev) => ({
                    ...prev,
                    viewImages: [IMAGES.heroLehenga, IMAGES.ivorySaree, IMAGES.sageAnarkali, IMAGES.burgundyGown],
                  }))
                }
                className="text-[11px] font-medium text-[#1B4332] dark:text-[#74C69D] hover:underline cursor-pointer"
              >
                Use sample views
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {VIEW_SLOTS.map((slotLabel, idx) => (
                <label
                  key={slotLabel}
                  className="relative aspect-[3/4] border border-dashed border-[#C9C2B5] dark:border-[#333D38] bg-[#FAF9F6] dark:bg-[#0E110F] overflow-hidden flex flex-col items-center justify-center text-center cursor-pointer hover:border-[#1B4332]"
                >
                  {listingForm.viewImages[idx] ? (
                    <SafeImage
                      src={listingForm.viewImages[idx]}
                      alt={slotLabel}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <>
                      <ImagePlus className="w-4 h-4 text-[#6B655D] mb-1" />
                      <span className="text-[10px] font-medium px-1 text-[#6B655D]">{slotLabel}</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      readImageFile(e.target.files?.[0], (url) =>
                        setListingForm((prev) => ({
                          ...prev,
                          viewImages: prev.viewImages.map((v, i) => (i === idx ? url : v)),
                        }))
                      )
                    }
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Interactive Sizes */}
          <div>
            <label className="block text-[11px] font-semibold mb-1.5">Available Sizes</label>
            <div className="flex flex-wrap gap-1.5">
              {ALL_SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => toggleListingSize(sz)}
                  className={`px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                    listingForm.sizes.includes(sz)
                      ? 'bg-[#1B4332] dark:bg-[#40916C] text-white border-[#1B4332] dark:border-[#40916C]'
                      : 'border-[#D8D2C5] dark:border-[#333D38] text-[#6B655D] dark:text-[#A8A29A]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input placeholder="Occasion" value={listingForm.occasion} onChange={(e) => setListingForm({ ...listingForm, occasion: e.target.value })} className="px-3 py-2 text-xs bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
            <input placeholder="Brand / Designer" value={listingForm.brand} onChange={(e) => setListingForm({ ...listingForm, brand: e.target.value })} className="px-3 py-2 text-xs bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
            <input placeholder="Color" value={listingForm.color} onChange={(e) => setListingForm({ ...listingForm, color: e.target.value })} className="px-3 py-2 text-xs bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
          </div>

          <textarea rows={3} value={listingForm.description} onChange={(e) => setListingForm({ ...listingForm, description: e.target.value })} placeholder="Fabric, embroidery, fit & blouse margin notes..." className="w-full px-3 py-2 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
          <button type="submit" className="w-full py-3 bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold tracking-[0.12em] uppercase cursor-pointer">
            {editingListingId ? 'Save Changes' : 'Publish to Profile & Marketplace'}
          </button>
        </form>
      </Modal>

      {/* Edit Profile & Story Highlights Modal */}
      <Modal
        open={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
        title="Edit Profile & Story Highlights"
        size="lg"
      >
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!seller) return;
              updateSellerProfile(seller.id, {
                ...editProfileForm,
                whatsapp: editProfileForm.whatsapp.replace(/\D/g, '') || seller.whatsapp,
                deliveryFee: Number(editProfileForm.deliveryFee),
              });
              setEditProfileOpen(false);
            }}
            className="space-y-4"
          >
            {/* Account Placement Selector: Individual Seller vs Rental Shop */}
            <div className="grid grid-cols-2 gap-2.5">
              {([
                ['individual', 'Individual Seller', 'Shown in Sellers & Home'],
                ['shop', 'Rental Shop', 'Shown in Lookbooks & Home'],
              ] as const).map(([val, label, sub]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setEditProfileForm((p) => ({ ...p, type: val }))}
                  className={`p-3 text-left border cursor-pointer transition-colors ${
                    editProfileForm.type === val
                      ? 'bg-[#1B4332] text-white border-[#1B4332] dark:bg-[#40916C] dark:border-[#40916C]'
                      : 'border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF]'
                  }`}
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.08em]">{label}</p>
                  <p className={`text-[11px] mt-0.5 ${editProfileForm.type === val ? 'text-white/85' : 'text-[#6B655D] dark:text-[#8E9691]'}`}>
                    {sub}
                  </p>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]">
              <div className="flex items-center gap-3">
                <SafeImage src={editProfileForm.avatar} alt="Avatar" className="w-12 h-12 rounded-full object-cover object-top" />
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D8D2C5] dark:border-[#333D38] text-xs font-medium cursor-pointer">
                  <Camera className="w-3.5 h-3.5" /> Change Photo
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => readImageFile(e.target.files?.[0], (url) => setEditProfileForm((p) => ({ ...p, avatar: url })))} />
                </label>
              </div>
              <div className="flex items-center gap-3">
                <SafeImage src={editProfileForm.coverImage} alt="Cover" className="w-20 h-12 object-cover" />
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D8D2C5] dark:border-[#333D38] text-xs font-medium cursor-pointer">
                  <ImagePlus className="w-3.5 h-3.5" /> Change Cover
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => readImageFile(e.target.files?.[0], (url) => setEditProfileForm((p) => ({ ...p, coverImage: url })))} />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input required placeholder="Display name" value={editProfileForm.displayName} onChange={(e) => setEditProfileForm({ ...editProfileForm, displayName: e.target.value })} className="px-3 py-2 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
              <input required placeholder="@handle" value={editProfileForm.handle} onChange={(e) => setEditProfileForm({ ...editProfileForm, handle: e.target.value })} className="px-3 py-2 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
            </div>
            <textarea rows={2} placeholder="Profile bio" value={editProfileForm.bio} onChange={(e) => setEditProfileForm({ ...editProfileForm, bio: e.target.value })} className="w-full px-3 py-2 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input placeholder="Call phone (+91...)" value={editProfileForm.phone} onChange={(e) => setEditProfileForm({ ...editProfileForm, phone: e.target.value })} className="px-3 py-2 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
              <input placeholder="WhatsApp number" value={editProfileForm.whatsapp} onChange={(e) => setEditProfileForm({ ...editProfileForm, whatsapp: e.target.value })} className="px-3 py-2 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select value={editProfileForm.city} onChange={(e) => setEditProfileForm({ ...editProfileForm, city: e.target.value })} className="px-3 py-2 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]">
                {INDIAN_CITIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
              </select>
              <input placeholder="Locality" value={editProfileForm.locality} onChange={(e) => setEditProfileForm({ ...editProfileForm, locality: e.target.value })} className="px-3 py-2 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
              <input type="number" min={0} placeholder="Delivery ₹" value={editProfileForm.deliveryFee} onChange={(e) => setEditProfileForm({ ...editProfileForm, deliveryFee: Number(e.target.value) })} className="px-3 py-2 text-sm font-mono bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
            </div>
            <input placeholder="Pickup hours" value={editProfileForm.pickupHours} onChange={(e) => setEditProfileForm({ ...editProfileForm, pickupHours: e.target.value })} className="w-full px-3 py-2 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
            <button type="submit" className="w-full py-3 bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold tracking-[0.12em] uppercase cursor-pointer">
              Save Profile Changes
            </button>
          </form>

          {/* Story Highlights Builder */}
          {seller && (
            <div className="pt-5 border-t border-[#E5E1D8] dark:border-[#28312C] space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-serif text-lg font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                  Story Highlights ({seller.highlights.length})
                </h4>
                <span className="text-[11px] text-[#6B655D] dark:text-[#8E9691]">
                  Shown as story rings on your profile
                </span>
              </div>

              {seller.highlights.length > 0 && (
                <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
                  {seller.highlights.map((hl) => (
                    <div key={hl.id} className="flex flex-col items-center gap-1 shrink-0 w-16 text-center">
                      <SafeImage
                        src={hl.coverImage}
                        alt={hl.title}
                        className="w-12 h-12 rounded-full object-cover object-top border-2 border-[#1B4332] dark:border-[#52B788]"
                      />
                      <span className="text-[10px] truncate w-full">{hl.title}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="p-3.5 bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] space-y-2.5">
                <div className="flex flex-wrap items-center gap-3">
                  <SafeImage
                    src={hlForm.coverImage}
                    alt="Highlight preview"
                    className="w-11 h-11 rounded-full object-cover object-top border border-[#D8D2C5]"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D8D2C5] dark:border-[#333D38] text-xs font-medium cursor-pointer">
                    <ImagePlus className="w-3.5 h-3.5" /> Highlight Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        readImageFile(e.target.files?.[0], (url) =>
                          setHlForm((h) => ({ ...h, coverImage: url }))
                        )
                      }
                    />
                  </label>
                  <input
                    value={hlForm.title}
                    onChange={(e) => setHlForm((h) => ({ ...h, title: e.target.value }))}
                    placeholder="Title (e.g. Sangeet, Bridal)"
                    className="flex-1 min-w-[160px] px-3 py-1.5 text-xs bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]"
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    value={hlForm.caption}
                    onChange={(e) => setHlForm((h) => ({ ...h, caption: e.target.value }))}
                    placeholder="Short caption for this highlight..."
                    className="flex-1 px-3 py-1.5 text-xs bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!hlForm.title.trim()) {
                        pushToast('Enter a title for your highlight first.', 'error');
                        return;
                      }
                      addSellerHighlight(seller.id, {
                        title: hlForm.title.trim(),
                        coverImage: hlForm.coverImage || seller.coverImage || IMAGES.ivorySaree,
                        caption: hlForm.caption.trim() || `${hlForm.title.trim()} collection by ${seller.displayName}.`,
                      });
                      setHlForm({ title: '', caption: '', coverImage: seller.coverImage || IMAGES.ivorySaree });
                    }}
                    className="px-4 py-1.5 bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold cursor-pointer shrink-0"
                  >
                    + Add Highlight
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Quick Verification Modal */}
      <Modal open={verifyOpen} onClose={() => setVerifyOpen(false)} title="Submit Verification Docs">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!seller) return;
            submitVerificationDocs(seller.id, docType, docName || `${seller.slug}_id_proof.pdf`);
            setVerifyOpen(false);
          }}
          className="space-y-4"
        >
          <select value={docType} onChange={(e) => setDocType(e.target.value)} className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]">
            <option>PAN + Address Proof</option>
            <option>GST Registration Certificate</option>
            <option>Masked Aadhaar + Selfie</option>
          </select>
          <input value={docName} onChange={(e) => setDocName(e.target.value)} placeholder="Document filename (demo preview)" className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
          <button type="submit" className="w-full py-2.5 bg-[#1B4332] text-white text-xs font-semibold tracking-[0.12em] uppercase cursor-pointer">
            Submit for Admin Review
          </button>
        </form>
      </Modal>

      {/* Customer Identity & Proof Modal */}
      <Modal
        open={Boolean(customerInfoBooking)}
        onClose={() => setCustomerInfoBooking(null)}
        title="Verified Customer Details"
        size="lg"
      >
        {customerInfoBooking && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 pb-3 border-b border-[#E5E1D8] dark:border-[#28312C]">
              <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#1B4332] dark:border-[#52B788] bg-[#F2F0EB] dark:bg-[#1E2521] shrink-0">
                {customerInfoBooking.buyerSelfieImage ? (
                  <SafeImage
                    src={customerInfoBooking.buyerSelfieImage}
                    alt={customerInfoBooking.buyerName}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-serif text-xl font-semibold text-[#1B4332] dark:text-[#74C69D]">
                    {customerInfoBooking.buyerName.slice(0, 1).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="font-serif text-xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                  {customerInfoBooking.buyerName}
                </p>
                <p className="text-xs text-[#6B655D] dark:text-[#8E9691]">
                  Booking {customerInfoBooking.id} · {customerInfoBooking.dressTitle}
                </p>
                <span className="inline-flex items-center gap-1 mt-1 text-[11px] font-semibold text-[#1B4332] dark:text-[#74C69D]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {customerInfoBooking.buyerIdType ? `${customerInfoBooking.buyerIdType} Submitted` : 'Contact Details Provided'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]">
                <p className="text-[10px] uppercase tracking-[0.1em] text-[#6B655D] dark:text-[#8E9691]">Phone Number</p>
                <p className="font-mono font-medium mt-0.5">{customerInfoBooking.buyerPhone}</p>
              </div>
              <div className="p-3 bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]">
                <p className="text-[10px] uppercase tracking-[0.1em] text-[#6B655D] dark:text-[#8E9691]">Email Address</p>
                <p className="font-medium mt-0.5 break-all">{customerInfoBooking.buyerEmail || 'Not provided'}</p>
              </div>
              <div className="sm:col-span-2 p-3 bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]">
                <p className="text-[10px] uppercase tracking-[0.1em] text-[#6B655D] dark:text-[#8E9691]">Residential Location / Address</p>
                <p className="font-medium mt-0.5">
                  {customerInfoBooking.buyerLocation || customerInfoBooking.deliveryAddress || 'Not provided'}
                </p>
              </div>
              <div className="sm:col-span-2 p-3 bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]">
                <p className="text-[10px] uppercase tracking-[0.1em] text-[#6B655D] dark:text-[#8E9691]">ID Proof Document</p>
                <p className="font-medium mt-0.5">
                  {customerInfoBooking.buyerIdType || 'ID Proof'}
                  {customerInfoBooking.buyerIdNumber ? ` · ${customerInfoBooking.buyerIdNumber}` : ''}
                </p>
                {customerInfoBooking.buyerIdProofName && (
                  <p className="text-[11px] text-[#6B655D] dark:text-[#8E9691] mt-0.5">
                    File: {customerInfoBooking.buyerIdProofName}
                  </p>
                )}
              </div>
            </div>

            {customerInfoBooking.buyerIdProofImage ? (
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6B655D] dark:text-[#8E9691]">
                  Uploaded ID Proof Preview
                </p>
                <div className="rounded-lg overflow-hidden border border-[#E5E1D8] dark:border-[#28312C] bg-[#F2F0EB] dark:bg-[#121714] max-h-60 flex items-center justify-center">
                  <img
                    src={customerInfoBooking.buyerIdProofImage}
                    alt="Customer ID proof"
                    className="w-full max-h-60 object-contain"
                  />
                </div>
              </div>
            ) : customerInfoBooking.buyerIdProofName ? (
              <div className="p-3 rounded-lg border border-dashed border-[#C9C2B3] dark:border-[#333D38] text-xs text-[#5C574F] dark:text-[#A8A29A] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#1B4332] dark:text-[#74C69D] shrink-0" />
                Verified document on file: <strong>{customerInfoBooking.buyerIdProofName}</strong> (check original ID during pickup/delivery handover).
              </div>
            ) : null}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E1D8] dark:border-[#28312C]">
              <ContactSellerActions
                phone={customerInfoBooking.buyerPhone}
                whatsapp={customerInfoBooking.buyerPhone}
                sellerName={customerInfoBooking.buyerName}
                dressTitle={customerInfoBooking.dressTitle}
                compact
                labelPrefix="Buyer"
              />
              <button
                type="button"
                onClick={() => setCustomerInfoBooking(null)}
                className="px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] bg-[#1B4332] text-white cursor-pointer"
              >
                Close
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
