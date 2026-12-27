import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Booking,
  BookingStatus,
  ConversationThread,
  DirectMessage,
  DressListing,
  FitProfile,
  FulfillmentMethod,
  PayoutRecord,
  ReportItem,
  RouteState,
  SavedAddress,
  SellerPost,
  SellerProfile,
  SellerType,
  StoryHighlight,
  UserAccount,
  VerificationStatus,
} from '../types/rental';
import {
  IMAGES,
  INDIAN_CITIES,
  SEED_BOOKINGS,
  SEED_BUYER,
  SEED_CONVERSATIONS,
  SEED_DRESSES,
  SEED_PAYOUTS,
  SEED_REPORTS,
  SEED_SELLERS,
  SHEETAL_PROFILE_DATA,
  SHEETAL_SEED_BOOKINGS,
  SHEETAL_SEED_CONVERSATIONS,
  SHEETAL_SEED_DRESSES,
  SHEETAL_SEED_PAYOUTS,
} from '../data/seedData';
import { addDaysIso, generateId, generateOtp, todayIso } from '../utils/format';

export type ToastItem = {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'error';
};

type SelectedLocation = {
  city: string;
  locality: string;
  lat: number;
  lng: number;
  isGeoDetected: boolean;
};

type PersistedStore = {
  user: UserAccount | null;
  sellers: SellerProfile[];
  dresses: DressListing[];
  bookings: Booking[];
  payouts: PayoutRecord[];
  reports: ReportItem[];
  conversations: ConversationThread[];
  isAdmin: boolean;
  location: SelectedLocation;
  fitProfile: FitProfile;
};

const STORAGE_KEY = 'rental_hub_state_v3';

const DEFAULT_FIT_PROFILE: FitProfile = {
  unit: 'in',
  bust: 36,
  waist: 30,
  hips: 39,
  shoulder: 14.5,
  heightIn: 64,
  heelIn: 3,
};

const DEFAULT_LOCATION: SelectedLocation = {
  city: 'Mumbai',
  locality: 'Bandra West',
  lat: 19.0596,
  lng: 72.8295,
  isGeoDetected: false,
};

