import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  Heart,
  MapPin,
  Navigation,
  Search,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { INDIAN_CITIES, MEN_OUTFIT_CATEGORIES } from '../../data/seedData';
import { Booking, DressCategory, DressListing, SellerType } from '../../types/rental';
import { addDaysIso, formatINR, formatShortDate, haversineKm, todayIso } from '../../utils/format';
import { BackButton, EmptyState, SafeImage } from '../ui/Primitives';

const INACTIVE_BOOKING_STATUSES = new Set(['cancelled', 'rejected', 'returned']);

function getDressBookingInfo(
  dress: DressListing,
  bookings: Booking[],
  rangeStart: string,
  rangeEnd: string,
  today: string
): { isBooked: boolean; bookedLabel: string; hasUpcomingBooking: boolean } {
  const activeBookings = bookings.filter(
    (b) => b.dressId === dress.id && !INACTIVE_BOOKING_STATUSES.has(b.status)
  );
  const effectiveStart = rangeStart || '';
  const effectiveEnd = rangeEnd || rangeStart || '';

  if (effectiveStart) {
    const overlappingBooking = activeBookings.find(
      (b) => b.startDate <= effectiveEnd && b.endDate >= effectiveStart
    );
    const overlappingBlocked = dress.blockedDates.some(
      (d) => d >= effectiveStart && d <= effectiveEnd
    );
    if (overlappingBooking) {
      return {
        isBooked: true,
        bookedLabel: `Booked · ${formatShortDate(overlappingBooking.startDate)}–${formatShortDate(overlappingBooking.endDate)}`,
        hasUpcomingBooking: true,
      };
    }
    if (overlappingBlocked) {
      return {
        isBooked: true,
        bookedLabel: 'Booked on selected dates',
        hasUpcomingBooking: true,
      };
    }
    return { isBooked: false, bookedLabel: '', hasUpcomingBooking: activeBookings.length > 0 };
  }

  // No date filter active: show whether outfit currently has an upcoming active booking or blocked dates
  const nextBooking = activeBookings
    .filter((b) => b.endDate >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))[0];

  if (nextBooking) {
    return {
      isBooked: true,
      bookedLabel: `Booked · ${formatShortDate(nextBooking.startDate)}–${formatShortDate(nextBooking.endDate)}`,
      hasUpcomingBooking: true,
    };
  }

  const upcomingBlocked = dress.blockedDates
    .filter((d) => d >= today)
    .sort((a, b) => a.localeCompare(b));
  if (upcomingBlocked.length > 0) {
    const first = upcomingBlocked[0];
    const last = upcomingBlocked[upcomingBlocked.length - 1];
    return {
      isBooked: true,
      bookedLabel:
        first === last
          ? `Booked · ${formatShortDate(first)}`
          : `Booked · ${formatShortDate(first)}–${formatShortDate(last)}`,
      hasUpcomingBooking: true,
    };
  }

  return { isBooked: false, bookedLabel: '', hasUpcomingBooking: false };
}

const BASE_CATEGORIES: Array<'All' | DressCategory> = [
  'All',
  'Men Collection',
  'Lehenga',
  'Saree',
  'Gown',
  'Anarkali',
  'Sherwani',
  'Kurta',
  'Indo-Western',
  'Cocktail',
];

const PRICE_FLOOR = 1500;
const PRICE_CEIL = 10000;
const PRICE_STEP = 100;

const SIZES = ['All', 'XS', 'S', 'M', 'L', 'Free Size', '38', '40', '42'];

