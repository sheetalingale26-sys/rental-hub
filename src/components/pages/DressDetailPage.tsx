import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Camera,
  FileCheck2,
  Heart,
  MapPin,
  Ruler,
  ShieldCheck,
  Star,
  Store,
  Truck,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Booking, FulfillmentMethod } from '../../types/rental';
import { addDaysIso, daysBetween, formatINR, todayIso } from '../../utils/format';
import { BackButton, ContactSellerActions, EmptyState, SafeImage } from '../ui/Primitives';
import { CheckoutModal, PaymentMethodId } from './CheckoutModal';
import { SizingGuideModal } from './SizingGuideModal';

export const DressDetailPage: React.FC<{ dressId: string }> = ({ dressId }) => {
  const {
    dresses,
    sellers,
    user,
    navigate,
    toggleFavorite,
    createBooking,
    addDressReview,
    pushToast,
  } = useApp();

  const dress = dresses.find((d) => d.id === dressId);
  const seller = dress ? sellers.find((s) => s.id === dress.sellerId) : undefined;

  const [activeImage, setActiveImage] = useState(0);
  const [dateMode, setDateMode] = useState<'package' | 'custom'>('package');
  const [selectedPackageId, setSelectedPackageId] = useState(dress?.packages[0]?.id || '');
  const [startDate, setStartDate] = useState(() => addDaysIso(todayIso(), 5));
  const [endDate, setEndDate] = useState(() => addDaysIso(todayIso(), 7));
  const [selectedSize, setSelectedSize] = useState(dress?.variants?.[0]?.size || dress?.sizes[0] || '');
  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>(
    seller?.supportsDelivery ? 'delivery' : 'pickup'
  );
  const [deliveryAddress, setDeliveryAddress] = useState(
    user?.addresses[0]
      ? `${user.addresses[0].line1}, ${user.addresses[0].locality}, ${user.addresses[0].city} ${user.addresses[0].pincode}`
      : ''
  );
  const [pickupSlot, setPickupSlot] = useState('11:30 AM – 1:00 PM');
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [sizingOpen, setSizingOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Verified customer details & proof of existence required before booking
  const defaultLocation = user?.addresses[0]
    ? `${user.addresses[0].line1}, ${user.addresses[0].locality}, ${user.addresses[0].city} ${user.addresses[0].pincode}`
    : [user?.locality, user?.city].filter(Boolean).join(', ');
  const [buyerName, setBuyerName] = useState(user?.name || '');
  const [buyerPhone, setBuyerPhone] = useState(user?.phone || '');
  const [buyerEmail, setBuyerEmail] = useState(user?.email || '');
  const [buyerLocation, setBuyerLocation] = useState(defaultLocation || '');
  const [buyerIdType, setBuyerIdType] = useState<NonNullable<Booking['buyerIdType']>>('Aadhaar Card');
  const [buyerIdNumber, setBuyerIdNumber] = useState('');
  const [buyerIdProofName, setBuyerIdProofName] = useState('');
  const [buyerIdProofImage, setBuyerIdProofImage] = useState('');
  const [buyerSelfieImage, setBuyerSelfieImage] = useState('');
  const [buyerConsent, setBuyerConsent] = useState(false);

  const readFileDataUrl = (file: File | undefined, onLoaded: (url: string, name: string) => void) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      pushToast('Please upload an image file (JPG, PNG, etc.).', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result, file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const selectedPackage = useMemo(
    () => dress?.packages.find((p) => p.id === selectedPackageId) || dress?.packages[0],
    [dress, selectedPackageId]
  );

  if (!dress || !seller) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          title="Outfit not found"
          description="This listing may have been archived or removed."
          actionLabel="Back to Marketplace"
          onAction={() => navigate({ page: 'marketplace' })}
        />
      </div>
    );
  }

  const isShop = seller.type === 'shop';
  const isFav = user?.favorites.includes(dress.id);
  const activeVariant = dress.variants?.find((v) => v.size === selectedSize);
  const outOfStock = Boolean(isShop && activeVariant && activeVariant.stock <= 0);
  const sellerUnverified = seller.verificationStatus !== 'approved';

  const days =
    dateMode === 'package' && selectedPackage
      ? selectedPackage.days
      : daysBetween(startDate, endDate);
  const computedEnd =
    dateMode === 'package' && selectedPackage
      ? addDaysIso(startDate, selectedPackage.days - 1)
      : endDate;
  const rentalAmount =
    dateMode === 'package' && selectedPackage
      ? selectedPackage.price
      : days * dress.rentalPricePerDay;
  const deliveryFee = fulfillment === 'delivery' ? seller.deliveryFee : 0;
  const discount = promoApplied ? 200 : 0;
  const totalPayable = Math.max(
    0,
    rentalAmount + dress.securityDeposit + deliveryFee - discount
  );

  const hasBlockedConflict = dress.blockedDates.some(
    (b) => b >= startDate && b <= computedEnd
  );

  const handleApplyPromo = () => {
    if (promoCode.trim().toUpperCase() === 'FIRST200') {
      setPromoApplied(true);
      pushToast('Promo FIRST200 applied — ₹200 off!', 'success');
    } else {
      pushToast('Try promo code FIRST200 for ₹200 off.', 'info');
    }
  };

  const handlePrimaryAction = () => {
    if (!user) {
      pushToast('Sign in to request or book this outfit.', 'info');
      navigate({ page: 'login' });
      return;
    }
    if (fulfillment === 'delivery' && !deliveryAddress.trim()) {
      pushToast('Please enter a delivery address.', 'error');
      return;
    }
    if (hasBlockedConflict) {
      pushToast('Selected dates overlap with a blocked date. Choose different dates.', 'error');
      return;
    }
    if (outOfStock) {
      pushToast('This size variant is out of stock. Pick another size.', 'error');
      return;
    }
    if (!buyerName.trim() || buyerName.trim().length < 2) {
      pushToast('Please enter your full name for seller verification.', 'error');
      return;
    }
    if (!buyerPhone.trim() || buyerPhone.replace(/\D/g, '').length < 8) {
      pushToast('Please enter a valid phone number.', 'error');
      return;
    }
    if (!buyerEmail.trim() || !buyerEmail.includes('@')) {
      pushToast('Please enter a valid email address.', 'error');
      return;
    }
    if (!buyerLocation.trim()) {
      pushToast('Please enter your current location / full address.', 'error');
      return;
    }
    if (!buyerIdNumber.trim() || buyerIdNumber.trim().length < 4) {
      pushToast('Please enter your ID proof number (masked Aadhaar / PAN / Licence).', 'error');
      return;
    }
    if (!buyerIdProofImage) {
      pushToast('Please upload a photo of your ID proof so the seller can verify you.', 'error');
      return;
    }
    if (!buyerConsent) {
      pushToast('Please confirm your details & ID belong to you before booking.', 'error');
      return;
    }
    if (isShop) {
      setCheckoutOpen(true);
    } else {
      const booking = createBooking({
        dress,
        seller,
        startDate,
        endDate: computedEnd,
        days,
        packageLabel: dateMode === 'package' ? selectedPackage?.label : 'Custom dates',
        fulfillmentMethod: fulfillment,
        deliveryAddress: fulfillment === 'delivery' ? deliveryAddress : undefined,
        pickupSlot: fulfillment === 'pickup' ? pickupSlot : undefined,
        rentalAmount,
        securityDeposit: dress.securityDeposit,
        deliveryFee,
        discount,
        buyerName,
        buyerPhone,
        buyerEmail,
        buyerLocation,
        buyerIdType,
        buyerIdNumber,
        buyerIdProofName,
        buyerIdProofImage,
        buyerSelfieImage: buyerSelfieImage || undefined,
        buyerVerifiedConsent: true,
      });
      pushToast(`Booking request ${booking.id} sent to ${seller.displayName}!`, 'success');
      navigate({ page: 'account', tab: 'bookings' });
    }
  };

  const executeShopCheckout = (outcome: 'paid' | 'pending' | 'failed', method: PaymentMethodId) => {
    return createBooking({
      dress,
      seller,
      startDate,
      endDate: computedEnd,
      days,
      packageLabel: dateMode === 'package' ? selectedPackage?.label : 'Custom dates',
      variantLabel: activeVariant ? `Size ${activeVariant.size} · ${activeVariant.color}` : `Size ${selectedSize}`,
      fulfillmentMethod: fulfillment,
      deliveryAddress: fulfillment === 'delivery' ? deliveryAddress : undefined,
      pickupSlot: fulfillment === 'pickup' ? pickupSlot : undefined,
      rentalAmount,
      securityDeposit: dress.securityDeposit,
      deliveryFee,
      discount,
      paymentOutcome: outcome,
      paymentMethod: method,
      buyerName,
      buyerPhone,
      buyerEmail,
      buyerLocation,
      buyerIdType,
      buyerIdNumber,
      buyerIdProofName,
      buyerIdProofImage,
      buyerSelfieImage: buyerSelfieImage || undefined,
      buyerVerifiedConsent: true,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <BackButton label="Back" className="mb-6" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Sticky Editorial Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-3">
          <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#F2F0EB] dark:bg-[#161B18]">
            <SafeImage
              src={dress.images[activeImage] || dress.images[0]}
              alt={dress.title}
              className="w-full h-full object-cover object-top"
              fallbackTitle={dress.title}
            />
            <button
              onClick={() => toggleFavorite(dress.id)}
              aria-label="Save outfit"
              className="absolute top-4 right-4 p-2.5 rounded-full bg-white/90 dark:bg-[#0E110F]/85 shadow-sm cursor-pointer"
            >
              <Heart
                className={`w-5 h-5 ${isFav ? 'fill-[#1B4332] text-[#1B4332] dark:fill-[#52B788] dark:text-[#52B788]' : 'text-[#1C1B19] dark:text-[#F4F3EF]'}`}
              />
            </button>
          </div>
          {dress.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {dress.images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  onClick={() => setActiveImage(i)}
                  className={`w-20 h-24 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                    activeImage === i
                      ? 'border-[#1B4332] dark:border-[#52B788]'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <SafeImage src={img} alt={`${dress.title} view ${i + 1}`} className="w-full h-full object-cover object-top" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Contiguous Booking Module */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#1B4332] dark:text-[#52B788] mb-1.5">
              {dress.category} · {dress.occasion} · {dress.condition}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF] leading-tight">
              {dress.title}
            </h1>
            <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs text-[#5C574F] dark:text-[#A8A29A] tabular-nums">
              <span className="inline-flex items-center gap-1 text-[#1C1B19] dark:text-[#F4F3EF] font-medium">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                {dress.rating} ({dress.reviewCount} reviews)
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {dress.locality}, {dress.city}
              </span>
              <span>·</span>
              <span>Retail value {formatINR(dress.retailValue)}</span>
            </div>
          </div>

          <p className="text-sm text-[#5C574F] dark:text-[#A8A29A] leading-relaxed">
            {dress.description}
          </p>

          {/* Seller Card with Direct Call & WhatsApp */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] space-y-3">
            <div className="flex items-center justify-between gap-3">
              <button
                onClick={() =>
                  navigate(
                    seller.type === 'individual'
                      ? { page: 'seller', slug: seller.slug }
                      : { page: 'shop', slug: seller.slug }
                  )
                }
                className="flex items-center gap-3 text-left min-w-0 cursor-pointer"
              >
                <SafeImage
                  src={seller.avatar}
                  alt={seller.displayName}
                  className="w-12 h-12 rounded-full object-cover object-top shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-medium text-sm text-[#1C1B19] dark:text-[#F4F3EF] truncate flex items-center gap-1">
                    {seller.displayName}
                    {seller.verificationStatus === 'approved' && (
                      <ShieldCheck className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#52B788] shrink-0" />
                    )}
                  </p>
                  <p className="text-xs text-[#5C574F] dark:text-[#A8A29A] truncate">
                    {seller.type === 'individual' ? 'Personal Seller' : 'Rental Shop'} · {seller.handle}
                  </p>
                </div>
              </button>
              <button
                onClick={() =>
                  navigate(
                    seller.type === 'individual'
                      ? { page: 'seller', slug: seller.slug }
                      : { page: 'shop', slug: seller.slug }
                  )
                }
                className="text-xs font-medium text-[#1B4332] dark:text-[#52B788] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                View profile
              </button>
            </div>
            <ContactSellerActions
              sellerId={seller.id}
              dressId={dress.id}
              phone={seller.phone}
              whatsapp={seller.whatsapp}
              sellerName={seller.displayName}
              dressTitle={dress.title}
            />
          </div>

          {sellerUnverified && (
            <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 text-xs text-amber-900 dark:text-amber-200">
              This seller’s verification is currently pending admin approval. You can preview pricing or message them on WhatsApp.
            </div>
          )}

          {/* Size / Variant Selection */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <p className="text-xs font-medium text-[#1C1B19] dark:text-[#F4F3EF]">
                {isShop ? 'Select size variant (live inventory)' : 'Available size'}
              </p>
              <button
                type="button"
                onClick={() => setSizingOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B4332] dark:text-[#52B788] hover:underline cursor-pointer"
              >
                <Ruler className="w-3.5 h-3.5" />
                Size &amp; Virtual Fit Guide
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {dress.sizes.map((sz) => {
                const v = dress.variants?.find((x) => x.size === sz);
                const disabled = Boolean(isShop && v && v.stock === 0);
                return (
                  <button
                    key={sz}
                    disabled={disabled}
                    onClick={() => setSelectedSize(sz)}
                    className={`px-4 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      selectedSize === sz
                        ? 'bg-[#1B4332] dark:bg-[#40916C] text-white border-[#1B4332] dark:border-[#40916C]'
                        : 'bg-white dark:bg-[#161B18] border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF]'
                    }`}
                  >
                    {sz}
                    {isShop && v ? ` (${v.stock} left)` : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dates & Rental Package */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#1C1B19] dark:text-[#F4F3EF] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#52B788]" />
                Rental duration
              </p>
              {dress.flexibleDates && (
                <div className="inline-flex rounded-lg p-0.5 bg-[#F2F0EB] dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] text-xs">
                  <button
                    onClick={() => setDateMode('package')}
                    className={`px-2.5 py-1 rounded-md cursor-pointer ${
                      dateMode === 'package' ? 'bg-white dark:bg-[#1E2521] font-medium' : 'text-[#5C574F]'
                    }`}
                  >
                    Package
                  </button>
                  <button
                    onClick={() => setDateMode('custom')}
                    className={`px-2.5 py-1 rounded-md cursor-pointer ${
                      dateMode === 'custom' ? 'bg-white dark:bg-[#1E2521] font-medium' : 'text-[#5C574F]'
                    }`}
                  >
                    Custom
                  </button>
                </div>
              )}
            </div>

            {dateMode === 'package' ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {dress.packages.map((pkg) => (
                  <button
                    key={pkg.id}
                    onClick={() => setSelectedPackageId(pkg.id)}
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      selectedPackage?.id === pkg.id
                        ? 'bg-[#E8F2EC] dark:bg-[#1E2521] border-[#1B4332] dark:border-[#52B788]'
                        : 'bg-white dark:bg-[#161B18] border-[#E5E1D8] dark:border-[#28312C]'
                    }`}
                  >
                    <p className="text-xs font-medium text-[#1C1B19] dark:text-[#F4F3EF]">
                      {pkg.label}
                    </p>
                    <p className="font-mono tabular-nums text-sm font-semibold text-[#1B4332] dark:text-[#52B788] mt-0.5">
                      {formatINR(pkg.price)}
                    </p>
                  </button>
                ))}
              </div>
            ) : null}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-[#5C574F] dark:text-[#A8A29A] mb-1">
                  Start date
                </label>
                <input
                  type="date"
                  value={startDate}
                  min={todayIso()}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#5C574F] dark:text-[#A8A29A] mb-1">
                  Return date {dateMode === 'package' ? '(auto)' : ''}
                </label>
                <input
                  type="date"
                  disabled={dateMode === 'package'}
                  value={computedEnd}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] disabled:opacity-70"
                />
              </div>
            </div>

            {hasBlockedConflict && (
              <p className="text-xs text-rose-600 dark:text-rose-400">
                Selected window overlaps seller-blocked dates ({dress.blockedDates.join(', ')}).
              </p>
            )}
          </div>

          {/* Delivery vs Shop Pickup */}
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#1C1B19] dark:text-[#F4F3EF]">
              Fulfillment option
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {seller.supportsDelivery && (
                <button
                  onClick={() => setFulfillment('delivery')}
                  className={`flex items-center gap-2 p-3 rounded-lg border text-xs font-medium cursor-pointer ${
                    fulfillment === 'delivery'
                      ? 'bg-[#E8F2EC] dark:bg-[#1E2521] border-[#1B4332] dark:border-[#52B788] text-[#1B4332] dark:text-[#52B788]'
                      : 'bg-white dark:bg-[#161B18] border-[#E5E1D8] dark:border-[#28312C]'
                  }`}
                >
                  <Truck className="w-4 h-4 shrink-0" />
                  <span>Delivery ({seller.deliveryFee === 0 ? 'Free' : formatINR(seller.deliveryFee)})</span>
                </button>
              )}
              {seller.supportsPickup && (
                <button
                  onClick={() => setFulfillment('pickup')}
                  className={`flex items-center gap-2 p-3 rounded-lg border text-xs font-medium cursor-pointer ${
                    fulfillment === 'pickup'
                      ? 'bg-[#E8F2EC] dark:bg-[#1E2521] border-[#1B4332] dark:border-[#52B788] text-[#1B4332] dark:text-[#52B788]'
                      : 'bg-white dark:bg-[#161B18] border-[#E5E1D8] dark:border-[#28312C]'
                  }`}
                >
                  <Store className="w-4 h-4 shrink-0" />
                  <span>Studio Pickup (Free)</span>
                </button>
              )}
            </div>

            {fulfillment === 'delivery' ? (
              <input
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Full delivery address with pincode"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]"
              />
            ) : (
              <div className="space-y-1.5">
                <select
                  value={pickupSlot}
                  onChange={(e) => setPickupSlot(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]"
                >
                  <option>10:30 AM – 12:00 PM</option>
                  <option>11:30 AM – 1:00 PM</option>
                  <option>3:00 PM – 5:00 PM</option>
                  <option>5:30 PM – 7:30 PM</option>
                </select>
                <p className="text-xs text-[#5C574F] dark:text-[#A8A29A]">
                  {seller.publicAddressNote || seller.pickupInstructions || `Pickup locality: ${seller.locality}, ${seller.city}`}
                </p>
              </div>
            )}
          </div>

          {/* Verified Customer Details & Proof of Identity */}
          <div className="p-5 rounded-xl bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] space-y-3.5">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#1B4332] dark:text-[#52B788] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                  Customer Details &amp; Proof of Identity
                </p>
                <p className="text-[11px] text-[#5C574F] dark:text-[#A8A29A] mt-0.5">
                  Shared directly with <strong>{seller.displayName}</strong> so they can verify the renter before handing over the outfit.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-medium text-[#5C574F] dark:text-[#A8A29A] mb-1">
                  Full Name *
                </label>
                <input
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="As on your ID"
                  className="w-full px-3 py-2 text-xs rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#5C574F] dark:text-[#A8A29A] mb-1">
                  Phone Number *
                </label>
                <input
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  placeholder="+91 98200 00000"
                  className="w-full px-3 py-2 text-xs rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-medium text-[#5C574F] dark:text-[#A8A29A] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2 text-xs rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-medium text-[#5C574F] dark:text-[#A8A29A] mb-1">
                  Your Location / Full Residential Address *
                </label>
                <input
                  value={buyerLocation}
                  onChange={(e) => setBuyerLocation(e.target.value)}
                  placeholder="House/Flat, Street, Locality, City, Pincode"
                  className="w-full px-3 py-2 text-xs rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#5C574F] dark:text-[#A8A29A] mb-1">
                  ID Proof Type *
                </label>
                <select
                  value={buyerIdType}
                  onChange={(e) =>
                    setBuyerIdType(e.target.value as NonNullable<Booking['buyerIdType']>)
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                >
                  <option value="Aadhaar Card">Aadhaar Card (Masked)</option>
                  <option value="PAN Card">PAN Card</option>
                  <option value="Passport">Passport</option>
                  <option value="Driving Licence">Driving Licence</option>
                  <option value="Voter ID">Voter ID</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#5C574F] dark:text-[#A8A29A] mb-1">
                  ID Number (or last 4 digits) *
                </label>
                <input
                  value={buyerIdNumber}
                  onChange={(e) => setBuyerIdNumber(e.target.value)}
                  placeholder="e.g. XXXX-XXXX-4821"
                  className="w-full px-3 py-2 text-xs rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Required ID Document Upload */}
              <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-dashed border-[#C9C2B3] dark:border-[#333D38] bg-[#FAF9F6] dark:bg-[#0E110F] hover:border-[#1B4332] dark:hover:border-[#52B788] cursor-pointer transition-colors">
                {buyerIdProofImage ? (
                  <img
                    src={buyerIdProofImage}
                    alt="Uploaded ID proof preview"
                    className="w-10 h-10 rounded object-cover shrink-0 border border-[#E5E1D8] dark:border-[#28312C]"
                  />
                ) : (
                  <div className="w-10 h-10 rounded bg-[#E8F2EC] dark:bg-[#1E2521] flex items-center justify-center shrink-0">
                    <Upload className="w-4 h-4 text-[#1B4332] dark:text-[#52B788]" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-[#1C1B19] dark:text-[#F4F3EF] truncate">
                    {buyerIdProofImage ? buyerIdProofName || 'ID Proof Uploaded' : 'Upload ID Proof *'}
                  </p>
                  <p className="text-[10px] text-[#6B655D] dark:text-[#8E9691] flex items-center gap-1">
                    {buyerIdProofImage ? (
                      <>
                        <FileCheck2 className="w-3 h-3 text-[#1B4332] dark:text-[#52B788]" /> Tap to replace
                      </>
                    ) : (
                      'Masked Aadhaar / PAN / Licence'
                    )}
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    readFileDataUrl(e.target.files?.[0], (url, name) => {
                      setBuyerIdProofImage(url);
                      setBuyerIdProofName(name);
                    })
                  }
                  className="sr-only"
                />
              </label>

              {/* Optional Selfie / Photo Proof of Existence */}
              <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-dashed border-[#C9C2B3] dark:border-[#333D38] bg-[#FAF9F6] dark:bg-[#0E110F] hover:border-[#1B4332] dark:hover:border-[#52B788] cursor-pointer transition-colors">
                {buyerSelfieImage ? (
                  <img
                    src={buyerSelfieImage}
                    alt="Uploaded selfie preview"
                    className="w-10 h-10 rounded-full object-cover object-top shrink-0 border border-[#E5E1D8] dark:border-[#28312C]"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[#F2F0EB] dark:bg-[#1E2521] flex items-center justify-center shrink-0">
                    <Camera className="w-4 h-4 text-[#1B4332] dark:text-[#52B788]" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-[#1C1B19] dark:text-[#F4F3EF] truncate">
                    {buyerSelfieImage ? 'Selfie Added' : 'Live Selfie (Optional)'}
                  </p>
                  <p className="text-[10px] text-[#6B655D] dark:text-[#8E9691]">
                    {buyerSelfieImage ? 'Tap to replace' : 'Extra proof of existence'}
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  capture="user"
                  onChange={(e) =>
                    readFileDataUrl(e.target.files?.[0], (url) => setBuyerSelfieImage(url))
                  }
                  className="sr-only"
                />
              </label>
            </div>

            <label className="flex items-start gap-2 text-[11px] text-[#5C574F] dark:text-[#A8A29A] cursor-pointer select-none pt-1">
              <input
                type="checkbox"
                checked={buyerConsent}
                onChange={(e) => setBuyerConsent(e.target.checked)}
                className="mt-0.5 accent-[#1B4332] dark:accent-[#52B788] cursor-pointer"
              />
              <span>
                I confirm my name, contact details, location, and uploaded ID belong to me and agree to share them with <strong>{seller.displayName}</strong> for rental verification.
              </span>
            </label>
          </div>

          {/* Transparent Price Breakdown */}
          <div className="p-5 rounded-xl bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] space-y-2.5 text-sm">
            <div className="flex gap-2 mb-3">
              <input
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Promo code (try FIRST200)"
                className="flex-1 px-3 py-2 text-xs rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] uppercase"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-[#1B4332] dark:border-[#52B788] text-[#1B4332] dark:text-[#52B788] cursor-pointer"
              >
                Apply
              </button>
            </div>
            <div className="flex justify-between tabular-nums">
              <span className="text-[#5C574F] dark:text-[#A8A29A]">Rental ({days} days)</span>
              <span>{formatINR(rentalAmount)}</span>
            </div>
            <div className="flex justify-between tabular-nums">
              <span className="text-[#5C574F] dark:text-[#A8A29A]">Security deposit (refundable)</span>
              <span>{formatINR(dress.securityDeposit)}</span>
            </div>
            <div className="flex justify-between tabular-nums">
              <span className="text-[#5C574F] dark:text-[#A8A29A]">Fulfillment fee</span>
              <span>{deliveryFee === 0 ? 'Free' : formatINR(deliveryFee)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between tabular-nums text-[#1B4332] dark:text-[#52B788]">
                <span>Promo FIRST200</span>
                <span>−{formatINR(discount)}</span>
              </div>
            )}
            <div className="pt-2.5 border-t border-[#E5E1D8] dark:border-[#28312C] flex justify-between font-semibold text-base tabular-nums">
              <span>Total payable</span>
              <span>{formatINR(totalPayable)}</span>
            </div>

            <button
              onClick={handlePrimaryAction}
              disabled={outOfStock || hasBlockedConflict}
              className="w-full mt-3 py-3.5 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] dark:hover:bg-[#52B788] text-white text-sm font-medium transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isShop ? 'Proceed to Instant Demo Checkout' : 'Request to Book Dates'}
            </button>
            <p className="text-[11px] text-center text-[#5C574F] dark:text-[#A8A29A]">
              {isShop
                ? 'Multi-size shop inventory reserved instantly on demo checkout.'
                : 'No payment charged now. You pay only after the seller approves your request.'}
            </p>
          </div>

          {/* Care & Policy */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E5E1D8] dark:border-[#28312C] text-xs text-[#5C574F] dark:text-[#A8A29A]">
            <div>
              <p className="font-semibold text-[#1C1B19] dark:text-[#F4F3EF] mb-1">Care &amp; condition</p>
              <p>{dress.careNotes}</p>
            </div>
            <div>
              <p className="font-semibold text-[#1C1B19] dark:text-[#F4F3EF] mb-1">Cancellation</p>
              <p>{dress.cancellationPolicy}</p>
            </div>
          </div>

          {/* Reviews */}
          <div className="pt-6 border-t border-[#E5E1D8] dark:border-[#28312C] space-y-4">
            <h2 className="font-serif text-xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
              Renter Reviews
            </h2>
            {dress.reviews.length === 0 ? (
              <p className="text-xs text-[#5C574F] dark:text-[#A8A29A]">
                No reviews yet. Be the first to review after your rental!
              </p>
            ) : (
              <div className="space-y-3">
                {dress.reviews.map((r) => (
                  <div key={r.id} className="p-4 rounded-lg bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">{r.authorName}</span>
                      <span className="tabular-nums">{r.rating}.0 ★ · {r.date}</span>
                    </div>
                    <p className="text-sm text-[#5C574F] dark:text-[#A8A29A]">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!reviewComment.trim()) return;
                addDressReview(dress.id, reviewRating, reviewComment.trim());
                setReviewComment('');
              }}
              className="flex flex-col sm:flex-row gap-2 pt-2"
            >
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} ★</option>
                ))}
              </select>
              <input
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Write a quick review..."
                className="flex-1 px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#1C1B19] dark:bg-[#F4F3EF] text-[#FAF9F6] dark:text-[#0E110F] text-xs font-medium cursor-pointer"
              >
                Post
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Instant Shop Demo Checkout Modal */}
      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        summary={{
          dressTitle: dress.title,
          sellerName: seller.displayName,
          sellerPhone: seller.phone,
          sellerWhatsapp: seller.whatsapp,
          startDate,
          endDate: computedEnd,
          days,
          variantLabel: activeVariant ? `Size ${activeVariant.size} · ${activeVariant.color}` : `Size ${selectedSize}`,
          fulfillmentLabel:
            fulfillment === 'delivery'
              ? `Delivery to ${deliveryAddress}`
              : `Studio Pickup · ${pickupSlot}`,
          rentalAmount,
          securityDeposit: dress.securityDeposit,
          deliveryFee,
          discount,
          totalPayable,
        }}
        onExecute={executeShopCheckout}
        onViewBookings={() => navigate({ page: 'account', tab: 'bookings' })}
      />

      {/* Interactive Virtual Sizing & Measurement Guide Modal */}
      <SizingGuideModal
        open={sizingOpen}
        onClose={() => setSizingOpen(false)}
        category={dress.category}
        dressTitle={dress.title}
        availableSizes={dress.sizes}
        onApplySize={(sz) => {
          setSelectedSize(sz);
          pushToast(`Selected recommended Size ${sz}`, 'success');
        }}
      />
    </div>
  );
};