function parseRouteFromLocation(): RouteState {
  const path = window.location.pathname || '/';
  const hash = (window.location.hash || '').replace(/^#/, '');
  const raw = hash || (path !== '/' ? path : '/');
  const clean = raw.split('?')[0].replace(/\/+$/, '') || '/';

  if (clean === '/admin/login') return { page: 'admin-login' };
  if (clean === '/admin') return { page: 'admin', tab: 'overview' };
  if (clean.startsWith('/admin/')) {
    const tab = clean.replace('/admin/', '') as Extract<RouteState, { page: 'admin' }>['tab'];
    return { page: 'admin', tab: tab || 'overview' };
  }
  if (clean === '/marketplace') return { page: 'marketplace' };
  if (clean === '/sellers') return { page: 'sellers' };
  if (clean.startsWith('/dress/')) return { page: 'dress', id: clean.replace('/dress/', '') };
  if (clean.startsWith('/seller/')) return { page: 'seller', slug: clean.replace('/seller/', '') };
  if (clean.startsWith('/shop/')) return { page: 'shop', slug: clean.replace('/shop/', '') };
  if (clean === '/login') return { page: 'login' };
  if (clean === '/register') return { page: 'register' };
  if (clean === '/forgot-password') return { page: 'forgot-password' };
  if (clean === '/reset-password') return { page: 'reset-password' };
  if (clean === '/account') return { page: 'account', tab: 'overview' };
  if (clean.startsWith('/account/')) {
    const tab = clean.replace('/account/', '') as Extract<RouteState, { page: 'account' }>['tab'];
    return { page: 'account', tab: tab || 'overview' };
  }
  if (clean === '/seller-studio') return { page: 'seller-studio', tab: 'overview' };
  if (clean === '/about') return { page: 'about' };
  if (clean === '/help') return { page: 'help' };
  if (clean === '/contact') return { page: 'contact' };
  return { page: 'landing' };
}

function routeToHash(route: RouteState): string {
  switch (route.page) {
    case 'landing': return '#/';
    case 'marketplace': return '#/marketplace';
    case 'sellers': return '#/sellers';
    case 'dress': return `#/dress/${route.id}`;
    case 'seller': return `#/seller/${route.slug}`;
    case 'shop': return `#/shop/${route.slug}`;
    case 'login': return '#/login';
    case 'register': return '#/register';
    case 'forgot-password': return '#/forgot-password';
    case 'reset-password': return '#/reset-password';
    case 'account': return route.tab ? `#/account/${route.tab}` : '#/account';
    case 'seller-studio': return '#/seller-studio';
    case 'admin-login': return '#/admin/login';
    case 'admin': return route.tab ? `#/admin/${route.tab}` : '#/admin';
    case 'about': return '#/about';
    case 'help': return '#/help';
    case 'contact': return '#/contact';
  }
}

function loadStore(): PersistedStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedStore>;
      if (parsed.sellers?.length && parsed.dresses?.length) {
        let sellers = parsed.sellers;
        let dresses = parsed.dresses;
        let bookings = parsed.bookings ?? SEED_BOOKINGS;
        let payouts = parsed.payouts ?? SEED_PAYOUTS;
        let conversations = parsed.conversations ?? SEED_CONVERSATIONS;

        let hydratedUser = parsed.user ?? null;
        if (hydratedUser) {
          const emailLower = hydratedUser.email.trim().toLowerCase();
          const isSeedPriya = emailLower === 'priya@example.in';
          const ind = sellers.find((s) => s.id === hydratedUser?.individualSellerId);
          const shp = sellers.find((s) => s.id === hydratedUser?.shopSellerId);

          if (!isSeedPriya && hydratedUser.id === 'usr-priya') {
            const slug =
              emailLower.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'user';
            const migratedId = `usr-${slug}`;
            const ownInd =
              ind && (ind.ownerUserId === hydratedUser.id || ind.ownerUserId === migratedId)
                ? ind
                : undefined;
            const ownShp =
              shp && (shp.ownerUserId === hydratedUser.id || shp.ownerUserId === migratedId)
                ? shp
                : undefined;

            // Keep any seller profiles that belong specifically to this user account
            if (ownInd || ownShp) {
              sellers = sellers.map((s) =>
                (ownInd && s.id === ownInd.id) || (ownShp && s.id === ownShp.id)
                  ? { ...s, ownerUserId: migratedId }
                  : s
              );
            }

            const priyaFavIds = new Set(['dr-emerald-lehenga', 'dr-burgundy-gown']);
            const priyaAddrIds = new Set(['addr-1', 'addr-2']);
            const priyaNotifIds = new Set(['nt-1', 'nt-2']);
            const cleanedNotifs = (hydratedUser.notifications || []).filter(
              (n) => !priyaNotifIds.has(n.id)
            );

            hydratedUser = {
              ...hydratedUser,
              id: migratedId,
              favorites: (hydratedUser.favorites || []).filter((id) => !priyaFavIds.has(id)),
              followingSellerIds: (hydratedUser.followingSellerIds || []).filter(
                (id) => id !== 'sel-ananya'
              ),
              addresses: (hydratedUser.addresses || []).filter((a) => !priyaAddrIds.has(a.id)),
              notifications:
                cleanedNotifs.length > 0
                  ? cleanedNotifs
                  : [
                      {
                        id: `nt-welcome-${slug}`,
                        title: 'Welcome to Rental Hub',
                        body: 'Explore verified outfits across India to save favourites and book your first rental.',
                        date: 'Just now',
                        read: false,
                      },
                    ],
              individualSellerId: ownInd?.id,
              shopSellerId: ownShp?.id,
            };
          } else {
            hydratedUser = {
              ...hydratedUser,
              individualSellerId:
                ind && ind.ownerUserId === hydratedUser.id ? ind.id : undefined,
              shopSellerId:
                shp && shp.ownerUserId === hydratedUser.id ? shp.id : undefined,
            };
          }
        }

        // One-time idempotent hydration for Sheetal's showcase outfits, high earnings, requests & messages
        const hasSheetalDresses = dresses.some((d) => d.id.startsWith('dr-sheetal-'));
        if (!hasSheetalDresses) {
          const existingSheetal = sellers.find(
            (s) => s.displayName.trim().toLowerCase() === 'sheetal'
          );
          const targetId = existingSheetal ? existingSheetal.id : SHEETAL_PROFILE_DATA.id;
          const targetName = existingSheetal ? existingSheetal.displayName : SHEETAL_PROFILE_DATA.displayName;
          const targetType = existingSheetal ? existingSheetal.type : SHEETAL_PROFILE_DATA.type;
          const targetPhone = existingSheetal ? existingSheetal.phone : SHEETAL_PROFILE_DATA.phone;
          const targetWhatsapp = existingSheetal ? existingSheetal.whatsapp : SHEETAL_PROFILE_DATA.whatsapp;

          if (existingSheetal) {
            sellers = sellers.map((s) =>
              s.id === existingSheetal.id
                ? {
                    ...s,
                    avatar: SHEETAL_PROFILE_DATA.avatar,
                    coverImage: SHEETAL_PROFILE_DATA.coverImage,
                    bio: s.bio || SHEETAL_PROFILE_DATA.bio,
                    verificationStatus: 'approved',
                    rating: SHEETAL_PROFILE_DATA.rating,
                    reviewCount: SHEETAL_PROFILE_DATA.reviewCount,
                    followers: Math.max(s.followers, SHEETAL_PROFILE_DATA.followers),
                    historicalGross: SHEETAL_PROFILE_DATA.historicalGross,
                    pendingClearance: SHEETAL_PROFILE_DATA.pendingClearance,
                    withdrawableSeed: SHEETAL_PROFILE_DATA.withdrawableSeed,
                    repeatRate: SHEETAL_PROFILE_DATA.repeatRate,
                    monthlyAnalytics: SHEETAL_PROFILE_DATA.monthlyAnalytics,
                    categoryAnalytics: SHEETAL_PROFILE_DATA.categoryAnalytics,
                    highlights: s.highlights.length > 0 ? s.highlights : SHEETAL_PROFILE_DATA.highlights,
                    posts: s.posts.length > 0 ? s.posts : SHEETAL_PROFILE_DATA.posts,
                    collections: s.collections.length > 0 ? s.collections : SHEETAL_PROFILE_DATA.collections,
                    reviews: s.reviews.length > 0 ? s.reviews : SHEETAL_PROFILE_DATA.reviews,
                  }
                : s
            );
          } else {
            sellers = [SHEETAL_PROFILE_DATA, ...sellers];
          }

          dresses = [
            ...SHEETAL_SEED_DRESSES.map((d) => ({
              ...d,
              sellerId: targetId,
              sellerType: targetType,
            })),
            ...dresses,
          ];

          const existingBookingIds = new Set(bookings.map((b) => b.id));
          bookings = [
            ...SHEETAL_SEED_BOOKINGS.filter((b) => !existingBookingIds.has(b.id)).map((b) => ({
              ...b,
              sellerId: targetId,
              sellerName: targetName,
              sellerType: targetType,
              sellerPhone: targetPhone,
              sellerWhatsapp: targetWhatsapp,
            })),
            ...bookings,
          ];

          const existingPayoutIds = new Set(payouts.map((p) => p.id));
          payouts = [
            ...SHEETAL_SEED_PAYOUTS.filter((p) => !existingPayoutIds.has(p.id)).map((p) => ({
              ...p,
              sellerId: targetId,
              sellerName: targetName,
            })),
            ...payouts,
          ];

          const existingConvIds = new Set(conversations.map((c) => c.id));
          conversations = [
            ...SHEETAL_SEED_CONVERSATIONS.filter((c) => !existingConvIds.has(c.id)).map((c) => ({
              ...c,
              sellerId: targetId,
            })),
            ...conversations,
          ];
        }

        return {
          user: hydratedUser,
          sellers,
          dresses,
          bookings,
          payouts,
          reports: parsed.reports ?? SEED_REPORTS,
          conversations,
          isAdmin: Boolean(parsed.isAdmin),
          location: parsed.location ?? DEFAULT_LOCATION,
          fitProfile: parsed.fitProfile ?? DEFAULT_FIT_PROFILE,
        };
      }
    }
  } catch {
    // ignore corrupt localStorage
  }
  return {
    user: null,
    sellers: SEED_SELLERS,
    dresses: SEED_DRESSES,
    bookings: SEED_BOOKINGS,
    payouts: SEED_PAYOUTS,
    reports: SEED_REPORTS,
    conversations: SEED_CONVERSATIONS,
    isAdmin: false,
    location: DEFAULT_LOCATION,
    fitProfile: DEFAULT_FIT_PROFILE,
  };
}

