import React, { useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  ShieldCheck,
  Sparkles,
  Store,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  CUSTOM_CATEGORY_VALUE,
  IMAGES,
  INDIAN_CITIES,
  MEN_OUTFIT_CATEGORIES,
  WOMEN_OUTFIT_CATEGORIES,
} from '../../data/seedData';
import { DressCategory, SellerType } from '../../types/rental';
import { InteractiveMascot, MascotMood } from '../auth/InteractiveMascot';
import { DupattaVeilBackground } from '../auth/DupattaVeilBackground';
import { SafeImage } from '../ui/Primitives';

const PRESET_AVATARS = [IMAGES.ivorySaree, IMAGES.sageAnarkali, IMAGES.burgundyGown, IMAGES.heroLehenga, IMAGES.champagneSherwani];
const PRESET_COVERS = [IMAGES.heroLehenga, IMAGES.shopAtelier, IMAGES.ivorySaree, IMAGES.burgundyGown];
const DRESS_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];
const VIEW_SLOTS = ['Front View', 'Back View', 'Detail / Work', 'Full Look'] as const;

export const AuthPages: React.FC<{
  mode: 'login' | 'register' | 'forgot-password' | 'reset-password';
}> = ({ mode }) => {
  const {
    loginBuyer,
    registerBuyer,
    activateSellerProfile,
    saveDressListing,
    addSellerPost,
    addSellerHighlight,
    navigate,
    goBack,
    pushToast,
  } = useApp();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [sentNotice, setSentNotice] = useState(false);
  const [mood, setMood] = useState<MascotMood>('idle');
  const [popTrigger, setPopTrigger] = useState(0);

  // Seller Onboarding state during registration
  const [accountRole, setAccountRole] = useState<'customer' | 'seller'>('customer');
  const [regStep, setRegStep] = useState<1 | 2 | 3>(1);
  const [sellerType, setSellerType] = useState<SellerType>('individual');
  const [handle, setHandle] = useState('');
  const [bio, setBio] = useState('');
  const [city, setCity] = useState('Mumbai');
  const [locality, setLocality] = useState('Bandra West');
  const [whatsapp, setWhatsapp] = useState('');
  const [deliveryFee, setDeliveryFee] = useState('200');
  const [pickupHours, setPickupHours] = useState('11:00 AM – 7:30 PM');
  const [upiId, setUpiId] = useState('');
  const [avatar, setAvatar] = useState(IMAGES.sageAnarkali);
  const [coverImage, setCoverImage] = useState(IMAGES.heroLehenga);

  // First outfit state
  const [addFirstOutfit, setAddFirstOutfit] = useState(true);
  const [outfitTitle, setOutfitTitle] = useState('');
  const [outfitCategory, setOutfitCategory] = useState<DressCategory>('Lehenga');
  const [customCategory, setCustomCategory] = useState('');
  const [outfitOccasion, setOutfitOccasion] = useState('Sangeet & Wedding');
  const [outfitBrand, setOutfitBrand] = useState('');
  const [outfitColor, setOutfitColor] = useState('Emerald Green');
  const [outfitSizes, setOutfitSizes] = useState<string[]>(['S', 'M']);
  const [weekendPrice, setWeekendPrice] = useState('3500');
  const [perDayPrice, setPerDayPrice] = useState('1400');
  const [deposit, setDeposit] = useState('4000');
  const [retailValue, setRetailValue] = useState('45000');
  const [outfitDesc, setOutfitDesc] = useState('');
  const [viewImages, setViewImages] = useState<Array<string>>(['', '', '', '']);

  const cleanNumericInput = (raw: string) => raw.replace(/[^\d]/g, '').replace(/^0+(?=\d)/, '');

  const triggerPop = () => setPopTrigger((c) => c + 1);

  const readFileTo = (file: File | undefined, cb: (dataUrl: string) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') cb(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const toggleOutfitSize = (sz: string) => {
    setOutfitSizes((prev) =>
      prev.includes(sz) ? (prev.length > 1 ? prev.filter((s) => s !== sz) : prev) : [...prev, sz]
    );
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = loginBuyer(email, password);
    if (!res.ok) {
      setError(res.error || 'Could not sign in.');
      setMood('oops');
      return;
    }
    setMood('happy');
    triggerPop();
    window.setTimeout(() => navigate({ page: 'account', tab: 'bookings' }), 500);
  };

  const handleAccountStepSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Please enter your full name.');
      setMood('oops');
      return;
    }
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      setMood('oops');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      setMood('oops');
      return;
    }

    if (accountRole === 'customer') {
      const res = registerBuyer(name, email, phone, password);
      if (!res.ok) {
        setError(res.error || 'Could not create account.');
        setMood('oops');
        return;
      }
      setMood('happy');
      triggerPop();
      window.setTimeout(() => navigate({ page: 'account', tab: 'bookings' }), 500);
      return;
    }

    // Move to Step 2: Profile Setup
    if (!handle.trim()) {
      setHandle(`@${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '.')}`);
    }
    if (!whatsapp.trim() && phone.trim()) {
      setWhatsapp(phone.trim());
    }
    setMood('happy');
    triggerPop();
    setRegStep(2);
  };

  const handleCompleteSellerSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const reg = registerBuyer(name, email, phone, password);
    if (!reg.ok) {
      setError(reg.error || 'Could not create account.');
      setRegStep(1);
      return;
    }

    const sellerProfile = activateSellerProfile(sellerType, {
      displayName: name.trim(),
      handle: handle.trim() || `@${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '.')}`,
      city,
      locality,
      phone: phone.trim() || '+919820000000',
      whatsapp: whatsapp.trim() || phone.trim() || '+919820000000',
      bio:
        bio.trim() ||
        'Personal wardrobe on Rental Hub. Direct Call & WhatsApp for fit notes and booking requests.',
      avatar,
      coverImage,
      deliveryFee: Number(deliveryFee || 0),
      pickupHours,
      upiId,
      autoApprove: true,
    });

    const resolvedCategory: DressCategory =
      outfitCategory === CUSTOM_CATEGORY_VALUE
        ? customCategory.trim() || 'Men Collection'
        : outfitCategory;

    if (addFirstOutfit && outfitCategory === CUSTOM_CATEGORY_VALUE && !customCategory.trim()) {
      setError('Please enter a name for your new category.');
      return;
    }

    if (addFirstOutfit && outfitTitle.trim()) {
      const uploadedViews = viewImages.filter(Boolean);
      const finalImages = uploadedViews.length > 0 ? uploadedViews : [IMAGES.heroLehenga, IMAGES.ivorySaree];
      const saved = saveDressListing({
        sellerId: sellerProfile.id,
        sellerType,
        title: outfitTitle.trim(),
        category: resolvedCategory,
        occasion: outfitOccasion,
        brand: outfitBrand.trim() || name.trim(),
        condition: 'Pristine',
        description:
          outfitDesc.trim() ||
          'Steam-finished and ready to rent. Call or WhatsApp directly for blouse margin and length details.',
        rentalPricePerDay: Number(perDayPrice || 0),
        weekendPrice: Number(weekendPrice || 0),
        securityDeposit: Number(deposit || 0),
        retailValue: Number(retailValue || 0),
        color: outfitColor,
        sizes: outfitSizes,
        variants:
          sellerType === 'shop'
            ? outfitSizes.map((sz, i) => ({
                id: `v-${i}-${sz}`,
                size: sz,
                color: outfitColor,
                stock: 2,
              }))
            : undefined,
        packages: [
          { id: 'pkg-3', label: '3-Day Weekend', days: 3, price: Number(weekendPrice || 0) },
          { id: 'pkg-5', label: '5-Day Extended', days: 5, price: Math.round(Number(weekendPrice || 0) * 1.48) },
        ],
        flexibleDates: true,
        images: finalImages,
        localPreviewOnly: finalImages.some((u) => u.startsWith('data:')),
        city,
        locality,
        careNotes: 'Steam finished before handover. Dry cleaning included.',
        cancellationPolicy: 'Free cancellation up to 5 days prior.',
        blockedDates: [],
        status: 'active',
      });

      addSellerPost(sellerProfile.id, {
        image: finalImages[0],
        caption: `${outfitTitle.trim()} — available in size ${outfitSizes.join(', ')} at ₹${Number(weekendPrice || 0).toLocaleString('en-IN')} / 3 days.`,
        linkedDressId: saved.id,
        tag: outfitCategory,
      });
      addSellerHighlight(sellerProfile.id, {
        title: outfitCategory,
        coverImage: finalImages[0],
        caption: `${outfitTitle.trim()} (${outfitOccasion}) · Direct Call & WhatsApp open for bookings.`,
      });
    }

    setMood('happy');
    triggerPop();
    window.setTimeout(() => {
      navigate(
        sellerType === 'individual'
          ? { page: 'seller', slug: sellerProfile.slug }
          : { page: 'shop', slug: sellerProfile.slug }
      );
    }, 550);
  };

  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      setError('Enter the email associated with your account.');
      setMood('oops');
      return;
    }
    setError('');
    setSentNotice(true);
    setMood('happy');
    triggerPop();
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6 || password !== confirmPw) {
      setError('Passwords must match and be at least 6 characters.');
      setMood('oops');
      return;
    }
    setError('');
    pushToast('Password updated (demo mode). You can now sign in.', 'success');
    navigate({ page: 'login' });
  };

  const mascotHint =
    mood === 'password'
      ? 'Not peeking while you type!'
      : mood === 'peek'
      ? 'Just checking it is spelled right.'
      : mood === 'happy'
      ? 'Welcome in! Setting up your profile...'
      : mood === 'oops'
      ? 'Hmm, let us double-check that.'
      : 'Move your cursor or tap me!';

  const isExpandedSellerWizard = mode === 'register' && accountRole === 'seller' && regStep > 1;

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 sm:py-16 overflow-hidden">
      <DupattaVeilBackground />

      <div
        className={`relative z-10 w-full ${
          isExpandedSellerWizard ? 'max-w-5xl' : 'max-w-4xl'
        } grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-white/82 dark:bg-[#161B18]/82 backdrop-blur-md border border-[#E5E1D8]/90 dark:border-[#28312C]/90 shadow-[0_24px_70px_-24px_rgba(27,67,50,0.18)] dark:shadow-[0_24px_70px_-24px_rgba(0,0,0,0.65)]`}
      >
        {/* Left Interactive Mascot Panel */}
        <div
          className={`${
            isExpandedSellerWizard ? 'lg:col-span-4' : 'lg:col-span-5'
          } bg-[#F2F0EB]/68 dark:bg-[#141A16]/72 backdrop-blur-sm p-7 flex flex-col items-center justify-center text-center border-b lg:border-b-0 lg:border-r border-[#E5E1D8]/80 dark:border-[#28312C]/80`}
        >
          <InteractiveMascot
            mood={mood}
            emailLength={email.length}
            popTrigger={popTrigger}
            compact={isExpandedSellerWizard}
          />
          <p className="mt-2 font-serif text-xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
            Meet Pinny
          </p>
          <p className="text-xs text-[#5C574F] dark:text-[#A8A29A] mt-1 min-h-[18px]">
            {mascotHint}
          </p>

          {isExpandedSellerWizard && (
            <div className="mt-6 w-full text-left p-4 rounded-xl bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] space-y-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1B4332] dark:text-[#74C69D]">
                Live Profile Preview
              </p>
              <div className="flex items-center gap-3">
                <SafeImage
                  src={avatar}
                  alt={name || 'Seller'}
                  className="w-11 h-11 rounded-full object-cover object-top border-2 border-[#1B4332] dark:border-[#52B788]"
                />
                <div className="min-w-0">
                  <p className="font-serif text-sm font-semibold truncate">{name || 'Your Name'}</p>
                  <p className="text-[11px] text-[#5C574F] dark:text-[#A8A29A] truncate">
                    {handle || '@yourhandle'} · {city}
                  </p>
                </div>
              </div>
              <p className="text-[11px] text-[#5C574F] dark:text-[#A8A29A] line-clamp-2">
                {bio || 'Your bio will appear right under your profile header.'}
              </p>
              {outfitTitle && (
                <p className="text-[11px] font-mono text-[#1B4332] dark:text-[#74C69D]">
                  First outfit: ₹{Number(weekendPrice || 0).toLocaleString('en-IN')} · Sizes {outfitSizes.join(', ')}
                </p>
              )}
            </div>
          )}

          {!isExpandedSellerWizard && (
            <button
              type="button"
              onClick={() => {
                setMood('happy');
                triggerPop();
                window.setTimeout(() => setMood('idle'), 900);
              }}
              className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#1B4332] dark:text-[#52B788] border border-[#D8D2C5] dark:border-[#28312C] hover:bg-white dark:hover:bg-[#1E2521] transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Pop style confetti
            </button>
          )}
        </div>

        {/* Right Form Panel */}
        <div
          className={`${
            isExpandedSellerWizard ? 'lg:col-span-8' : 'lg:col-span-7'
          } p-6 sm:p-9 flex flex-col justify-center`}
        >
          <button
            type="button"
            onClick={() => {
              if (mode === 'register' && regStep > 1) {
                setRegStep((s) => (s === 3 ? 2 : 1));
              } else {
                goBack();
              }
            }}
            className="self-start inline-flex items-center gap-1 text-xs text-[#5C574F] dark:text-[#A8A29A] hover:text-[#1C1B19] dark:hover:text-[#F4F3EF] mb-5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> {mode === 'register' && regStep > 1 ? 'Previous Step' : 'Back'}
          </button>

          {/* LOGIN */}
          {mode === 'login' && (
            <>
              <h1 className="font-serif text-3xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF] mb-1.5">
                Welcome back
              </h1>
              <p className="text-sm text-[#5C574F] dark:text-[#A8A29A] mb-6">
                One account gives you access to your bookings, favorites, and Seller Studio.
              </p>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#1C1B19] dark:text-[#F4F3EF] mb-1.5">
                    Email address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onFocus={() => {
                      setMood('email');
                      triggerPop();
                    }}
                    onBlur={() => setMood('idle')}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="priya@example.in"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF] focus:border-[#1B4332] dark:focus:border-[#52B788] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium text-[#1C1B19] dark:text-[#F4F3EF]">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'forgot-password' })}
                      className="text-xs text-[#1B4332] dark:text-[#52B788] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPw ? 'text' : 'password'}
                      required
                      value={password}
                      onFocus={() => setMood(showPw ? 'peek' : 'password')}
                      onBlur={() => setMood('idle')}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full px-3.5 py-2.5 pr-10 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF] focus:border-[#1B4332] dark:focus:border-[#52B788] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setShowPw((v) => {
                          const next = !v;
                          setMood(next ? 'peek' : 'password');
                          return next;
                        });
                      }}
                      aria-label={showPw ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C574F] dark:text-[#A8A29A] cursor-pointer"
                    >
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

                <button
                  type="submit"
                  className="w-full py-3 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] dark:hover:bg-[#52B788] text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  Sign In
                </button>
              </form>

              <div className="mt-5 p-3.5 rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <span className="text-[#5C574F] dark:text-[#A8A29A]">
                  Demo buyer + seller account ready
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('priya@example.in');
                    setPassword('demo1234');
                    setMood('happy');
                    triggerPop();
                  }}
                  className="font-semibold text-[#1B4332] dark:text-[#52B788] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Fill demo login
                </button>
              </div>

              <div className="mt-3 px-4 py-3 rounded-lg bg-[#EEF4F0] dark:bg-[#19241E] border border-[#C5D8CB] dark:border-[#2C4A3A] flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#1B4332] dark:text-[#74C69D] shrink-0" />
                <p className="text-xs font-semibold text-[#1B4332] dark:text-[#74C69D]">
                  Admin Console · 10% Platform Fee Dashboard
                </p>
              </div>

              <p className="mt-6 text-sm text-[#5C574F] dark:text-[#A8A29A] text-center">
                New to Rental Hub?{' '}
                <button
                  onClick={() => navigate({ page: 'register' })}
                  className="font-semibold text-[#1B4332] dark:text-[#52B788] hover:underline cursor-pointer"
                >
                  Create an account
                </button>
              </p>
            </>
          )}

          {/* REGISTER (CUSTOMER OR FULL SELLER PROFILE + OUTFIT ONBOARDING) */}
          {mode === 'register' && (
            <>
              {/* Step Indicator when Seller is chosen */}
              {accountRole === 'seller' && (
                <div className="flex items-center gap-2 text-[11px] font-semibold mb-4">
                  {[
                    [1, '1. Account'],
                    [2, '2. Profile'],
                    [3, '3. First Outfit'],
                  ].map(([n, label]) => (
                    <span
                      key={String(n)}
                      className={`px-2.5 py-1 rounded-md ${
                        regStep === n
                          ? 'bg-[#1B4332] dark:bg-[#40916C] text-white'
                          : regStep > Number(n)
                          ? 'bg-[#E6EFE9] dark:bg-[#192A21] text-[#1B4332] dark:text-[#74C69D]'
                          : 'bg-[#F2F0EB] dark:bg-[#1E2521] text-[#5C574F] dark:text-[#A8A29A]'
                      }`}
                    >
                      {label}
                    </span>
                  ))}
                </div>
              )}

              {regStep === 1 && (
                <>
                  <h1 className="font-serif text-3xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF] mb-1.5">
                    Create your account
                  </h1>
                  <p className="text-sm text-[#5C574F] dark:text-[#A8A29A] mb-5">
                    Choose whether you want to rent outfits or list your own wardrobe as a seller.
                  </p>

                  {/* Role Choice */}
                  <div className="grid grid-cols-2 gap-3 mb-5">
                    <button
                      type="button"
                      onClick={() => setAccountRole('customer')}
                      className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        accountRole === 'customer'
                          ? 'border-[#1B4332] dark:border-[#52B788] bg-[#EEF4F0] dark:bg-[#19241E]'
                          : 'border-[#E5E1D8] dark:border-[#28312C] hover:border-[#1B4332]/40'
                      }`}
                    >
                      <UserIcon className="w-4 h-4 text-[#1B4332] dark:text-[#74C69D] mb-1.5" />
                      <p className="text-xs font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                        I want to rent
                      </p>
                      <p className="text-[11px] text-[#5C574F] dark:text-[#A8A29A]">
                        Customer account
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAccountRole('seller')}
                      className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        accountRole === 'seller'
                          ? 'border-[#1B4332] dark:border-[#52B788] bg-[#EEF4F0] dark:bg-[#19241E]'
                          : 'border-[#E5E1D8] dark:border-[#28312C] hover:border-[#1B4332]/40'
                      }`}
                    >
                      <Store className="w-4 h-4 text-[#1B4332] dark:text-[#74C69D] mb-1.5" />
                      <p className="text-xs font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                        Become a seller
                      </p>
                      <p className="text-[11px] text-[#5C574F] dark:text-[#A8A29A]">
                        Profile + outfits
                      </p>
                    </button>
                  </div>

                  <form onSubmit={handleAccountStepSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[#1C1B19] dark:text-[#F4F3EF] mb-1.5">
                          Full name
                        </label>
                        <input
                          required
                          value={name}
                          onFocus={() => setMood('email')}
                          onBlur={() => setMood('idle')}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Kavya Sharma"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] focus:outline-none focus:border-[#1B4332]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#1C1B19] dark:text-[#F4F3EF] mb-1.5">
                          Mobile / WhatsApp (India)
                        </label>
                        <input
                          required={accountRole === 'seller'}
                          value={phone}
                          onFocus={() => setMood('email')}
                          onBlur={() => setMood('idle')}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98200 00000"
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] focus:outline-none focus:border-[#1B4332]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#1C1B19] dark:text-[#F4F3EF] mb-1.5">
                        Email address
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onFocus={() => setMood('email')}
                        onBlur={() => setMood('idle')}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.in"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] focus:outline-none focus:border-[#1B4332]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#1C1B19] dark:text-[#F4F3EF] mb-1.5">
                        Password
                      </label>
                      <input
                        type="password"
                        required
                        value={password}
                        onFocus={() => setMood('password')}
                        onBlur={() => setMood('idle')}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] focus:outline-none focus:border-[#1B4332]"
                      />
                    </div>

                    {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

                    <button
                      type="submit"
                      className="w-full py-3 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] dark:hover:bg-[#52B788] text-white text-sm font-medium transition-colors cursor-pointer"
                    >
                      {accountRole === 'seller' ? 'Next: Set Up Profile →' : 'Create Account'}
                    </button>
                  </form>

                  <p className="mt-5 text-sm text-[#5C574F] dark:text-[#A8A29A] text-center">
                    Already have an account?{' '}
                    <button
                      onClick={() => navigate({ page: 'login' })}
                      className="font-semibold text-[#1B4332] dark:text-[#52B788] hover:underline cursor-pointer"
                    >
                      Sign In
                    </button>
                  </p>
                </>
              )}

              {/* STEP 2: PROFILE SETUP */}
              {regStep === 2 && (
                <div className="space-y-4">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                      Set up your profile
                    </h2>
                    <p className="text-xs text-[#5C574F] dark:text-[#A8A29A] mt-0.5">
                      This public profile will appear under <strong>Sellers</strong> and link directly to your outfits with Call &amp; WhatsApp buttons.
                    </p>
                  </div>

                  {/* Seller Type */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {([
                      ['individual', 'Personal Seller', 'Request-to-book approval'],
                      ['shop', 'Rental Shop', 'Instant multi-size booking'],
                    ] as const).map(([val, label, sub]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setSellerType(val)}
                        className={`p-3 rounded-lg border text-left cursor-pointer ${
                          sellerType === val
                            ? 'border-[#1B4332] dark:border-[#52B788] bg-[#EEF4F0] dark:bg-[#19241E]'
                            : 'border-[#E5E1D8] dark:border-[#28312C]'
                        }`}
                      >
                        <p className="text-xs font-semibold">{label}</p>
                        <p className="text-[11px] text-[#5C574F] dark:text-[#A8A29A]">{sub}</p>
                      </button>
                    ))}
                  </div>

                  {/* Profile Photo + Cover Upload / Presets */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]">
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold">Profile Photo</p>
                      <div className="flex items-center gap-2.5">
                        <SafeImage src={avatar} alt="Avatar" className="w-12 h-12 rounded-full object-cover object-top" />
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#D8D2C5] dark:border-[#333D38] text-xs font-medium cursor-pointer">
                          <Camera className="w-3.5 h-3.5" /> Upload
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => readFileTo(e.target.files?.[0], setAvatar)} />
                        </label>
                      </div>
                      <div className="flex gap-1.5">
                        {PRESET_AVATARS.map((src, i) => (
                          <button key={i} type="button" onClick={() => setAvatar(src)} className={`w-7 h-7 rounded-full overflow-hidden border-2 cursor-pointer ${avatar === src ? 'border-[#1B4332]' : 'border-transparent'}`}>
                            <SafeImage src={src} alt="Preset" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold">Cover Banner</p>
                      <div className="flex items-center gap-2.5">
                        <SafeImage src={coverImage} alt="Cover" className="w-20 h-12 rounded-md object-cover" />
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#D8D2C5] dark:border-[#333D38] text-xs font-medium cursor-pointer">
                          <ImagePlus className="w-3.5 h-3.5" /> Upload
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => readFileTo(e.target.files?.[0], setCoverImage)} />
                        </label>
                      </div>
                      <div className="flex gap-1.5">
                        {PRESET_COVERS.map((src, i) => (
                          <button key={i} type="button" onClick={() => setCoverImage(src)} className={`w-9 h-6 rounded overflow-hidden border-2 cursor-pointer ${coverImage === src ? 'border-[#1B4332]' : 'border-transparent'}`}>
                            <SafeImage src={src} alt="Cover preset" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium mb-1">Profile @handle</label>
                      <input value={handle} onChange={(e) => setHandle(e.target.value)} placeholder="@kavya.closet" className="w-full px-3 py-2 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">WhatsApp number</label>
                      <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="+91 98200 00000" className="w-full px-3 py-2 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium mb-1">Bio</label>
                    <textarea
                      rows={2}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Wedding & festive wardrobe in Bandra. Dry-cleaned after every wear. Call or WhatsApp for fittings."
                      className="w-full px-3 py-2 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium mb-1">City</label>
                      <select value={city} onChange={(e) => setCity(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]">
                        {INDIAN_CITIES.map((c) => (
                          <option key={c.name} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">Area / Locality</label>
                      <input value={locality} onChange={(e) => setLocality(e.target.value)} placeholder="e.g. Bandra West" className="w-full px-3 py-2 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">Delivery Fee (₹)</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={deliveryFee}
                        onChange={(e) => setDeliveryFee(cleanNumericInput(e.target.value))}
                        placeholder="e.g. 200 (0 for free)"
                        className="w-full px-3 py-2 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium mb-1">Pickup Hours</label>
                      <input value={pickupHours} onChange={(e) => setPickupHours(e.target.value)} placeholder="11:00 AM – 7:30 PM" className="w-full px-3 py-2 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">UPI ID for Payouts (optional)</label>
                      <input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="name@okicici" className="w-full px-3 py-2 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setRegStep(3)}
                    className="w-full py-3 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-sm font-medium cursor-pointer"
                  >
                    Next: Add First Outfit &amp; Views →
                  </button>
                </div>
              )}

              {/* STEP 3: FIRST OUTFIT (BUDGET, MULTIPLE VIEWS, SIZES) */}
              {regStep === 3 && (
                <form onSubmit={handleCompleteSellerSignup} className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-serif text-2xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                        Add your first outfit
                      </h2>
                      <p className="text-xs text-[#5C574F] dark:text-[#A8A29A]">
                        Set budget, upload multiple views of the dress, and choose available sizes.
                      </p>
                    </div>
                    <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={addFirstOutfit}
                        onChange={(e) => setAddFirstOutfit(e.target.checked)}
                      />
                      Include now
                    </label>
                  </div>

                  {addFirstOutfit && (
                    <div className="space-y-3.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input required value={outfitTitle} onChange={(e) => setOutfitTitle(e.target.value)} placeholder="Outfit name (e.g. Black Embroidered Kurta)" className="px-3 py-2 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
                        <select
                          value={outfitCategory}
                          onChange={(e) => {
                            const next = e.target.value;
                            setOutfitCategory(next as DressCategory);
                            if (next !== CUSTOM_CATEGORY_VALUE) setCustomCategory('');
                          }}
                          className="px-3 py-2 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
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

                      {outfitCategory === CUSTOM_CATEGORY_VALUE && (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            required
                            autoFocus
                            value={customCategory}
                            onChange={(e) => setCustomCategory(e.target.value)}
                            placeholder="Enter new category (e.g. Pathani Suit, Tuxedo, Dhoti Set)"
                            className="flex-1 px-3 py-2 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#1B4332] dark:border-[#52B788]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setOutfitCategory('Men Collection');
                              setCustomCategory('');
                            }}
                            className="px-3 py-2 text-xs font-medium text-[#5C574F] dark:text-[#A8A29A] hover:text-[#1C1B19] dark:hover:text-[#F4F3EF] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      )}

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <div>
                          <label className="block text-[10px] uppercase tracking-wider text-[#5C574F] mb-1">3-Day ₹</label>
                          <input
                            type="text"
                            inputMode="numeric"
                            required
                            value={weekendPrice}
                            onChange={(e) => setWeekendPrice(cleanNumericInput(e.target.value))}
                            placeholder="3500"
                            className="w-full px-2.5 py-2 text-sm font-mono rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase tracking-wider text-[#5C574F] mb-1">Per Day ₹</label>
                          <input
                            type="text"
                            inputMode="numeric"
                            required
                            value={perDayPrice}
                            onChange={(e) => setPerDayPrice(cleanNumericInput(e.target.value))}
                            placeholder="1400"
                            className="w-full px-2.5 py-2 text-sm font-mono rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase tracking-wider text-[#5C574F] mb-1">Deposit ₹</label>
                          <input
                            type="text"
                            inputMode="numeric"
                            required
                            value={deposit}
                            onChange={(e) => setDeposit(cleanNumericInput(e.target.value))}
                            placeholder="4000"
                            className="w-full px-2.5 py-2 text-sm font-mono rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase tracking-wider text-[#5C574F] mb-1">Retail ₹</label>
                          <input
                            type="text"
                            inputMode="numeric"
                            required
                            value={retailValue}
                            onChange={(e) => setRetailValue(cleanNumericInput(e.target.value))}
                            placeholder="45000"
                            className="w-full px-2.5 py-2 text-sm font-mono rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                          />
                        </div>
                      </div>

                      {/* Multiple Views of the Dress */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-[11px] font-semibold">
                            Multiple Dress Views (Front, Back, Detail, Full Look)
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setViewImages([
                                IMAGES.heroLehenga,
                                IMAGES.ivorySaree,
                                IMAGES.sageAnarkali,
                                IMAGES.burgundyGown,
                              ])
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
                              className="relative aspect-[3/4] rounded-lg border border-dashed border-[#C9C2B5] dark:border-[#333D38] bg-[#FAF9F6] dark:bg-[#0E110F] overflow-hidden flex flex-col items-center justify-center text-center cursor-pointer hover:border-[#1B4332]"
                            >
                              {viewImages[idx] ? (
                                <SafeImage
                                  src={viewImages[idx]}
                                  alt={slotLabel}
                                  className="w-full h-full object-cover object-top"
                                />
                              ) : (
                                <>
                                  <ImagePlus className="w-4 h-4 text-[#5C574F] mb-1" />
                                  <span className="text-[10px] font-medium px-1 text-[#5C574F] dark:text-[#A8A29A]">
                                    {slotLabel}
                                  </span>
                                </>
                              )}
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) =>
                                  readFileTo(e.target.files?.[0], (url) =>
                                    setViewImages((prev) => prev.map((v, i) => (i === idx ? url : v)))
                                  )
                                }
                              />
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Sizes */}
                      <div>
                        <label className="block text-[11px] font-semibold mb-1.5">Available Sizes</label>
                        <div className="flex flex-wrap gap-1.5">
                          {DRESS_SIZES.map((sz) => (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => toggleOutfitSize(sz)}
                              className={`px-3 py-1.5 rounded-md text-xs font-medium border cursor-pointer ${
                                outfitSizes.includes(sz)
                                  ? 'bg-[#1B4332] dark:bg-[#40916C] text-white border-[#1B4332] dark:border-[#40916C]'
                                  : 'border-[#D8D2C5] dark:border-[#333D38] text-[#5C574F] dark:text-[#A8A29A]'
                              }`}
                            >
                              {sz}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <input value={outfitOccasion} onChange={(e) => setOutfitOccasion(e.target.value)} placeholder="Occasion" className="px-3 py-2 text-xs rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
                        <input value={outfitBrand} onChange={(e) => setOutfitBrand(e.target.value)} placeholder="Brand / Designer" className="px-3 py-2 text-xs rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
                        <input value={outfitColor} onChange={(e) => setOutfitColor(e.target.value)} placeholder="Primary color" className="px-3 py-2 text-xs rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
                      </div>

                      <textarea
                        rows={2}
                        value={outfitDesc}
                        onChange={(e) => setOutfitDesc(e.target.value)}
                        placeholder="Fabric, embroidery, blouse margin & fit notes..."
                        className="w-full px-3 py-2 text-xs rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                      />
                    </div>
                  )}

                  {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

                  <button
                    type="submit"
                    className="w-full py-3 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-sm font-semibold cursor-pointer"
                  >
                    Launch My Profile &amp; Publish →
                  </button>
                </form>
              )}
            </>
          )}

          {/* FORGOT PASSWORD */}
          {mode === 'forgot-password' && (
            <>
              <h1 className="font-serif text-3xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF] mb-1.5">
                Reset your password
              </h1>
              <p className="text-sm text-[#5C574F] dark:text-[#A8A29A] mb-6">
                Enter your email and we will simulate sending a reset link (demo flow).
              </p>

              {sentNotice ? (
                <div className="p-5 rounded-xl bg-[#E8F2EC] dark:bg-[#1E2521] border border-[#1B4332]/20 dark:border-[#52B788]/30 space-y-3">
                  <div className="flex items-center gap-2 text-[#1B4332] dark:text-[#52B788] font-medium text-sm">
                    <CheckCircle2 className="w-5 h-5" />
                    Demo reset link generated
                  </div>
                  <p className="text-xs text-[#5C574F] dark:text-[#A8A29A]">
                    In production, check your inbox for a secure one-time link.
                  </p>
                  <button
                    onClick={() => navigate({ page: 'reset-password' })}
                    className="px-4 py-2 rounded-lg bg-[#1B4332] text-white text-xs font-medium cursor-pointer"
                  >
                    Open Reset Form
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgot} className="space-y-4">
                  <input
                    type="email"
                    required
                    value={email}
                    onFocus={() => setMood('email')}
                    onBlur={() => setMood('idle')}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.in"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                  />
                  {error && <p className="text-xs text-rose-600">{error}</p>}
                  <button
                    type="submit"
                    className="w-full py-3 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-sm font-medium cursor-pointer"
                  >
                    Send Reset Link
                  </button>
                </form>
              )}
            </>
          )}

          {/* RESET PASSWORD */}
          {mode === 'reset-password' && (
            <>
              <h1 className="font-serif text-3xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF] mb-1.5">
                Choose a new password
              </h1>
              <form onSubmit={handleReset} className="space-y-4 mt-5">
                <input
                  type="password"
                  required
                  value={password}
                  onFocus={() => setMood('password')}
                  onBlur={() => setMood('idle')}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="New password (min 6 chars)"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                />
                <input
                  type="password"
                  required
                  value={confirmPw}
                  onFocus={() => setMood('password')}
                  onBlur={() => setMood('idle')}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                />
                {error && <p className="text-xs text-rose-600">{error}</p>}
                <button
                  type="submit"
                  className="w-full py-3 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-sm font-medium cursor-pointer"
                >
                  Update Password
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
