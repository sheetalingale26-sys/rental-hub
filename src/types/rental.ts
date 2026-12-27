export type SellerType = 'individual' | 'shop';

export type VerificationStatus = 'unverified' | 'pending' | 'approved' | 'rejected' | 'resubmit';

export type BookingStatus =
  | 'requested'
  | 'approved'
  | 'rejected'
  | 'payment_pending'
  | 'confirmed'
  | 'dispatched'
  | 'ready_for_pickup'
  | 'delivered'
  | 'picked_up'
  | 'return_scheduled'
  | 'returned'
  | 'cancelled';

export type FulfillmentMethod = 'delivery' | 'pickup';

export type BuiltInDressCategory =
  | 'Lehenga'
  | 'Saree'
  | 'Gown'
  | 'Anarkali'
  | 'Indo-Western'
  | 'Cocktail'
  | 'Men Collection'
  | 'Sherwani'
  | 'Kurta'
  | 'Kurta Pajama'
  | 'Bandhgala'
  | 'Nehru Jacket';

export type DressCategory = BuiltInDressCategory | (string & {});

export type RentalPackage = {
  id: string;
  label: string;
  days: number;
  price: number;
};

export type DressVariant = {
  id: string;
  size: string;
  color: string;
  stock: number;
};

export type SellerReview = {
  id: string;
  authorName: string;
  rating: number;
  date: string;
  comment: string;
  dressTitle?: string;
  sellerReply?: string;
};

export type StoryHighlight = {
  id: string;
  title: string;
  coverImage: string;
  caption: string;
  date: string;
};

export type SellerPost = {
  id: string;
  image: string;
  caption: string;
  likes: number;
  date: string;
  linkedDressId?: string;
  tag?: string;
};

export type SellerCollection = {
  id: string;
  title: string;
  subtitle: string;
  coverImage: string;
  dressIds: string[];
};

export type SellerProfile = {
  id: string;
  ownerUserId: string;
  type: SellerType;
  slug: string;
  displayName: string;
  handle: string;
  bio: string;
  avatar: string;
  coverImage: string;
  city: string;
  locality: string;
  publicAddressNote?: string;
  lat: number;
  lng: number;
  phone: string;
  whatsapp: string;
  verificationStatus: VerificationStatus;
  verificationNote?: string;
  rejectedAt?: string;
  submittedDocName?: string;
  submittedDocType?: string;
  rating: number;
  reviewCount: number;
  followers: number;
  following: number;
  responseTime: string;
  supportsDelivery: boolean;
  supportsPickup: boolean;
  deliveryFee: number;
  pickupHours?: string;
  pickupInstructions?: string;
  highlights: StoryHighlight[];
  posts: SellerPost[];
  collections: SellerCollection[];
  reviews: SellerReview[];
  upiId?: string;
  bankLabel?: string;
  joinedDate: string;
  historicalGross?: number;
  pendingClearance?: number;
  withdrawableSeed?: number;
  repeatRate?: number;
  monthlyAnalytics?: Array<{ month: string; revenue: number; bookings: number; fee: number }>;
  categoryAnalytics?: Array<{ category: string; earnings: number }>;
};

export type FitProfile = {
  unit: 'in' | 'cm';
  bust: number;
  waist: number;
  hips: number;
  shoulder: number;
  heightIn: number;
  heelIn: number;
};

export type DressListing = {
  id: string;
  sellerId: string;
  sellerType: SellerType;
  title: string;
  category: DressCategory;
  occasion: string;
  brand: string;
  condition: 'Pristine' | 'Like New' | 'Gently Worn';
  description: string;
  rentalPricePerDay: number;
  weekendPrice: number;
  securityDeposit: number;
  retailValue: number;
  color: string;
  sizes: string[];
  variants?: DressVariant[];
  packages: RentalPackage[];
  flexibleDates: boolean;
  images: string[];
  localPreviewOnly?: boolean;
  city: string;
  locality: string;
  rating: number;
  reviewCount: number;
  careNotes: string;
  cancellationPolicy: string;
  blockedDates: string[];
  status: 'active' | 'archived' | 'hidden';
  createdAt: string;
  reviews: SellerReview[];
};

export type BookingTimelineEvent = {
  label: string;
  timestamp: string;
  detail: string;
};