type AppContextValue = {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  route: RouteState;
  navigate: (next: RouteState) => void;
  goBack: () => void;
  canGoBack: boolean;
  fitProfile: FitProfile;
  saveFitProfile: (profile: FitProfile) => void;
  toasts: ToastItem[];
  pushToast: (message: string, tone?: ToastItem['tone']) => void;
  dismissToast: (id: string) => void;

  location: SelectedLocation;
  setCityLocation: (city: string, locality?: string) => void;
  requestGeoLocation: () => Promise<boolean>;

  user: UserAccount | null;
  isAdmin: boolean;
  sellers: SellerProfile[];
  dresses: DressListing[];
  bookings: Booking[];
  payouts: PayoutRecord[];
  reports: ReportItem[];
  conversations: ConversationThread[];
  messageModal: { sellerId: string; dressId?: string } | null;
  openMessageModal: (sellerId: string, dressId?: string) => void;
  closeMessageModal: () => void;
  sendDirectMessage: (input: {
    sellerId: string;
    text: string;
    senderRole: 'buyer' | 'seller';
    dressId?: string;
    conversationId?: string;
  }) => void;
  markConversationRead: (conversationId: string, role: 'buyer' | 'seller') => void;

  loginBuyer: (email: string, password: string) => { ok: boolean; error?: string };
  registerBuyer: (name: string, email: string, phone: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  loginAdmin: (email: string, password: string) => { ok: boolean; error?: string };
  logoutAdmin: () => void;

  toggleFavorite: (dressId: string) => void;
  toggleFollowSeller: (sellerId: string) => void;
  updateProfile: (
    patch: Partial<
      Pick<
        UserAccount,
        | 'name'
        | 'phone'
        | 'city'
        | 'avatar'
        | 'locality'
        | 'whatsapp'
        | 'bio'
        | 'dateOfBirth'
        | 'gender'
        | 'preferredSize'
        | 'instagramHandle'
        | 'emergencyContact'
        | 'stylePreferences'
      >
    >
  ) => void;
  addAddress: (addr: Omit<SavedAddress, 'id'>) => void;
  removeAddress: (id: string) => void;
  markNotificationsRead: () => void;

  activateSellerProfile: (
    type: SellerType,
    details: {
      displayName: string;
      handle: string;
      city: string;
      locality: string;
      phone: string;
      whatsapp?: string;
      bio?: string;
      avatar?: string;
      coverImage?: string;
      deliveryFee?: number;
      pickupHours?: string;
      upiId?: string;
      autoApprove?: boolean;
    },
    ownerOverride?: UserAccount
  ) => SellerProfile;
  updateSellerProfile: (sellerId: string, patch: Partial<SellerProfile>) => void;
  submitVerificationDocs: (sellerId: string, docType: string, docName: string) => void;

  saveDressListing: (listing: Omit<DressListing, 'id' | 'createdAt' | 'rating' | 'reviewCount' | 'reviews'> & { id?: string }) => DressListing;
  toggleDressArchive: (dressId: string) => void;
  toggleBlockedDate: (dressId: string, isoDate: string) => void;
  addSellerPost: (sellerId: string, post: Omit<SellerPost, 'id' | 'likes' | 'date'>) => void;
  addSellerHighlight: (sellerId: string, hl: Omit<StoryHighlight, 'id' | 'date'>) => void;
  replyToReview: (sellerId: string, reviewId: string, reply: string) => void;

  createBooking: (input: {
    dress: DressListing;
    seller: SellerProfile;
    startDate: string;
    endDate: string;
    days: number;
    packageLabel?: string;
    variantLabel?: string;
    fulfillmentMethod: FulfillmentMethod;
    deliveryAddress?: string;
    pickupSlot?: string;
    rentalAmount: number;
    securityDeposit: number;
    deliveryFee: number;
    discount: number;
    paymentOutcome?: 'paid' | 'pending' | 'failed';
    paymentMethod?: string;
    buyerName?: string;
    buyerPhone?: string;
    buyerEmail?: string;
    buyerLocation?: string;
    buyerIdType?: Booking['buyerIdType'];
    buyerIdNumber?: string;
    buyerIdProofName?: string;
    buyerIdProofImage?: string;
    buyerSelfieImage?: string;
    buyerVerifiedConsent?: boolean;
  }) => Booking;
  settleBookingPayment: (bookingId: string, outcome: 'paid' | 'pending' | 'failed', method: string) => void;
  updateBookingStatus: (bookingId: string, status: BookingStatus, note?: string) => void;
  requestCancellation: (bookingId: string, reason: string) => void;
  requestExtension: (bookingId: string, newEndDate: string) => void;
  addDressReview: (dressId: string, rating: number, comment: string) => void;

  requestPayout: (sellerId: string, amount: number, method: 'UPI' | 'Bank Transfer', destination: string) => { ok: boolean; error?: string };

  adminReviewVerification: (sellerId: string, status: VerificationStatus, note: string) => void;
  adminToggleListingVisibility: (dressId: string) => void;
  adminProcessPayout: (payoutId: string) => void;
  adminResolveReport: (reportId: string) => void;
  submitReport: (input: {
    subject: string;
    reporterName: string;
    targetName: string;
    reason: string;
  }) => ReportItem;
};

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [store, setStore] = useState<PersistedStore>(() => loadStore());
  const [route, setRoute] = useState<RouteState>(() => parseRouteFromLocation());
  const [historyStack, setHistoryStack] = useState<RouteState[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [messageModal, setMessageModal] = useState<{ sellerId: string; dressId?: string } | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('rh_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {}
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // ignore storage quota errors
    }
  }, [store]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('rh_theme', theme);
    } catch {}
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  const pushToast = useCallback((message: string, tone: ToastItem['tone'] = 'info') => {
    const id = generateId('T');
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const navigate = useCallback((next: RouteState) => {
    setRoute((current) => {
      setHistoryStack((h) => [...h.slice(-20), current]);
      return next;
    });
    const nextHash = routeToHash(next);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goBack = useCallback(() => {
    setHistoryStack((prev) => {
      if (prev.length > 0) {
        const target = prev[prev.length - 1];
        setRoute(target);
        const targetHash = routeToHash(target);
        if (window.location.hash !== targetHash) {
          window.location.hash = targetHash;
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return prev.slice(0, -1);
      }
      setRoute({ page: 'landing' });
      window.location.hash = '#/';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return prev;
    });
  }, []);

  const saveFitProfile = useCallback((profile: FitProfile) => {
    setStore((prev) => ({ ...prev, fitProfile: profile }));
    pushToast('Measurements saved to your fit profile', 'success');
  }, [pushToast]);

  useEffect(() => {
    const onHashChange = () => setRoute(parseRouteFromLocation());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Hidden keyboard shortcut Ctrl+Shift+A / Cmd+Shift+A for admin login
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        (e.key.toLowerCase() === 'a' || e.code === 'KeyA')
      ) {
        e.preventDefault();
        navigate({ page: 'admin-login' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate]);

  const setCityLocation = useCallback((city: string, locality?: string) => {
    const found = INDIAN_CITIES.find((c) => c.name === city) || INDIAN_CITIES[0];
    setStore((prev) => ({
      ...prev,
      location: {
        city: found.name,
        locality: locality || found.popularLocalities[0] || found.name,
        lat: found.lat,
        lng: found.lng,
        isGeoDetected: false,
      },
    }));
    pushToast(`Browsing outfits near ${locality || found.popularLocalities[0]}, ${found.name}`, 'info');
  }, [pushToast]);

  const requestGeoLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      pushToast('Location is unavailable in this browser. Select a city manually.', 'error');
      return false;
    }
    return new Promise<boolean>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          let nearest = INDIAN_CITIES[0];
          let minD = Infinity;
          INDIAN_CITIES.forEach((c) => {
            const d = Math.hypot(c.lat - latitude, c.lng - longitude);
            if (d < minD) {
              minD = d;
              nearest = c;
            }
          });
          setStore((prev) => ({
            ...prev,
            location: {
              city: nearest.name,
              locality: nearest.popularLocalities[0],
              lat: latitude,
              lng: longitude,
              isGeoDetected: true,
            },
          }));
          pushToast(`Location updated · prioritising sellers near ${nearest.name}`, 'success');
          resolve(true);
        },
        () => {
          pushToast('Location permission declined. You can choose any city manually.', 'info');
          resolve(false);
        },
        { timeout: 6000 }
      );
    });
  }, [pushToast]);

  const loginBuyer = useCallback((email: string, password: string) => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@')) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (password.trim().length < 4) {
      return { ok: false, error: 'Password must be at least 4 characters.' };
    }
    setStore((prev) => {
      const existing = prev.user;
      if (existing && existing.email.toLowerCase() === trimmed) {
        return { ...prev, user: existing };
      }

      if (trimmed === 'priya@example.in') {
        return { ...prev, user: { ...SEED_BUYER } };
      }

      const slug = trimmed.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'user';
      const userId = `usr-${slug}`;
      const derivedName = trimmed
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase());
      const ownInd = prev.sellers.find((s) => s.ownerUserId === userId && s.type === 'individual');
      const ownShp = prev.sellers.find((s) => s.ownerUserId === userId && s.type === 'shop');

      const freshUser: UserAccount = {
        id: userId,
        name: derivedName,
        email: trimmed,
        phone: '',
        avatar: IMAGES.ivorySaree,
        city: prev.location.city,
        favorites: [],
        followingSellerIds: [],
        addresses: [],
        notifications: [
          {
            id: generateId('NT'),
            title: 'Welcome to Rental Hub',
            body: 'Explore verified outfits across India to save favourites and book your first rental.',
            date: 'Just now',
            read: false,
          },
        ],
        individualSellerId: ownInd?.id,
        shopSellerId: ownShp?.id,
      };
      return { ...prev, user: freshUser };
    });
    pushToast('Signed in to your Rental Hub account', 'success');
    return { ok: true };
  }, [pushToast]);

  const registerBuyer = useCallback((name: string, email: string, phone: string, password: string) => {
    if (!name.trim()) return { ok: false, error: 'Please enter your full name.' };
    if (!email.includes('@')) return { ok: false, error: 'Enter a valid email address.' };
    if (password.length < 6) return { ok: false, error: 'Use at least 6 characters for your password.' };

    const newUser: UserAccount = {
      id: generateId('USR'),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim() || '+919800000000',
      avatar: IMAGES.ivorySaree,
      city: store.location.city,
      favorites: [],
      followingSellerIds: [],
      addresses: [],
      notifications: [
        {
          id: generateId('NT'),
          title: 'Welcome to Rental Hub',
          body: 'Explore verified outfits across India or activate Seller Studio anytime from your account.',
          date: 'Just now',
          read: false,
        },
      ],
    };
    setStore((prev) => ({ ...prev, user: newUser }));
    pushToast('Account created! You can activate Seller Studio anytime.', 'success');
    return { ok: true };
  }, [pushToast, store.location.city]);

  const logout = useCallback(() => {
    setStore((prev) => ({ ...prev, user: null }));
    pushToast('Signed out', 'info');
    navigate({ page: 'landing' });
  }, [navigate, pushToast]);

  const loginAdmin = useCallback((email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail === 'admin@rentalhub.in' && password === 'Admin@2026') {
      setStore((prev) => ({ ...prev, isAdmin: true }));
      pushToast('Admin session verified', 'success');
      return { ok: true };
    }
    return { ok: false, error: 'Invalid administrator credentials.' };
  }, [pushToast]);

  const logoutAdmin = useCallback(() => {
    setStore((prev) => ({ ...prev, isAdmin: false }));
    pushToast('Signed out of admin console', 'info');
    navigate({ page: 'landing' });
  }, [navigate, pushToast]);

  const toggleFavorite = useCallback((dressId: string) => {
    if (!store.user) {
      pushToast('Sign in to save outfits to your favorites.', 'info');
      navigate({ page: 'login' });
      return;
    }
    setStore((prev) => {
      if (!prev.user) return prev;
      const exists = prev.user.favorites.includes(dressId);
      const favorites = exists
        ? prev.user.favorites.filter((id) => id !== dressId)
        : [...prev.user.favorites, dressId];
      return { ...prev, user: { ...prev.user, favorites } };
    });
  }, [navigate, pushToast, store.user]);

  const toggleFollowSeller = useCallback((sellerId: string) => {
    if (!store.user) {
      pushToast('Sign in to follow sellers.', 'info');
      navigate({ page: 'login' });
      return;
    }
    setStore((prev) => {
      if (!prev.user) return prev;
      const exists = prev.user.followingSellerIds.includes(sellerId);
      const followingSellerIds = exists
        ? prev.user.followingSellerIds.filter((id) => id !== sellerId)
        : [...prev.user.followingSellerIds, sellerId];
      const sellers = prev.sellers.map((s) =>
        s.id === sellerId
          ? { ...s, followers: Math.max(0, s.followers + (exists ? -1 : 1)) }
          : s
      );
      return { ...prev, sellers, user: { ...prev.user, followingSellerIds } };
    });
  }, [navigate, pushToast, store.user]);

  const updateProfile = useCallback(
    (
      patch: Partial<
        Pick<
          UserAccount,
          | 'name'
          | 'phone'
          | 'city'
          | 'avatar'
          | 'locality'
          | 'whatsapp'
          | 'bio'
          | 'dateOfBirth'
          | 'gender'
          | 'preferredSize'
          | 'instagramHandle'
          | 'emergencyContact'
          | 'stylePreferences'
        >
      >
    ) => {
      setStore((prev) => {
        if (!prev.user) return prev;
        return { ...prev, user: { ...prev.user, ...patch } };
      });
      pushToast('Profile updated', 'success');
    },
    [pushToast]
  );

  const addAddress = useCallback((addr: Omit<SavedAddress, 'id'>) => {
    setStore((prev) => {
      if (!prev.user) return prev;
      return {
        ...prev,
        user: {
          ...prev.user,
          addresses: [{ ...addr, id: generateId('ADDR') }, ...prev.user.addresses],
        },
      };
    });
    pushToast('Address saved', 'success');
  }, [pushToast]);

  const removeAddress = useCallback((id: string) => {
    setStore((prev) => {
      if (!prev.user) return prev;
      return {
        ...prev,
        user: { ...prev.user, addresses: prev.user.addresses.filter((a) => a.id !== id) },
      };
    });
  }, []);

  const markNotificationsRead = useCallback(() => {
    setStore((prev) => {
      if (!prev.user) return prev;
      return {
        ...prev,
        user: {
          ...prev.user,
          notifications: prev.user.notifications.map((n) => ({ ...n, read: true })),
        },
      };
    });
  }, []);

  const activateSellerProfile = useCallback(
    (
      type: SellerType,
      details: {
        displayName: string;
        handle: string;
        city: string;
        locality: string;
        phone: string;
        whatsapp?: string;
        bio?: string;
        avatar?: string;
        coverImage?: string;
        deliveryFee?: number;
        pickupHours?: string;
        upiId?: string;
        autoApprove?: boolean;
      },
      ownerOverride?: UserAccount
    ): SellerProfile => {
      const id = generateId(type === 'individual' ? 'SEL' : 'SHP');
      const slugBase = details.displayName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || id.toLowerCase();
      const slug = `${slugBase}-${id.slice(-4).toLowerCase()}`;
      const cityObj = INDIAN_CITIES.find((c) => c.name === details.city) || INDIAN_CITIES[0];
      const ownerId = ownerOverride?.id || store.user?.id || 'usr-local';
      const cleanWa = (details.whatsapp || details.phone).replace(/\D/g, '');
      const cleanHandle = details.handle.trim()
        ? details.handle.trim().startsWith('@')
          ? details.handle.trim()
          : `@${details.handle.trim()}`
        : `@${slugBase.replace(/-/g, '.')}`;

      const newProfile: SellerProfile = {
        id,
        ownerUserId: ownerId,
        type,
        slug,
        displayName: details.displayName.trim(),
        handle: cleanHandle,
        bio:
          details.bio?.trim() ||
          (type === 'individual'
            ? 'Personal wardrobe now open for rentals on Rental Hub. Direct Call & WhatsApp for fitting notes.'
            : 'Boutique fashion rental studio offering multi-size outfits.'),
        avatar: details.avatar || (type === 'individual' ? IMAGES.sageAnarkali : IMAGES.shopAtelier),
        coverImage: details.coverImage || (type === 'individual' ? IMAGES.ivorySaree : IMAGES.shopAtelier),
        city: cityObj.name,
        locality: details.locality?.trim() || cityObj.popularLocalities[0],
        lat: cityObj.lat,
        lng: cityObj.lng,
        phone: details.phone.trim() || '+919800000000',
        whatsapp: cleanWa || '919800000000',
        verificationStatus: details.autoApprove === false ? 'unverified' : 'approved',
        rating: 5.0,
        reviewCount: 0,
        followers: 1,
        following: 0,
        responseTime: type === 'individual' ? 'Usually replies in 25 mins' : 'Instant booking enabled',
        supportsDelivery: true,
        supportsPickup: true,
        deliveryFee: typeof details.deliveryFee === 'number' ? details.deliveryFee : 200,
        pickupHours: details.pickupHours?.trim() || '11:00 AM – 7:30 PM',
        upiId: details.upiId?.trim() || undefined,
        highlights: [],
        posts: [],
        collections: [],
        reviews: [],
        joinedDate: todayIso(),
        historicalGross: 0,
        pendingClearance: 0,
        withdrawableSeed: 0,
        repeatRate: 0,
        monthlyAnalytics: [
          { month: 'Jul', revenue: 0, bookings: 0, fee: 0 },
          { month: 'Aug', revenue: 0, bookings: 0, fee: 0 },
          { month: 'Sep', revenue: 0, bookings: 0, fee: 0 },
          { month: 'Oct', revenue: 0, bookings: 0, fee: 0 },
          { month: 'Nov', revenue: 0, bookings: 0, fee: 0 },
          { month: 'Dec', revenue: 0, bookings: 0, fee: 0 },
        ],
        categoryAnalytics: [],
      };

      setStore((prev) => {
        const baseUser = ownerOverride || prev.user;
        return {
          ...prev,
          sellers: [newProfile, ...prev.sellers],
          user: baseUser
            ? {
                ...baseUser,
                individualSellerId: type === 'individual' ? id : baseUser.individualSellerId,
                shopSellerId: type === 'shop' ? id : baseUser.shopSellerId,
              }
            : prev.user,
        };
      });
      pushToast(
        type === 'individual'
          ? `${details.displayName.trim()} is now live in Personal Sellers & Home!`
          : `${details.displayName.trim()} is now live in Rental Shops & Lookbooks!`,
        'success'
      );
      return newProfile;
    },
    [pushToast, store.user?.id]
  );

  const updateSellerProfile = useCallback((sellerId: string, patch: Partial<SellerProfile>) => {
    setStore((prev) => {
      const target = prev.sellers.find((s) => s.id === sellerId);
      let nextUser = prev.user;
      if (target && patch.type && patch.type !== target.type && prev.user && target.ownerUserId === prev.user.id) {
        nextUser = {
          ...prev.user,
          individualSellerId:
            patch.type === 'individual'
              ? sellerId
              : prev.user.individualSellerId === sellerId
                ? undefined
                : prev.user.individualSellerId,
          shopSellerId:
            patch.type === 'shop'
              ? sellerId
              : prev.user.shopSellerId === sellerId
                ? undefined
                : prev.user.shopSellerId,
        };
      }
      return {
        ...prev,
        sellers: prev.sellers.map((s) => (s.id === sellerId ? { ...s, ...patch } : s)),
        user: nextUser,
      };
    });
    pushToast('Storefront details updated', 'success');
  }, [pushToast]);

  const submitVerificationDocs = useCallback((sellerId: string, docType: string, docName: string) => {
    setStore((prev) => ({
      ...prev,
      sellers: prev.sellers.map((s) =>
        s.id === sellerId
          ? {
              ...s,
              verificationStatus: 'pending',
              submittedDocType: docType,
              submittedDocName: docName,
              verificationNote: 'Submitted for admin review (demo queue).',
            }
          : s
      ),
    }));
    pushToast('Verification documents submitted for review', 'success');
  }, [pushToast]);

  const saveDressListing = useCallback(
    (
      listing: Omit<DressListing, 'id' | 'createdAt' | 'rating' | 'reviewCount' | 'reviews'> & {
        id?: string;
      }
    ): DressListing => {
      if (listing.id) {
        let updated: DressListing | null = null;
        setStore((prev) => ({
          ...prev,
          dresses: prev.dresses.map((d) => {
            if (d.id === listing.id) {
              updated = { ...d, ...listing };
              return updated;
            }
            return d;
          }),
        }));
        pushToast('Listing updated', 'success');
        return (updated || { ...listing, id: listing.id, createdAt: todayIso(), rating: 5, reviewCount: 0, reviews: [] }) as DressListing;
      }
      const created: DressListing = {
        ...listing,
        id: generateId('DR'),
        createdAt: new Date().toISOString(),
        rating: 5.0,
        reviewCount: 0,
        reviews: [],
      };
      setStore((prev) => ({ ...prev, dresses: [created, ...prev.dresses] }));
      pushToast('New dress listing added to your storefront', 'success');
      return created;
    },
    [pushToast]
  );

  const toggleDressArchive = useCallback((dressId: string) => {
    setStore((prev) => ({
      ...prev,
      dresses: prev.dresses.map((d) =>
        d.id === dressId ? { ...d, status: d.status === 'active' ? 'archived' : 'active' } : d
      ),
    }));
  }, []);

  const toggleBlockedDate = useCallback((dressId: string, isoDate: string) => {
    setStore((prev) => ({
      ...prev,
      dresses: prev.dresses.map((d) => {
        if (d.id !== dressId) return d;
        const exists = d.blockedDates.includes(isoDate);
        return {
          ...d,
          blockedDates: exists
            ? d.blockedDates.filter((x) => x !== isoDate)
            : [...d.blockedDates, isoDate].sort(),
        };
      }),
    }));
  }, []);

  const addSellerPost = useCallback((sellerId: string, post: Omit<SellerPost, 'id' | 'likes' | 'date'>) => {
    const newPost: SellerPost = {
      ...post,
      id: generateId('POST'),
      likes: 1,
      date: 'Just now',
    };
    setStore((prev) => ({
      ...prev,
      sellers: prev.sellers.map((s) =>
        s.id === sellerId ? { ...s, posts: [newPost, ...s.posts] } : s
      ),
    }));
    pushToast('Published to your Instagram-style storefront!', 'success');
  }, [pushToast]);

  const addSellerHighlight = useCallback((sellerId: string, hl: Omit<StoryHighlight, 'id' | 'date'>) => {
    const newHl: StoryHighlight = {
      ...hl,
      id: generateId('HL'),
      date: 'Just now',
    };
    setStore((prev) => ({
      ...prev,
      sellers: prev.sellers.map((s) =>
        s.id === sellerId ? { ...s, highlights: [newHl, ...s.highlights] } : s
      ),
    }));
    pushToast('Story highlight added', 'success');
  }, [pushToast]);

  const replyToReview = useCallback((sellerId: string, reviewId: string, reply: string) => {
    setStore((prev) => ({
      ...prev,
      sellers: prev.sellers.map((s) =>
        s.id === sellerId
          ? {
              ...s,
              reviews: s.reviews.map((r) => (r.id === reviewId ? { ...r, sellerReply: reply } : r)),
            }
          : s
      ),
    }));
    pushToast('Reply posted', 'success');
  }, [pushToast]);

  const createBooking = useCallback(
    (input: {
      dress: DressListing;
      seller: SellerProfile;
      startDate: string;
      endDate: string;
      days: number;
      packageLabel?: string;
      variantLabel?: string;
      fulfillmentMethod: FulfillmentMethod;
      deliveryAddress?: string;
      pickupSlot?: string;
      rentalAmount: number;
      securityDeposit: number;
      deliveryFee: number;
      discount: number;
      paymentOutcome?: 'paid' | 'pending' | 'failed';
      paymentMethod?: string;
      buyerName?: string;
      buyerPhone?: string;
      buyerEmail?: string;
      buyerLocation?: string;
      buyerIdType?: Booking['buyerIdType'];
      buyerIdNumber?: string;
      buyerIdProofName?: string;
      buyerIdProofImage?: string;
      buyerSelfieImage?: string;
      buyerVerifiedConsent?: boolean;
    }): Booking => {
      const isShop = input.seller.type === 'shop';
      const platformFee = Math.round(input.rentalAmount * 0.1);
      const totalPayable = Math.max(
        0,
        input.rentalAmount + input.securityDeposit + input.deliveryFee - input.discount
      );
      const nowLabel = new Date().toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });

      let status: BookingStatus = 'requested';
      let paymentStatus: Booking['paymentStatus'] = 'unpaid';
      let depositStatus: Booking['depositStatus'] = 'not_charged';
      const timeline = [
        {
          label: isShop ? 'Instant booking initiated' : 'Booking request submitted',
          timestamp: nowLabel,
          detail: isShop
            ? `${input.variantLabel || 'Selected size'} reserved for demo checkout`
            : `Sent to ${input.seller.displayName} for date approval`,
        },
      ];

      if (isShop && input.paymentOutcome) {
        if (input.paymentOutcome === 'paid') {
          status = 'confirmed';
          paymentStatus = 'paid';
          depositStatus = 'held';
          timeline.push({
            label: 'Payment verified (Demo)',
            timestamp: nowLabel,
            detail: `₹${totalPayable.toLocaleString('en-IN')} simulated via ${input.paymentMethod || 'UPI'}`,
          });
        } else if (input.paymentOutcome === 'pending') {
          status = 'payment_pending';
          paymentStatus = 'pending';
          timeline.push({
            label: 'Payment verification pending (Demo)',
            timestamp: nowLabel,
            detail: 'Awaiting simulated bank confirmation',
          });
        } else {
          status = 'payment_pending';
          paymentStatus = 'failed';
          timeline.push({
            label: 'Payment failed (Demo)',
            timestamp: nowLabel,
            detail: 'Retry checkout from your bookings dashboard',
          });
        }
      }

      const booking: Booking = {
        id: generateId('RH'),
        dressId: input.dress.id,
        dressTitle: input.dress.title,
        dressImage: input.dress.images[0] || IMAGES.heroLehenga,
        sellerId: input.seller.id,
        sellerName: input.seller.displayName,
        sellerType: input.seller.type,
        sellerPhone: input.seller.phone,
        sellerWhatsapp: input.seller.whatsapp,
        buyerId: store.user?.id || 'usr-guest',
        buyerName: input.buyerName?.trim() || store.user?.name || 'Guest Renter',
        buyerPhone: input.buyerPhone?.trim() || store.user?.phone || '+919820000000',
        buyerEmail: input.buyerEmail?.trim() || store.user?.email,
        buyerLocation: input.buyerLocation?.trim() || input.deliveryAddress?.trim() || store.user?.city,
        buyerIdType: input.buyerIdType,
        buyerIdNumber: input.buyerIdNumber?.trim(),
        buyerIdProofName: input.buyerIdProofName?.trim(),
        buyerIdProofImage: input.buyerIdProofImage,
        buyerSelfieImage: input.buyerSelfieImage,
        buyerVerifiedConsent: input.buyerVerifiedConsent,
        startDate: input.startDate || todayIso(),
        endDate: input.endDate || addDaysIso(todayIso(), input.days - 1),
        days: input.days,
        packageLabel: input.packageLabel,
        variantLabel: input.variantLabel,
        fulfillmentMethod: input.fulfillmentMethod,
        deliveryAddress: input.deliveryAddress,
        pickupSlot: input.pickupSlot,
        rentalAmount: input.rentalAmount,
        securityDeposit: input.securityDeposit,
        deliveryFee: input.deliveryFee,
        discount: input.discount,
        platformFee,
        totalPayable,
        paymentStatus,
        paymentMethod: input.paymentMethod ? `${input.paymentMethod} (Demo)` : undefined,
        paymentRef: input.paymentOutcome ? `DEMO-${Math.floor(100000 + Math.random() * 899999)}` : undefined,
        depositStatus,
        status,
        otpCode: generateOtp(),
        createdAt: todayIso(),
        timeline,
      };

      setStore((prev) => ({
        ...prev,
        bookings: [booking, ...prev.bookings],
        user: prev.user
          ? {
              ...prev.user,
              notifications: [
                {
                  id: generateId('NT'),
                  title: isShop
                    ? `Instant booking ${booking.id} (${paymentStatus})`
                    : `Request sent for ${input.dress.title}`,
                  body: isShop
                    ? `Demo payment state: ${paymentStatus}. Track status in your dashboard.`
                    : `Waiting for ${input.seller.displayName} to approve your dates.`,
                  date: 'Just now',
                  read: false,
                  link: 'bookings',
                },
                ...prev.user.notifications,
              ],
            }
          : null,
      }));
      return booking;
    },
    [store.user]
  );

  const settleBookingPayment = useCallback(
    (bookingId: string, outcome: 'paid' | 'pending' | 'failed', method: string) => {
      const nowLabel = new Date().toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
      setStore((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) => {
          if (b.id !== bookingId) return b;
          const nextStatus: BookingStatus =
            outcome === 'paid' ? 'confirmed' : 'payment_pending';
          return {
            ...b,
            status: nextStatus,
            paymentStatus: outcome,
            depositStatus: outcome === 'paid' ? 'held' : 'not_charged',
            paymentMethod: `${method} (Demo)`,
            paymentRef: `DEMO-${Math.floor(100000 + Math.random() * 899999)}`,
            timeline: [
              ...b.timeline,
              {
                label:
                  outcome === 'paid'
                    ? 'Payment verified (Demo)'
                    : outcome === 'pending'
                    ? 'Payment pending (Demo)'
                    : 'Payment failed (Demo)',
                timestamp: nowLabel,
                detail: `Simulated ${method} transaction`,
              },
            ],
          };
        }),
      }));
      pushToast(
        outcome === 'paid'
          ? 'Demo payment successful! Booking confirmed.'
          : outcome === 'pending'
          ? 'Payment marked pending verification (Demo).'
          : 'Simulated payment failed. You can retry anytime.',
        outcome === 'paid' ? 'success' : outcome === 'failed' ? 'error' : 'info'
      );
    },
    [pushToast]
  );

  const updateBookingStatus = useCallback((bookingId: string, status: BookingStatus, note?: string) => {
    const nowLabel = new Date().toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
    setStore((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => {
        if (b.id !== bookingId) return b;
        return {
          ...b,
          status,
          depositStatus: status === 'returned' ? 'refunded_demo' : b.depositStatus,
          returnNote: note || b.returnNote,
          timeline: [
            ...b.timeline,
            {
              label: status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
              timestamp: nowLabel,
              detail: note || `Status updated to ${status.replace(/_/g, ' ')}`,
            },
          ],
        };
      }),
    }));
    pushToast(`Booking ${bookingId} updated to ${status.replace(/_/g, ' ')}`, 'success');
  }, [pushToast]);

  const requestCancellation = useCallback((bookingId: string, _reason: string) => {
    setStore((prev) => ({
      ...prev,
      bookings: prev.bookings.filter((b) => b.id !== bookingId),
    }));
    pushToast(`Booking ${bookingId} cancelled and removed from your list.`, 'info');
  }, [pushToast]);

  const requestExtension = useCallback((bookingId: string, newEndDate: string) => {
    setStore((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId ? { ...b, extensionRequested: newEndDate } : b
      ),
    }));
    pushToast('Extension request sent to seller', 'success');
  }, [pushToast]);

  const addDressReview = useCallback((dressId: string, rating: number, comment: string) => {
    const author = store.user?.name || 'Verified Renter';
    const rev = {
      id: generateId('REV'),
      authorName: author,
      rating,
      date: todayIso(),
      comment,
    };
    setStore((prev) => ({
      ...prev,
      dresses: prev.dresses.map((d) =>
        d.id === dressId
          ? {
              ...d,
              reviewCount: d.reviewCount + 1,
              rating: Math.round(((d.rating * d.reviewCount + rating) / (d.reviewCount + 1)) * 10) / 10,
              reviews: [rev, ...d.reviews],
            }
          : d
      ),
    }));
    pushToast('Thank you for reviewing!', 'success');
  }, [pushToast, store.user?.name]);

  const requestPayout = useCallback(
    (sellerId: string, amount: number, method: 'UPI' | 'Bank Transfer', destination: string) => {
      if (!Number.isFinite(amount) || amount < 500) {
        return { ok: false, error: 'Minimum payout request is ₹500.' };
      }
      if (!destination.trim()) {
        return { ok: false, error: `Please enter a valid ${method} destination.` };
      }
      const seller = store.sellers.find((s) => s.id === sellerId);
      const record: PayoutRecord = {
        id: generateId('PO'),
        sellerId,
        sellerName: seller?.displayName || 'Seller',
        amount: Math.round(amount),
        method,
        destination: destination.trim(),
        status: 'pending',
        requestedAt: todayIso(),
        reference: `DEMO-${generateId('REF')}`,
      };
      setStore((prev) => ({ ...prev, payouts: [record, ...prev.payouts] }));
      pushToast(`Demo payout request of ₹${amount.toLocaleString('en-IN')} submitted`, 'success');
      return { ok: true };
    },
    [pushToast, store.sellers]
  );

  const adminReviewVerification = useCallback(
    (sellerId: string, status: VerificationStatus, note: string) => {
      const cleanNote = note.trim();
      setStore((prev) => {
        const target = prev.sellers.find((s) => s.id === sellerId);
        const nextSellers = prev.sellers.map((s) =>
          s.id === sellerId
            ? {
                ...s,
                verificationStatus: status,
                verificationNote: cleanNote,
                rejectedAt: status === 'rejected' ? todayIso() : undefined,
              }
            : s
        );

        let nextUser = prev.user;
        if (
          target &&
          prev.user &&
          (target.ownerUserId === prev.user.id ||
            prev.user.individualSellerId === target.id ||
            prev.user.shopSellerId === target.id)
        ) {
          const notifTitle =
            status === 'rejected'
              ? `Seller profile rejected · ${target.displayName}`
              : status === 'resubmit'
              ? `Verification resubmission requested · ${target.displayName}`
              : `Seller profile approved · ${target.displayName}`;
          const notifBody =
            status === 'rejected'
              ? `Your seller profile was rejected by Admin.${cleanNote ? ` Reason: ${cleanNote}` : ''} Open Seller Studio to review and resubmit documents.`
              : status === 'resubmit'
              ? `Admin requested updated documents.${cleanNote ? ` Note: ${cleanNote}` : ''}`
              : `Your seller profile is now verified.${cleanNote ? ` Note: ${cleanNote}` : ''}`;

          nextUser = {
            ...prev.user,
            notifications: [
              {
                id: generateId('NT'),
                title: notifTitle,
                body: notifBody,
                date: 'Just now',
                read: false,
                link: 'seller-studio',
              },
              ...prev.user.notifications,
            ],
          };
        }

        return {
          ...prev,
          sellers: nextSellers,
          user: nextUser,
        };
      });
      if (status === 'rejected') {
        pushToast('Moved to Rejected Profiles & seller notified', 'info');
      } else {
        pushToast(`Seller verification marked ${status} & seller notified`, 'success');
      }
    },
    [pushToast]
  );

  const adminToggleListingVisibility = useCallback((dressId: string) => {
    setStore((prev) => ({
      ...prev,
      dresses: prev.dresses.map((d) =>
        d.id === dressId ? { ...d, status: d.status === 'hidden' ? 'active' : 'hidden' } : d
      ),
    }));
    pushToast('Listing visibility updated', 'info');
  }, [pushToast]);

  const adminProcessPayout = useCallback((payoutId: string) => {
    setStore((prev) => ({
      ...prev,
      payouts: prev.payouts.map((p) =>
        p.id === payoutId ? { ...p, status: 'processed', processedAt: todayIso() } : p
      ),
    }));
    pushToast('Demo payout marked as processed', 'success');
  }, [pushToast]);

  const adminResolveReport = useCallback((reportId: string) => {
    setStore((prev) => ({
      ...prev,
      reports: prev.reports.map((r) => (r.id === reportId ? { ...r, status: 'resolved' } : r)),
    }));
    pushToast('Report marked resolved', 'success');
  }, [pushToast]);

  const openMessageModal = useCallback((sellerId: string, dressId?: string) => {
    setMessageModal({ sellerId, dressId });
  }, []);

  const closeMessageModal = useCallback(() => {
    setMessageModal(null);
  }, []);

  const markConversationRead = useCallback((conversationId: string, role: 'buyer' | 'seller') => {
    setStore((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              unreadByBuyer: role === 'buyer' ? 0 : c.unreadByBuyer,
              unreadBySeller: role === 'seller' ? 0 : c.unreadBySeller,
            }
          : c
      ),
    }));
  }, []);

  const sendDirectMessage = useCallback(
    (input: {
      sellerId: string;
      text: string;
      senderRole: 'buyer' | 'seller';
      dressId?: string;
      conversationId?: string;
    }) => {
      const trimmed = input.text.trim();
      if (!trimmed) return;
      const sellerObj = store.sellers.find((s) => s.id === input.sellerId);
      const dressObj = input.dressId ? store.dresses.find((d) => d.id === input.dressId) : undefined;
      const buyerId = store.user?.id || 'usr-guest';
      const buyerName = store.user?.name || 'Guest Renter';
      const timeLabel = new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      });

      const newMsg: DirectMessage = {
        id: generateId('MSG'),
        senderRole: input.senderRole,
        senderName:
          input.senderRole === 'seller'
            ? sellerObj?.displayName || 'Seller'
            : buyerName,
        text: trimmed,
        timestamp: timeLabel,
        dressId: dressObj?.id,
        dressTitle: dressObj?.title,
      };

      setStore((prev) => {
        const existingIdx = prev.conversations.findIndex((c) =>
          input.conversationId
            ? c.id === input.conversationId
            : c.sellerId === input.sellerId && c.buyerId === buyerId
        );

        let nextConvs: ConversationThread[];
        if (existingIdx >= 0) {
          nextConvs = prev.conversations.map((c, i) =>
            i === existingIdx
              ? {
                  ...c,
                  updatedAt: 'Just now',
                  dressId: dressObj?.id || c.dressId,
                  dressTitle: dressObj?.title || c.dressTitle,
                  dressImage: dressObj?.images[0] || c.dressImage,
                  unreadBySeller:
                    input.senderRole === 'buyer' ? c.unreadBySeller + 1 : 0,
                  unreadByBuyer:
                    input.senderRole === 'seller' ? c.unreadByBuyer + 1 : 0,
                  messages: [...c.messages, newMsg],
                }
              : c
          );
          // Move active conversation to top
          const [moved] = nextConvs.splice(existingIdx, 1);
          nextConvs.unshift(moved);
        } else {
          const created: ConversationThread = {
            id: generateId('CONV'),
            sellerId: input.sellerId,
            buyerId,
            buyerName,
            buyerAvatar: prev.user?.avatar || IMAGES.ivorySaree,
            dressId: dressObj?.id,
            dressTitle: dressObj?.title,
            dressImage: dressObj?.images[0],
            unreadByBuyer: input.senderRole === 'seller' ? 1 : 0,
            unreadBySeller: input.senderRole === 'buyer' ? 1 : 0,
            updatedAt: 'Just now',
            messages: [newMsg],
          };
          nextConvs = [created, ...prev.conversations];
        }

        return {
          ...prev,
          conversations: nextConvs,
        };
      });

      if (input.senderRole === 'buyer') {
        pushToast(`Message sent to ${sellerObj?.displayName || 'seller'}`, 'success');
      }
    },
    [pushToast, store.dresses, store.sellers, store.user?.id, store.user?.name]
  );

  const submitReport = useCallback(
    (input: { subject: string; reporterName: string; targetName: string; reason: string }): ReportItem => {
      const item: ReportItem = {
        id: generateId('REP'),
        subject: input.subject.trim() || 'Rental issue complaint',
        reporterName: input.reporterName.trim() || store.user?.name || 'Customer',
        targetName: input.targetName.trim() || 'General / Platform',
        reason: input.reason.trim(),
        status: 'open',
        createdAt: todayIso(),
      };
      setStore((prev) => ({ ...prev, reports: [item, ...prev.reports] }));
      pushToast(`Complaint ${item.id} sent for admin review`, 'success');
      return item;
    },
    [pushToast, store.user?.name]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      theme,
      toggleTheme,
      route,
      navigate,
      goBack,
      canGoBack: historyStack.length > 0,
      fitProfile: store.fitProfile,
      saveFitProfile,
      toasts,
      pushToast,
      dismissToast,
      location: store.location,
      setCityLocation,
      requestGeoLocation,
      user: store.user,
      isAdmin: store.isAdmin,
      sellers: store.sellers,
      dresses: store.dresses,
      bookings: store.bookings,
      payouts: store.payouts,
      reports: store.reports,
      conversations: store.conversations,
      messageModal,
      openMessageModal,
      closeMessageModal,
      sendDirectMessage,
      markConversationRead,
      loginBuyer,
      registerBuyer,
      logout,
      loginAdmin,
      logoutAdmin,
      toggleFavorite,
      toggleFollowSeller,
      updateProfile,
      addAddress,
      removeAddress,
      markNotificationsRead,
      activateSellerProfile,
      updateSellerProfile,
      submitVerificationDocs,
      saveDressListing,
      toggleDressArchive,
      toggleBlockedDate,
      addSellerPost,
      addSellerHighlight,
      replyToReview,
      createBooking,
      settleBookingPayment,
      updateBookingStatus,
      requestCancellation,
      requestExtension,
      addDressReview,
      requestPayout,
      adminReviewVerification,
      adminToggleListingVisibility,
      adminProcessPayout,
      adminResolveReport,
      submitReport,
    }),
    [
      theme,
      toggleTheme,
      route,
      navigate,
      goBack,
      historyStack.length,
      saveFitProfile,
      toasts,
      pushToast,
      dismissToast,
      store,
      setCityLocation,
      requestGeoLocation,
      loginBuyer,
      registerBuyer,
      logout,
      loginAdmin,
      logoutAdmin,
      toggleFavorite,
      toggleFollowSeller,
      updateProfile,
      addAddress,
      removeAddress,
      markNotificationsRead,
      activateSellerProfile,
      updateSellerProfile,
      submitVerificationDocs,
      saveDressListing,
      toggleDressArchive,
      toggleBlockedDate,
      addSellerPost,
      addSellerHighlight,
      replyToReview,
      createBooking,
      settleBookingPayment,
      updateBookingStatus,
      requestCancellation,
      requestExtension,
      addDressReview,
      requestPayout,
      adminReviewVerification,
      adminToggleListingVisibility,
      adminProcessPayout,
      adminResolveReport,
      messageModal,
      openMessageModal,
      closeMessageModal,
      sendDirectMessage,
      markConversationRead,
      submitReport,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
