import React from 'react';
import { Clock, MapPin, ShieldCheck, Star, Store, Truck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/format';
import { BackButton, ContactSellerActions, EmptyState, SafeImage } from '../ui/Primitives';

export const ShopStorefrontPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { sellers, dresses, navigate } = useApp();
  const shop =
    sellers.find((s) => s.slug === slug && s.type === 'shop') ||
    sellers.find((s) => s.slug === slug) ||
    sellers.find((s) => s.type === 'shop');

  if (!shop) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          title="Rental shop not found"
          description="Browse other verified rental houses in our marketplace."
          actionLabel="Open Marketplace"
          onAction={() => navigate({ page: 'marketplace', sellerType: 'shop' })}
        />
      </div>
    );
  }

  const shopDresses = dresses.filter((d) => d.sellerId === shop.id && d.status === 'active');

  return (
    <div className="w-full">
      {/* Full-Width Luxury Lookbook Hero */}
      <section className="relative h-[380px] sm:h-[460px] w-full overflow-hidden bg-[#161B18]">
        <SafeImage
          src={shop.coverImage}
          alt={shop.displayName}
          className="w-full h-full object-cover"
          fallbackTitle={shop.displayName}
        />
        <div className="absolute top-4 left-4 sm:left-8 z-10">
          <BackButton
            label="Back"
            className="px-3 py-1.5 rounded-lg bg-black/50 backdrop-blur-sm text-white hover:text-white hover:bg-black/70"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10 flex items-end">
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-10 sm:pb-14 text-white flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-white/80 mb-2 flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5" /> Verified Rental House · {shop.locality}, {shop.city}
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight flex items-center gap-3">
                {shop.displayName}
                {shop.verificationStatus === 'approved' && (
                  <ShieldCheck className="w-6 h-6 text-[#74C69D] shrink-0" />
                )}
              </h1>
              <p className="text-sm text-white/85 mt-3 leading-relaxed">
                {shop.bio}
              </p>
            </div>
            <div className="shrink-0">
              <ContactSellerActions
                sellerId={shop.id}
                phone={shop.phone}
                whatsapp={shop.whatsapp}
                sellerName={shop.displayName}
                compact
              />
            </div>
          </div>
        </div>
      </section>

      {/* Shop Info Strip */}
      <section className="border-b border-[#E5E1D8] dark:border-[#28312C] bg-white dark:bg-[#161B18]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="flex items-start gap-2.5">
            <Star className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#1C1B19] dark:text-[#F4F3EF] tabular-nums">
                {shop.rating} Rating ({shop.reviewCount} reviews)
              </p>
              <p className="text-[#5C574F] dark:text-[#A8A29A]">{shop.responseTime}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-[#1B4332] dark:text-[#52B788] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">Fitting &amp; Pickup Hours</p>
              <p className="text-[#5C574F] dark:text-[#A8A29A]">{shop.pickupHours || '10:30 AM – 8:00 PM'}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Truck className="w-4 h-4 text-[#1B4332] dark:text-[#52B788] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">Fulfillment</p>
              <p className="text-[#5C574F] dark:text-[#A8A29A]">
                Delivery: {shop.deliveryFee === 0 ? 'Complimentary' : formatINR(shop.deliveryFee)} · Studio pickup free
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-[#1B4332] dark:text-[#52B788] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">Studio Location</p>
              <p className="text-[#5C574F] dark:text-[#A8A29A] line-clamp-2">
                {shop.publicAddressNote || `${shop.locality}, ${shop.city}`}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Shop Story Highlights (if added by the rental shop) */}
      {shop.highlights.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-2">
          <div className="flex items-center gap-5 overflow-x-auto no-scrollbar pb-2">
            {shop.highlights.map((hl) => (
              <div key={hl.id} className="flex flex-col items-center gap-1.5 shrink-0 w-20 text-center">
                <div className="p-0.5 rounded-full bg-gradient-to-tr from-[#1B4332] via-[#40916C] to-[#C6924A]">
                  <div className="p-0.5 rounded-full bg-[#FAF9F6] dark:bg-[#0E110F]">
                    <SafeImage
                      src={hl.coverImage}
                      alt={hl.title}
                      className="w-16 h-16 rounded-full object-cover object-top"
                      fallbackTitle={hl.title}
                    />
                  </div>
                </div>
                <span className="text-[11px] font-medium text-[#1C1B19] dark:text-[#F4F3EF] truncate w-full">
                  {hl.title}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Curated Collections */}
      {shop.collections.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <h2 className="font-serif text-3xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF] mb-8">
            Seasonal Lookbook Chapters
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {shop.collections.map((col, idx) => (
              <div
                key={col.id}
                className="group relative aspect-[16/10] rounded-xl overflow-hidden bg-[#F2F0EB] dark:bg-[#161B18]"
              >
                <SafeImage
                  src={col.coverImage}
                  alt={col.title}
                  className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex items-end p-6 text-white">
                  <div>
                    <p className="text-xs text-white/80 mb-1">Chapter 0{idx + 1}</p>
                    <h3 className="font-serif text-2xl font-semibold">{col.title}</h3>
                    <p className="text-sm text-white/85 mt-1">{col.subtitle}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Multi-Size Instant-Book Catalogue */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#E5E1D8] dark:border-[#28312C]">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-serif text-3xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
              Available for instant booking
            </h2>
            <p className="text-sm text-[#5C574F] dark:text-[#A8A29A] mt-1">
              Live size variants maintained in-house with complimentary steam finishing.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {shopDresses.map((dress) => (
            <article key={dress.id} className="group flex flex-col">
              <button
                onClick={() => navigate({ page: 'dress', id: dress.id })}
                className="aspect-[3/4] rounded-xl overflow-hidden bg-[#F2F0EB] dark:bg-[#161B18] mb-3.5 block cursor-pointer"
              >
                <SafeImage
                  src={dress.images[0]}
                  alt={dress.title}
                  className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                />
              </button>
              <p className="text-xs text-[#5C574F] dark:text-[#A8A29A] mb-1">
                {dress.category} · {dress.occasion}
              </p>
              <button
                onClick={() => navigate({ page: 'dress', id: dress.id })}
                className="text-left font-serif text-lg font-medium text-[#1C1B19] dark:text-[#F4F3EF] hover:text-[#1B4332] cursor-pointer"
              >
                {dress.title}
              </button>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(dress.variants || dress.sizes.map((s) => ({ id: s, size: s, color: dress.color, stock: 1 }))).map(
                  (v) => (
                    <span
                      key={v.id}
                      className={`text-[11px] font-mono px-2 py-0.5 rounded border ${
                        v.stock > 0
                          ? 'border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF]'
                          : 'border-dashed border-[#D8D2C5] text-[#8B857B] line-through'
                      }`}
                    >
                      {v.size}
                    </span>
                  )
                )}
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#E5E1D8] dark:border-[#28312C] flex items-center justify-between tabular-nums">
                <span className="font-semibold text-sm text-[#1C1B19] dark:text-[#F4F3EF]">
                  {formatINR(dress.weekendPrice)}{' '}
                  <span className="font-normal text-xs text-[#5C574F] dark:text-[#A8A29A]">/ 3 days</span>
                </span>
                <button
                  onClick={() => navigate({ page: 'dress', id: dress.id })}
                  className="text-xs font-semibold text-[#1B4332] dark:text-[#52B788] hover:underline cursor-pointer"
                >
                  Check dates →
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