export const MarketplacePage: React.FC<{
  initialQuery?: string;
  initialCategory?: string;
  initialSellerType?: 'all' | SellerType;
}> = ({ initialQuery = '', initialCategory = 'All', initialSellerType = 'all' }) => {
  const {
    dresses,
    sellers,
    bookings,
    location,
    setCityLocation,
    requestGeoLocation,
    navigate,
    user,
    toggleFavorite,
  } = useApp();

  const today = useMemo(() => todayIso(), []);
  const [query, setQuery] = useState(initialQuery);
  const [sellerType, setSellerType] = useState<'all' | SellerType>(initialSellerType);
  const [category, setCategory] = useState<string>(initialCategory || 'All');
  const [sizeFilter, setSizeFilter] = useState('All');
  const [cityFilter, setCityFilter] = useState<'ALL' | string>('ALL');
  const [minPrice, setMinPrice] = useState(PRICE_FLOOR);
  const [maxPrice, setMaxPrice] = useState(PRICE_CEIL);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [sortBy, setSortBy] = useState<'newest' | 'nearby' | 'price_asc' | 'price_desc'>('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [priceOpen, setPriceOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const priceMenuRef = useRef<HTMLDivElement | null>(null);
  const dateMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (priceMenuRef.current && !priceMenuRef.current.contains(e.target as Node)) {
        setPriceOpen(false);
      }
      if (dateMenuRef.current && !dateMenuRef.current.contains(e.target as Node)) {
        setDateOpen(false);
      }
    };
    if (priceOpen || dateOpen) document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [priceOpen, dateOpen]);

  const isPriceFiltered = minPrice > PRICE_FLOOR || maxPrice < PRICE_CEIL;
  const priceLabel = isPriceFiltered
    ? `${formatINR(minPrice)}–${maxPrice >= PRICE_CEIL ? '₹10k+' : formatINR(maxPrice)}`
    : 'Price';

  const isDateFiltered = Boolean(startDate);
  const dateLabel = isDateFiltered
    ? endDate && endDate !== startDate
      ? `${formatShortDate(startDate)}–${formatShortDate(endDate)}`
      : formatShortDate(startDate)
    : 'Dates';

  const enriched = useMemo(() => {
    return dresses
      .filter((d) => d.status === 'active')
      .map((dress) => {
        const seller = sellers.find((s) => s.id === dress.sellerId);
        const distanceKm = seller
          ? haversineKm(location.lat, location.lng, seller.lat, seller.lng)
          : 999;
        const bookingInfo = getDressBookingInfo(dress, bookings, startDate, endDate, today);
        return { dress, seller, distanceKm, bookingInfo };
      });
  }, [dresses, sellers, bookings, location.lat, location.lng, startDate, endDate, today]);

  const availableCategories = useMemo(() => {
    const set = new Set<string>(BASE_CATEGORIES);
    dresses.forEach((d) => {
      if (d.category && d.category.trim()) set.add(d.category.trim());
    });
    return Array.from(set);
  }, [dresses]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = enriched.filter(({ dress, seller, bookingInfo }) => {
      if (sellerType !== 'all' && dress.sellerType !== sellerType) return false;
      if (category !== 'All') {
        if (category === 'Men Collection') {
          if (!MEN_OUTFIT_CATEGORIES.includes(dress.category)) return false;
        } else if (dress.category !== category) {
          return false;
        }
      }
      if (sizeFilter !== 'All' && !dress.sizes.includes(sizeFilter)) return false;
      if (cityFilter !== 'ALL' && dress.city !== cityFilter) return false;
      if (dress.weekendPrice < minPrice || dress.weekendPrice > maxPrice) return false;
      if (startDate && onlyAvailable && bookingInfo.isBooked) return false;
      if (q) {
        const hay = `${dress.title} ${dress.category} ${dress.occasion} ${dress.color} ${seller?.displayName || ''} ${dress.locality} ${dress.city}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'newest') return b.dress.createdAt.localeCompare(a.dress.createdAt);
      if (sortBy === 'nearby') return a.distanceKm - b.distanceKm;
      if (sortBy === 'price_asc') return a.dress.weekendPrice - b.dress.weekendPrice;
      return b.dress.weekendPrice - a.dress.weekendPrice;
    });
  }, [enriched, query, sellerType, category, sizeFilter, cityFilter, minPrice, maxPrice, startDate, onlyAvailable, sortBy]);

  const minPercent = ((minPrice - PRICE_FLOOR) / (PRICE_CEIL - PRICE_FLOOR)) * 100;
  const maxPercent = ((maxPrice - PRICE_FLOOR) / (PRICE_CEIL - PRICE_FLOOR)) * 100;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <BackButton label="Back" className="mb-4" />

      {/* Title + City Selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-medium text-[#1B4332] dark:text-[#52B788] mb-1">
            {cityFilter === 'ALL'
              ? `Showing all cities · distances from ${location.city}`
              : `Browsing outfits in ${cityFilter}`}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
            Marketplace
          </h1>
          <p className="text-sm text-[#5C574F] dark:text-[#A8A29A] mt-1">
            {filtered.length} outfits across personal sellers and rental shops.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]">
            <MapPin className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#52B788] shrink-0" />
            <label htmlFor="marketplace-city" className="sr-only">
              Select City
            </label>
            <select
              id="marketplace-city"
              value={cityFilter}
              onChange={(e) => {
                const val = e.target.value;
                setCityFilter(val);
                if (val !== 'ALL') setCityLocation(val);
              }}
              className="bg-transparent text-xs font-medium text-[#1C1B19] dark:text-[#F4F3EF] focus:outline-none cursor-pointer"
            >
              <option value="ALL" className="bg-white dark:bg-[#161B18]">All Cities</option>
              {INDIAN_CITIES.map((c) => (
                <option key={c.name} value={c.name} className="bg-white dark:bg-[#161B18]">
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={async () => {
              const ok = await requestGeoLocation();
              if (ok) setCityFilter('ALL');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#E5E1D8] dark:border-[#28312C] bg-white dark:bg-[#161B18] text-[#1C1B19] dark:text-[#F4F3EF] hover:border-[#1B4332] dark:hover:border-[#52B788] transition-colors cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#52B788]" />
            Near Me
          </button>
        </div>
      </div>

      {/* Search + Seller Type Segmented Bar */}
      <div className="flex flex-col lg:flex-row gap-3 mb-5">
        <div className="flex items-center gap-2.5 flex-1 px-4 py-2.5 rounded-lg bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]">
          <Search className="w-4 h-4 text-[#5C574F] dark:text-[#A8A29A] shrink-0" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by dress, colour, occasion, city, or seller..."
            className="w-full bg-transparent text-sm text-[#1C1B19] dark:text-[#F4F3EF] placeholder:text-[#8B857B] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F2F0EB] dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] overflow-x-auto no-scrollbar">
          {([
            ['all', 'All Sellers'],
            ['individual', 'Individual'],
            ['shop', 'Rental Shops'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setSellerType(key)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                sellerType === key
                  ? 'bg-[#1B4332] dark:bg-[#40916C] text-white'
                  : 'text-[#5C574F] dark:text-[#A8A29A] hover:text-[#1C1B19] dark:hover:text-[#F4F3EF]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          {/* Compact Price Range Dropdown */}
          <div className="relative" ref={priceMenuRef}>
            <button
              type="button"
              onClick={() => {
                setPriceOpen((v) => !v);
                setDateOpen(false);
              }}
              aria-expanded={priceOpen}
              className={`inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                priceOpen || isPriceFiltered
                  ? 'bg-[#E8F2EC] dark:bg-[#1E2521] border-[#1B4332] dark:border-[#52B788] text-[#1B4332] dark:text-[#52B788]'
                  : 'bg-white dark:bg-[#161B18] border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF]'
              }`}
            >
              <span>{priceLabel}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${priceOpen ? 'rotate-180' : ''}`} />
            </button>

            {priceOpen && (
              <div className="absolute right-0 sm:left-0 sm:right-auto mt-2 w-72 p-4 rounded-xl bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] shadow-xl z-30 space-y-3 animate-fade-in-up">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                    3-Day Budget
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-[#1B4332] dark:text-[#52B788]">
                    {formatINR(minPrice)} – {maxPrice >= PRICE_CEIL ? `${formatINR(PRICE_CEIL)}+` : formatINR(maxPrice)}
                  </span>
                </div>

                <div className="relative h-5 flex items-center select-none">
                  <div className="absolute inset-x-0 h-1.5 rounded-full bg-[#E5E1D8] dark:bg-[#28312C]" />
                  <div
                    className="absolute h-1.5 rounded-full bg-[#1B4332] dark:bg-[#52B788]"
                    style={{
                      left: `${minPercent}%`,
                      right: `${100 - maxPercent}%`,
                    }}
                  />
                  <input
                    type="range"
                    aria-label="Minimum 3-day rental price"
                    min={PRICE_FLOOR}
                    max={PRICE_CEIL}
                    step={PRICE_STEP}
                    value={minPrice}
                    onChange={(e) => {
                      const next = Math.min(Number(e.target.value), maxPrice - 500);
                      setMinPrice(Math.max(PRICE_FLOOR, next));
                    }}
                    className="absolute inset-0 w-full h-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#1B4332] dark:[&::-webkit-slider-thumb]:bg-[#52B788] [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white dark:[&::-webkit-slider-thumb]:border-[#0E110F] [&::-webkit-slider-thumb]:shadow [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-[#1B4332] dark:[&::-moz-range-thumb]:bg-[#52B788] [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:cursor-pointer"
                  />
                  <input
                    type="range"
                    aria-label="Maximum 3-day rental price"
                    min={PRICE_FLOOR}
                    max={PRICE_CEIL}
                    step={PRICE_STEP}
                    value={maxPrice}
                    onChange={(e) => {
                      const next = Math.max(Number(e.target.value), minPrice + 500);
                      setMaxPrice(Math.min(PRICE_CEIL, next));
                    }}
                    className="absolute inset-0 w-full h-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#1B4332] dark:[&::-webkit-slider-thumb]:bg-[#52B788] [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white dark:[&::-webkit-slider-thumb]:border-[#0E110F] [&::-webkit-slider-thumb]:shadow [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-[#1B4332] dark:[&::-moz-range-thumb]:bg-[#52B788] [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {([
                    ['All Prices', PRICE_FLOOR, PRICE_CEIL],
                    ['Under ₹3k', PRICE_FLOOR, 3000],
                    ['₹3k – ₹5k', 3000, 5000],
                    ['₹5k+', 5000, PRICE_CEIL],
                  ] as const).map(([label, lo, hi]) => {
                    const active = minPrice === lo && maxPrice === hi;
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => {
                          setMinPrice(lo);
                          setMaxPrice(hi);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1B4332] dark:bg-[#40916C] border-[#1B4332] dark:border-[#40916C] text-white'
                            : 'bg-[#FAF9F6] dark:bg-[#0E110F] border-[#E5E1D8] dark:border-[#28312C] text-[#5C574F] dark:text-[#A8A29A] hover:border-[#1B4332] dark:hover:border-[#52B788]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#E5E1D8] dark:border-[#28312C]">
                  <button
                    type="button"
                    onClick={() => {
                      setMinPrice(PRICE_FLOOR);
                      setMaxPrice(PRICE_CEIL);
                    }}
                    className="text-[11px] font-medium text-[#5C574F] dark:text-[#A8A29A] hover:text-[#1C1B19] dark:hover:text-[#F4F3EF] cursor-pointer"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setPriceOpen(false)}
                    className="px-3 py-1 rounded-md bg-[#1B4332] dark:bg-[#40916C] text-white text-[11px] font-semibold cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Compact Calendar / Rental Dates Dropdown */}
          <div className="relative" ref={dateMenuRef}>
            <button
              type="button"
              onClick={() => {
                setDateOpen((v) => !v);
                setPriceOpen(false);
              }}
              aria-expanded={dateOpen}
              className={`inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                dateOpen || isDateFiltered
                  ? 'bg-[#E8F2EC] dark:bg-[#1E2521] border-[#1B4332] dark:border-[#52B788] text-[#1B4332] dark:text-[#52B788]'
                  : 'bg-white dark:bg-[#161B18] border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF]'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>{dateLabel}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${dateOpen ? 'rotate-180' : ''}`} />
            </button>

            {dateOpen && (
              <div className="absolute right-0 sm:left-0 sm:right-auto mt-2 w-72 p-4 rounded-xl bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] shadow-xl z-30 space-y-3 animate-fade-in-up">
                <div>
                  <span className="text-xs font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                    Filter by Rental Dates
                  </span>
                  <p className="text-[11px] text-[#6B655D] dark:text-[#8E9691] mt-0.5">
                    Pick when you need the outfit to check availability.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-medium uppercase tracking-[0.08em] text-[#6B655D] dark:text-[#8E9691] mb-1">
                      From
                    </label>
                    <input
                      type="date"
                      min={today}
                      value={startDate}
                      onChange={(e) => {
                        const next = e.target.value;
                        setStartDate(next);
                        if (next && (!endDate || endDate < next)) {
                          setEndDate(addDaysIso(next, 2));
                        }
                      }}
                      className="w-full px-2 py-1.5 text-xs rounded-md bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium uppercase tracking-[0.08em] text-[#6B655D] dark:text-[#8E9691] mb-1">
                      To
                    </label>
                    <input
                      type="date"
                      min={startDate || today}
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-2 py-1.5 text-xs rounded-md bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {([
                    ['Next 3 days', today, addDaysIso(today, 2)],
                    ['New Year Eve', '2026-12-30', '2027-01-01'],
                    ['9–11 Jan', '2027-01-09', '2027-01-11'],
                  ] as const).map(([label, s, e]) => {
                    const active = startDate === s && endDate === e;
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => {
                          setStartDate(s);
                          setEndDate(e);
                        }}
                        className={`px-2 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1B4332] dark:bg-[#40916C] border-[#1B4332] dark:border-[#40916C] text-white'
                            : 'bg-[#FAF9F6] dark:bg-[#0E110F] border-[#E5E1D8] dark:border-[#28312C] text-[#5C574F] dark:text-[#A8A29A] hover:border-[#1B4332] dark:hover:border-[#52B788]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                <label className="flex items-center gap-2 text-[11px] text-[#5C574F] dark:text-[#A8A29A] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={onlyAvailable}
                    onChange={(e) => setOnlyAvailable(e.target.checked)}
                    className="accent-[#1B4332] dark:accent-[#52B788] cursor-pointer"
                  />
                  Hide outfits already booked for these dates
                </label>

                <div className="flex items-center justify-between pt-2 border-t border-[#E5E1D8] dark:border-[#28312C]">
                  <button
                    type="button"
                    onClick={() => {
                      setStartDate('');
                      setEndDate('');
                    }}
                    className="text-[11px] font-medium text-[#5C574F] dark:text-[#A8A29A] hover:text-[#1C1B19] dark:hover:text-[#F4F3EF] cursor-pointer"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setDateOpen(false)}
                    className="px-3 py-1 rounded-md bg-[#1B4332] dark:bg-[#40916C] text-white text-[11px] font-semibold cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              </div>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-3 py-2.5 text-xs font-medium rounded-lg bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF] focus:outline-none cursor-pointer"
          >
            <option value="newest">Sort: Newest Added</option>
            <option value="nearby">Nearby First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <button
            onClick={() => setShowFilters((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showFilters
                ? 'bg-[#E8F2EC] dark:bg-[#1E2521] border-[#1B4332] dark:border-[#52B788] text-[#1B4332] dark:text-[#52B788]'
                : 'bg-white dark:bg-[#161B18] border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
          </button>
        </div>
      </div>

      {/* Category Quick Row */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-5">
        {availableCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
              category === cat
                ? 'bg-[#1C1B19] text-[#FAF9F6] border-[#1C1B19] dark:bg-[#F4F3EF] dark:text-[#0E110F] dark:border-[#F4F3EF]'
                : 'bg-transparent border-[#E5E1D8] dark:border-[#28312C] text-[#5C574F] dark:text-[#A8A29A] hover:border-[#1C1B19] dark:hover:border-[#F4F3EF]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Expandable Filter Panel */}
      {showFilters && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 p-5 mb-7 rounded-xl bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] animate-fade-in-up">
          <div>
            <label className="block text-xs font-medium text-[#5C574F] dark:text-[#A8A29A] mb-2">
              City
            </label>
            <select
              value={cityFilter}
              onChange={(e) => {
                setCityFilter(e.target.value);
                if (e.target.value !== 'ALL') setCityLocation(e.target.value);
              }}
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF]"
            >
              <option value="ALL">All Indian Cities</option>
              {INDIAN_CITIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5C574F] dark:text-[#A8A29A] mb-2">
              Size
            </label>
            <select
              value={sizeFilter}
              onChange={(e) => setSizeFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF]"
            >
              {SIZES.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All Sizes' : s}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching outfits found"
          description="Try picking different rental dates, widening the price range, or clearing a filter to view available wardrobes."
          actionLabel="Reset Filters"
          onAction={() => {
            setQuery('');
            setSellerType('all');
            setCategory('All');
            setSizeFilter('All');
            setCityFilter('ALL');
            setMinPrice(PRICE_FLOOR);
            setMaxPrice(PRICE_CEIL);
            setStartDate('');
            setEndDate('');
            setOnlyAvailable(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
          {filtered.map(({ dress, seller, distanceKm, bookingInfo }) => {
            const isFav = user?.favorites.includes(dress.id);
            return (
              <article key={dress.id} className="group flex flex-col">
                <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#F2F0EB] dark:bg-[#161B18] mb-3">
                  <button
                    onClick={() => navigate({ page: 'dress', id: dress.id })}
                    className="block w-full h-full cursor-pointer"
                  >
                    <SafeImage
                      src={dress.images[0]}
                      alt={dress.title}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      fallbackTitle={dress.title}
                    />
                  </button>

                  {/* Availability / Booked Status Tag */}
                  <span
                    className={`absolute top-3 left-3 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] rounded-md backdrop-blur-sm shadow-sm ${
                      bookingInfo.isBooked
                        ? 'bg-[#2C1A1D]/85 text-[#FDE8E8] border border-[#E5989B]/40'
                        : 'bg-[#1B4332]/85 text-white border border-white/15'
                    }`}
                  >
                    {bookingInfo.isBooked ? 'Booked' : 'Available'}
                  </span>

                  <button
                    onClick={() => toggleFavorite(dress.id)}
                    aria-label="Save outfit"
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/90 dark:bg-[#0E110F]/85 text-[#1C1B19] dark:text-[#F4F3EF] cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${isFav ? 'fill-[#1B4332] text-[#1B4332] dark:fill-[#52B788] dark:text-[#52B788]' : ''}`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs text-[#5C574F] dark:text-[#A8A29A] mb-1">
                  <span className="truncate">
                    {dress.sellerType === 'individual' ? 'Individual' : 'Shop'} · {dress.locality}, {dress.city}
                  </span>
                  <span className="font-mono tabular-nums shrink-0">{distanceKm} km</span>
                </div>
                {bookingInfo.isBooked && (
                  <p className="text-[11px] font-medium text-[#9A3D52] dark:text-[#F29AA8] mb-0.5 truncate">
                    {bookingInfo.bookedLabel}
                  </p>
                )}

                <button
                  onClick={() => navigate({ page: 'dress', id: dress.id })}
                  className="text-left font-serif text-lg font-medium text-[#1C1B19] dark:text-[#F4F3EF] group-hover:text-[#1B4332] dark:group-hover:text-[#52B788] transition-colors cursor-pointer line-clamp-1"
                >
                  {dress.title}
                </button>

                <div className="mt-1 flex items-center justify-between text-xs text-[#5C574F] dark:text-[#A8A29A]">
                  <span>{dress.occasion} · {dress.sizes.join(', ')}</span>
                  <span className="inline-flex items-center gap-0.5 tabular-nums text-[#1C1B19] dark:text-[#F4F3EF]">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    {dress.rating}
                  </span>
                </div>

                <div className="mt-2 pt-2 border-t border-[#E5E1D8] dark:border-[#28312C] flex items-center justify-between gap-2 tabular-nums">
                  <div>
                    <span className="font-semibold text-sm text-[#1C1B19] dark:text-[#F4F3EF]">
                      {formatINR(dress.weekendPrice)}
                    </span>
                    <span className="text-xs text-[#5C574F] dark:text-[#A8A29A]"> / 3 days</span>
                  </div>
                  {seller && (
                    <button
                      onClick={() =>
                        navigate(
                          seller.type === 'individual'
                            ? { page: 'seller', slug: seller.slug }
                            : { page: 'shop', slug: seller.slug }
                        )
                      }
                      className="text-xs font-medium text-[#1B4332] dark:text-[#52B788] hover:underline truncate max-w-[140px] cursor-pointer"
                    >
                      {seller.handle}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