export type Booking = {
  id: string;
  dressId: string;
  dressTitle: string;
  dressImage: string;
  sellerId: string;
  sellerName: string;
  sellerType: SellerType;
  sellerPhone: string;
  sellerWhatsapp: string;
  buyerId: string;
  buyerName: string;
  buyerPhone: string;
  buyerEmail?: string;
  buyerLocation?: string;
  buyerIdType?: 'Aadhaar Card' | 'PAN Card' | 'Passport' | 'Driving Licence' | 'Voter ID';
  buyerIdNumber?: string;
  buyerIdProofName?: string;
  buyerIdProofImage?: string;
  buyerSelfieImage?: string;
  buyerVerifiedConsent?: boolean;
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
  platformFee: number;
  totalPayable: number;
  paymentStatus: 'unpaid' | 'pending' | 'paid' | 'failed' | 'refunded';
  paymentMethod?: string;
  paymentRef?: string;
  depositStatus: 'held' | 'pending_return' | 'refunded_demo' | 'not_charged';
  status: BookingStatus;
  otpCode: string;
  returnNote?: string;
  lateFee?: number;
  extensionRequested?: string;
  cancellationReason?: string;
  createdAt: string;
  timeline: BookingTimelineEvent[];
};

export type PayoutRecord = {
  id: string;
  sellerId: string;
  sellerName: string;
  amount: number;
  method: 'UPI' | 'Bank Transfer';
  destination: string;
  status: 'pending' | 'processed' | 'failed';
  requestedAt: string;
  processedAt?: string;
  reference: string;
};

export type SavedAddress = {
  id: string;
  label: string;
  recipient: string;
  phone: string;
  alternatePhone?: string;
  email?: string;
  line1: string;
  landmark?: string;
  locality: string;
  city: string;
  state?: string;
  pincode: string;
  idType?: 'Aadhaar Card' | 'PAN Card' | 'Passport' | 'Driving Licence' | 'Voter ID';
  idLast4?: string;
  instructions?: string;
  verifiedConsent?: boolean;
};

export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  date: string;
  read: boolean;
  link?: string;
};

export type UserAccount = {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  city: string;
  locality?: string;
  whatsapp?: string;
  bio?: string;
  dateOfBirth?: string;
  gender?: 'Woman' | 'Man' | 'Non-binary' | 'Prefer not to say';
  preferredSize?: string;
  instagramHandle?: string;
  emergencyContact?: string;
  stylePreferences?: string[];
  favorites: string[];
  followingSellerIds: string[];
  addresses: SavedAddress[];
  notifications: NotificationItem[];
  individualSellerId?: string;
  shopSellerId?: string;
};

export type ReportItem = {
  id: string;
  subject: string;
  reporterName: string;
  targetName: string;
  reason: string;
  status: 'open' | 'resolved';
  createdAt: string;
};

export type CityInfo = {
  name: string;
  state: string;
  lat: number;
  lng: number;
  popularLocalities: string[];
};

export type DirectMessage = {
  id: string;
  senderRole: 'buyer' | 'seller';
  senderName: string;
  text: string;
  timestamp: string;
  dressId?: string;
  dressTitle?: string;
};

export type ConversationThread = {
  id: string;
  sellerId: string;
  buyerId: string;
  buyerName: string;
  buyerAvatar?: string;
  dressId?: string;
  dressTitle?: string;
  dressImage?: string;
  unreadByBuyer: number;
  unreadBySeller: number;
  updatedAt: string;
  messages: DirectMessage[];
};

export type RouteState =
  | { page: 'landing' }
  | { page: 'marketplace'; query?: string; category?: string; sellerType?: 'all' | SellerType }
  | { page: 'dress'; id: string }
  | { page: 'sellers' }
  | { page: 'seller'; slug: string }
  | { page: 'shop'; slug: string }
  | { page: 'login' }
  | { page: 'register' }
  | { page: 'forgot-password' }
  | { page: 'reset-password' }
  | { page: 'account'; tab?: 'overview' | 'bookings' | 'payments' | 'messages' | 'favorites' | 'addresses' | 'profile' | 'notifications' }
  | { page: 'seller-studio'; mode?: 'individual' | 'shop'; tab?: 'overview' | 'listings' | 'bookings' | 'messages' | 'availability' | 'content' | 'earnings' | 'payouts' | 'verification' | 'settings' }
  | { page: 'admin-login' }
  | { page: 'admin'; tab?: 'overview' | 'fees' | 'verifications' | 'users' | 'listings' | 'bookings' | 'payouts' | 'reports' }
  | { page: 'about' }
  | { page: 'help' }
  | { page: 'contact' };
