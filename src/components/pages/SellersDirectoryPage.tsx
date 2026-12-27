import React, { useMemo, useState } from 'react';
import { ArrowRight, MapPin, Plus, Search, ShieldCheck, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { INDIAN_CITIES } from '../../data/seedData';
import { SellerType } from '../../types/rental';
import { formatINR } from '../../utils/format';
import { BackButton, ContactSellerActions, EmptyState, SafeImage } from '../ui/Primitives';

export const SellersDirectoryPage: React.FC = () => {
  const { sellers, dresses, navigate, user } = useApp();
  const [query, setQuery] = useState('');
  const [city, setCity] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<'all' | SellerType>('all');

  const filteredSellers = useMemo(() => {
    return sellers.filter((s) => {
      if (typeFilter !== 'all' && s.type !== typeFilter) return false;
      if (city !== 'All' && s.city !== city) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hit =
          s.displayName.toLowerCase().includes(q) ||
          s.handle.toLowerCase().includes(q) ||
          s.city.toLowerCase().includes(q) ||
          s.locality.toLowerCase().includes(q) ||
          s.bio.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [sellers, query, city, typeFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <BackButton label="Back" className="mb-3" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-6 border-b border-[#E5E1D8] dark:border-[#28312C]">
        <div>
          <p className="text-xs font-medium text-[#1B4332] dark:text-[#52B788] mb-1">
            Verified closets &amp; rental houses
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
            All Sellers
          </h1>
          <p className="text-sm text-[#5C574F] dark:text-[#A8A29A] mt-1">
            Browse every personal profile and rental shop — tap any profile to see their full Instagram-style wardrobe, call, WhatsApp, or request a booking.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate(user ? { page: 'seller-studio' } : { page: 'register' })}
          className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] dark:hover:bg-[#52B788] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          List Your Wardrobe
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 mb-8">
        <div className="flex items-center gap-2.5 flex-1 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]">
          <Search className="w-4 h-4 text-[#5C574F] dark:text-[#A8A29A] shrink-0" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by seller name, @handle, or locality..."
            className="w-full bg-transparent text-sm text-[#1C1B19] dark:text-[#F4F3EF] placeholder:text-[#8B857B] focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by city"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] text-sm font-medium text-[#1C1B19] dark:text-[#F4F3EF] cursor-pointer"
        >
          <option value="All">All Cities</option>
          {INDIAN_CITIES.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        <div className="inline-flex p-1 rounded-xl bg-[#F2F0EB] dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] shrink-0">
          {([
            ['all', 'All'],
            ['individual', 'Personal'],
            ['shop', 'Shops'],
          ] as const).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setTypeFilter(val)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                typeFilter === val
                  ? 'bg-[#1B4332] dark:bg-[#40916C] text-white'
                  : 'text-[#5C574F] dark:text-[#A8A29A] hover:text-[#1C1B19] dark:hover:text-[#F4F3EF]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* All Seller Profile Cards */}
      {filteredSellers.length === 0 ? (
        <EmptyState
          title="No matching sellers"
          description="Try clearing the search or choosing All Cities."
          actionLabel="Show All Sellers"
          onAction={() => {
            setQuery('');
            setCity('All');
            setTypeFilter('all');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSellers.map((seller) => {
            const sellerDresses = dresses.filter(
              (d) => d.sellerId === seller.id && d.status === 'active'
            );
            const openProfile = () =>
              navigate(
                seller.type === 'individual'
                  ? { page: 'seller', slug: seller.slug }
                  : { page: 'shop', slug: seller.slug }
              );
            const minPrice = sellerDresses.length
              ? Math.min(...sellerDresses.map((d) => d.weekendPrice))
              : null;

            return (
              <article
                key={seller.id}
                className="flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] hover:border-[#1B4332]/50 dark:hover:border-[#52B788]/50 transition-colors"
              >
                {/* Cover Banner */}
                <button
                  type="button"
                  onClick={openProfile}
                  className="relative h-28 w-full overflow-hidden bg-[#F2F0EB] dark:bg-[#1E2521] cursor-pointer block"
                >
                  <SafeImage
                    src={seller.coverImage}
                    alt={seller.displayName}
                    className="w-full h-full object-cover object-center"
                    fallbackTitle={seller.displayName}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur-sm text-white text-[10px] font-semibold uppercase tracking-wider">
                    {seller.type === 'individual' ? 'Personal' : 'Rental Shop'}
                  </span>
                </button>

                {/* Avatar + Identity */}
                <div className="px-5 pt-0 pb-5 flex flex-col flex-1">
                  <div className="flex items-end justify-between -mt-8 mb-3 relative z-10">
                    <button
                      type="button"
                      onClick={openProfile}
                      className="p-0.5 rounded-full bg-gradient-to-tr from-[#1B4332] via-[#40916C] to-[#C6924A] cursor-pointer"
                    >
                      <div className="p-0.5 rounded-full bg-white dark:bg-[#161B18]">
                        <SafeImage
                          src={seller.avatar}
                          alt={seller.displayName}
                          className="w-16 h-16 rounded-full object-cover object-top"
                          fallbackTitle={seller.displayName}
                        />
                      </div>
                    </button>
                    {minPrice !== null && (
                      <span className="text-[11px] font-mono tabular-nums text-[#5C574F] dark:text-[#A8A29A] mb-1">
                        From <strong className="text-[#1C1B19] dark:text-[#F4F3EF]">{formatINR(minPrice)}</strong>
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={openProfile}
                    className="text-left group cursor-pointer"
                  >
                    <h2 className="font-serif text-xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF] group-hover:text-[#1B4332] dark:group-hover:text-[#52B788] flex items-center gap-1.5">
                      <span className="truncate">{seller.displayName}</span>
                      {seller.verificationStatus === 'approved' && (
                        <ShieldCheck className="w-4 h-4 text-[#1B4332] dark:text-[#52B788] shrink-0" />
                      )}
                    </h2>
                    <p className="text-xs text-[#5C574F] dark:text-[#A8A29A]">
                      {seller.handle}
                    </p>
                  </button>

                  {/* Stats Row (Instagram Style) */}
                  <div className="flex items-center gap-3.5 mt-3 text-xs tabular-nums text-[#1C1B19] dark:text-[#F4F3EF]">
                    <span><strong>{seller.posts.length}</strong> posts</span>
                    <span><strong>{sellerDresses.length}</strong> outfits</span>
                    <span><strong>{seller.followers.toLocaleString('en-IN')}</strong> followers</span>
                    <span className="inline-flex items-center gap-0.5 ml-auto font-medium">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                      {seller.rating}
                    </span>
                  </div>

                  <p className="text-xs text-[#5C574F] dark:text-[#A8A29A] leading-relaxed mt-2.5 line-clamp-2">
                    {seller.bio}
                  </p>

                  <p className="text-[11px] text-[#5C574F] dark:text-[#A8A29A] mt-2 flex items-center gap-1">
                    <MapPin className="w-3 h-3 shrink-0" />
                    {seller.locality}, {seller.city}
                  </p>

                  {/* Mini Outfit Preview Grid */}
                  {sellerDresses.length > 0 && (
                    <div className="grid grid-cols-3 gap-1.5 mt-4">
                      {sellerDresses.slice(0, 3).map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => navigate({ page: 'dress', id: d.id })}
                          className="aspect-[3/4] rounded-lg overflow-hidden bg-[#F2F0EB] dark:bg-[#1E2521] cursor-pointer"
                          title={d.title}
                        >
                          <SafeImage
                            src={d.images[0]}
                            alt={d.title}
                            className="w-full h-full object-cover object-top hover:scale-105 transition-transform"
                            fallbackTitle={d.title}
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-auto pt-4 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={openProfile}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] dark:hover:bg-[#52B788] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      View Full Profile <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <div className="flex justify-center">
                      <ContactSellerActions
                        sellerId={seller.id}
                        phone={seller.phone}
                        whatsapp={seller.whatsapp}
                        sellerName={seller.displayName}
                        compact
                      />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
