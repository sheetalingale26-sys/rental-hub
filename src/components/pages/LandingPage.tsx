import React, { useState } from 'react';
import {
  ArrowRight,
  Heart,
  MapPin,
  Navigation,
  Search,
  ShieldCheck,
  Sparkles,
  Phone,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { IMAGES, INDIAN_CITIES } from '../../data/seedData';
import { formatINR } from '../../utils/format';
import { SafeImage } from '../ui/Primitives';
import { EditorialRunwayCarousel } from '../ui/EditorialRunwayCarousel';

export const LandingPage: React.FC = () => {
  const {
    dresses,
    sellers,
    location,
    setCityLocation,
    requestGeoLocation,
    navigate,
    user,
    toggleFavorite,
  } = useApp();
  const [searchText, setSearchText] = useState('');

  const featuredDresses = dresses.filter((d) => d.status === 'active').slice(0, 6);
  const personalSellers = sellers.filter((s) => s.type === 'individual');
  const shopSellers = sellers.filter((s) => s.type === 'shop');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ page: 'marketplace', query: searchText.trim() });
  };

  return (
    <div className="w-full">
      {/* 1. Editorial Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16 lg:pt-10 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center py-4 lg:py-8">
            <p className="text-xs font-medium text-[#1B4332] dark:text-[#52B788] tracking-wide mb-4">
              {location.locality}, {location.city} · Individual wardrobes &amp; rental houses
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.08] font-semibold text-[#1C1B19] dark:text-[#F4F3EF] tracking-tight mb-5">
              Rent heirloom Indian couture without owning it once.
            </h1>
            <p className="text-base text-[#5C574F] dark:text-[#A8A29A] leading-relaxed max-w-xl mb-8">
              Discover verified lehengas, organza sarees, reception gowns, and sherwanis from personal closets and local rental shops — all priced transparently in ₹.
            </p>

            {/* Search & Location Entry */}
            <form
              onSubmit={handleSearch}
              className="flex flex-col sm:flex-row gap-2.5 p-2 rounded-xl bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] mb-5"
            >
              <div className="flex items-center gap-2.5 flex-1 px-3 py-2">
                <Search className="w-4 h-4 text-[#5C574F] dark:text-[#A8A29A] shrink-0" />
                <input
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search lehenga, saree, sangeet, or seller..."
                  className="w-full bg-transparent text-sm text-[#1C1B19] dark:text-[#F4F3EF] placeholder:text-[#8B857B] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] dark:hover:bg-[#52B788] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Edit
              </button>
            </form>

            {/* City Selector & Geolocation */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#5C574F] dark:text-[#A8A29A]">
              <div className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#52B788]" />
                <label htmlFor="hero-city" className="sr-only">
                  Select city
                </label>
                <select
                  id="hero-city"
                  value={location.city}
                  onChange={(e) => setCityLocation(e.target.value)}
                  className="bg-transparent font-medium text-[#1C1B19] dark:text-[#F4F3EF] border-b border-[#D8D2C5] dark:border-[#28312C] pb-0.5 focus:outline-none cursor-pointer"
                >
                  {INDIAN_CITIES.map((c) => (
                    <option key={c.name} value={c.name} className="bg-white dark:bg-[#161B18]">
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={requestGeoLocation}
                className="inline-flex items-center gap-1 font-medium text-[#1B4332] dark:text-[#52B788] hover:underline cursor-pointer"
              >
                <Navigation className="w-3 h-3" />
                Use my location
              </button>
            </div>

            {/* Popular People & Shops right in the Hero */}
            <div className="mt-7 pt-5 border-t border-[#E5E1D8] dark:border-[#28312C]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C574F] dark:text-[#A8A29A] mb-3">
                Explore {sellers.length} verified people &amp; shops
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                {sellers.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() =>
                      navigate(
                        s.type === 'individual'
                          ? { page: 'seller', slug: s.slug }
                          : { page: 'shop', slug: s.slug }
                      )
                    }
                    className="inline-flex items-center gap-2 pl-1 pr-3 py-1 rounded-full bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] hover:border-[#1B4332] dark:hover:border-[#52B788] transition-colors cursor-pointer"
                  >
                    <SafeImage
                      src={s.avatar}
                      alt={s.displayName}
                      className="w-6 h-6 rounded-full object-cover object-top shrink-0"
                      fallbackTitle={s.displayName}
                    />
                    <span className="text-xs font-medium text-[#1C1B19] dark:text-[#F4F3EF] whitespace-nowrap">
                      {s.displayName.split(' ')[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[380px] sm:min-h-[460px] lg:min-h-[540px] rounded-xl overflow-hidden bg-[#F2F0EB] dark:bg-[#161B18]">
            <SafeImage
              src={IMAGES.heroLehenga}
              alt="Emerald raw silk embroidered lehenga editorial"
              className="w-full h-full lg:h-full object-cover object-top"
              fallbackTitle="Emerald Courtyard Lehenga"
            />
            <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/75 via-black/30 to-transparent flex items-end p-6">
              <div className="text-white flex items-end justify-between w-full gap-4">
                <div>
                  <p className="text-xs text-white/80 mb-1">Featured Archive · C-Scheme, Jaipur</p>
                  <p className="font-serif text-xl sm:text-2xl font-medium">
                    Jaipur Courtyard Emerald Silk Lehenga
                  </p>
                </div>
                <button
                  onClick={() => navigate({ page: 'dress', id: 'dr-jaipur-cocktail' })}
                  className="px-4 py-2 rounded-lg bg-white/95 text-[#1C1B19] text-xs font-semibold hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  From {formatINR(4900)}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Curated Featured Outfits */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-[#E5E1D8] dark:border-[#28312C]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
              Featured this season
            </h2>
            <p className="text-sm text-[#5C574F] dark:text-[#A8A29A] mt-1.5">
              Individual wardrobes and rental houses curated side by side.
            </p>
          </div>
          <button
            onClick={() => navigate({ page: 'marketplace' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B4332] dark:text-[#52B788] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Browse all outfits <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
          {featuredDresses.map((dress) => {
            const seller = sellers.find((s) => s.id === dress.sellerId);
            const isFav = user?.favorites.includes(dress.id);
            return (
              <article key={dress.id} className="group flex flex-col">
                <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#F2F0EB] dark:bg-[#161B18] mb-3.5">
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
                  <button
                    onClick={() => toggleFavorite(dress.id)}
                    aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/90 dark:bg-[#0E110F]/85 text-[#1C1B19] dark:text-[#F4F3EF] hover:scale-105 transition-transform cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${isFav ? 'fill-[#1B4332] text-[#1B4332] dark:fill-[#52B788] dark:text-[#52B788]' : ''}`}
                    />
                  </button>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-[#5C574F] dark:text-[#A8A29A] mb-1">
                  <span>{dress.sellerType === 'individual' ? 'Personal Seller' : 'Rental Shop'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{dress.locality}, {dress.city}</span>
                </div>
                <button
                  onClick={() => navigate({ page: 'dress', id: dress.id })}
                  className="text-left font-serif text-lg font-medium text-[#1C1B19] dark:text-[#F4F3EF] group-hover:text-[#1B4332] dark:group-hover:text-[#52B788] transition-colors cursor-pointer line-clamp-1"
                >
                  {dress.title}
                </button>
                <div className="mt-1.5 flex items-baseline justify-between gap-2 text-sm tabular-nums">
                  <span className="font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                    {formatINR(dress.weekendPrice)}{' '}
                    <span className="font-normal text-xs text-[#5C574F] dark:text-[#A8A29A]">/ 3 days</span>
                  </span>
                  <span className="text-xs text-[#5C574F] dark:text-[#A8A29A]">
                    Deposit {formatINR(dress.securityDeposit)}
                  </span>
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
                    className="mt-2 text-left text-xs text-[#5C574F] dark:text-[#A8A29A] hover:text-[#1B4332] dark:hover:text-[#52B788] transition-colors cursor-pointer"
                  >
                    By {seller.displayName} ({seller.handle})
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* 2.5 Interactive Horizontal Runway Lookbook (above People & rental shops) */}
      <EditorialRunwayCarousel />

      {/* 3. Featured People & Rental Shops */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-[#E5E1D8] dark:border-[#28312C] space-y-12">
        <div>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
            People &amp; rental shops
          </h2>
          <p className="text-sm text-[#5C574F] dark:text-[#A8A29A] mt-1.5">
            Personal Instagram-style closets alongside full-scale rental lookbooks across India.
          </p>
        </div>

        {/* Personal Sellers Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1B4332] dark:text-[#74C69D]">
              Personal Sellers · Request to book
            </h3>
            <button
              onClick={() => navigate({ page: 'marketplace', sellerType: 'individual' })}
              className="text-xs font-medium text-[#5C574F] dark:text-[#A8A29A] hover:text-[#1B4332] dark:hover:text-[#74C69D] cursor-pointer"
            >
              See all outfits →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {personalSellers.map((person) => (
              <div
                key={person.id}
                className="group flex flex-col rounded-xl overflow-hidden bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#F2F0EB] dark:bg-[#1E2521]">
                  <SafeImage
                    src={person.coverImage}
                    alt={person.displayName}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    fallbackTitle={person.displayName}
                  />
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-center gap-3 mb-2.5">
                    <SafeImage
                      src={person.avatar}
                      alt={person.displayName}
                      className="w-10 h-10 rounded-full object-cover object-top shrink-0 border border-[#E5E1D8] dark:border-[#28312C]"
                      fallbackTitle={person.displayName}
                    />
                    <div className="min-w-0">
                      <h4 className="font-serif text-lg font-semibold text-[#1C1B19] dark:text-[#F4F3EF] truncate">
                        {person.displayName}
                      </h4>
                      <p className="text-xs text-[#5C574F] dark:text-[#A8A29A] truncate">
                        {person.handle} · {person.city}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-[#5C574F] dark:text-[#A8A29A] leading-relaxed mb-5 flex-1 line-clamp-2">
                    {person.bio}
                  </p>
                  <button
                    onClick={() => navigate({ page: 'seller', slug: person.slug })}
                    className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] dark:hover:bg-[#52B788] text-white text-xs font-medium transition-colors cursor-pointer"
                  >
                    Open Profile <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Rental Shops Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1B4332] dark:text-[#74C69D]">
              Rental Shops · Instant booking
            </h3>
            <button
              onClick={() => navigate({ page: 'marketplace', sellerType: 'shop' })}
              className="text-xs font-medium text-[#5C574F] dark:text-[#A8A29A] hover:text-[#1B4332] dark:hover:text-[#74C69D] cursor-pointer"
            >
              See all shops →
            </button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {shopSellers.map((shop) => (
              <div
                key={shop.id}
                className="group flex flex-col rounded-xl overflow-hidden bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]"
              >
                <div className="aspect-[16/9] overflow-hidden bg-[#F2F0EB] dark:bg-[#1E2521]">
                  <SafeImage
                    src={shop.coverImage}
                    alt={shop.displayName}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    fallbackTitle={shop.displayName}
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <p className="text-xs text-[#5C574F] dark:text-[#A8A29A] mb-1">
                    {shop.locality}, {shop.city} · {shop.rating}★ ({shop.reviewCount} reviews)
                  </p>
                  <h4 className="font-serif text-2xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF] mb-2">
                    {shop.displayName}
                  </h4>
                  <p className="text-sm text-[#5C574F] dark:text-[#A8A29A] leading-relaxed mb-5 flex-1 line-clamp-2">
                    {shop.bio}
                  </p>
                  <button
                    onClick={() => navigate({ page: 'shop', slug: shop.slug })}
                    className="self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#1B4332] dark:border-[#52B788] text-[#1B4332] dark:text-[#52B788] hover:bg-[#1B4332] hover:text-white dark:hover:bg-[#40916C] dark:hover:text-white text-xs font-medium transition-colors cursor-pointer"
                  >
                    View Shop Lookbook <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Trust & How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-[#E5E1D8] dark:border-[#28312C]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <Sparkles className="w-5 h-5 text-[#1B4332] dark:text-[#52B788] mb-3" />
            <h3 className="font-serif text-xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF] mb-2">
              01. Request or instant book
            </h3>
            <p className="text-sm text-[#5C574F] dark:text-[#A8A29A] leading-relaxed">
              Individual wardrobes approve your dates first. Rental shops check live variant stock for immediate checkout.
            </p>
          </div>
          <div>
            <ShieldCheck className="w-5 h-5 text-[#1B4332] dark:text-[#52B788] mb-3" />
            <h3 className="font-serif text-xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF] mb-2">
              02. Separate ₹ deposits
            </h3>
            <p className="text-sm text-[#5C574F] dark:text-[#A8A29A] leading-relaxed">
              Rental fee, refundable security deposit, and delivery charges are always itemized separately before demo checkout.
            </p>
          </div>
          <div>
            <Phone className="w-5 h-5 text-[#1B4332] dark:text-[#52B788] mb-3" />
            <h3 className="font-serif text-xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF] mb-2">
              03. Direct Call &amp; WhatsApp
            </h3>
            <p className="text-sm text-[#5C574F] dark:text-[#A8A29A] leading-relaxed">
              Ask about blouse margin, length, or quick fitting checks directly with the seller before confirming your event dates.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
