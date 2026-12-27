import React, { useState } from 'react';
import {
  Bookmark,
  Grid3X3,
  Heart,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Star,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SellerPost, StoryHighlight } from '../../types/rental';
import { formatINR } from '../../utils/format';
import { BackButton, ContactSellerActions, EmptyState, Modal, SafeImage } from '../ui/Primitives';

export const IndividualStorefrontPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { sellers, dresses, user, navigate, toggleFollowSeller, toggleFavorite } = useApp();
  const seller =
    sellers.find((s) => s.slug === slug && s.type === 'individual') ||
    sellers.find((s) => s.slug === slug) ||
    sellers.find((s) => s.type === 'individual');

  const [tab, setTab] = useState<'posts' | 'dresses' | 'edits' | 'reviews'>('posts');
  const [activeStory, setActiveStory] = useState<StoryHighlight | null>(null);
  const [activePost, setActivePost] = useState<SellerPost | null>(null);

  if (!seller) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          title="Seller profile not found"
          description="Explore other individual wardrobes in the marketplace."
          actionLabel="Browse Marketplace"
          onAction={() => navigate({ page: 'marketplace' })}
        />
      </div>
    );
  }

  const sellerDresses = dresses.filter((d) => d.sellerId === seller.id && d.status === 'active');
  const isFollowing = Boolean(user?.followingSellerIds.includes(seller.id));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <BackButton label="Back" className="mb-3" />
      {/* Subtle Editorial Cover Strip + Floating Featured Preview */}
      <div className="relative h-40 sm:h-52 rounded-2xl overflow-hidden bg-[#F2F0EB] dark:bg-[#161B18] mb-6 sm:mb-8">
        <SafeImage
          src={seller.coverImage}
          alt={seller.displayName}
          className="w-full h-full object-cover object-center"
          fallbackTitle={seller.displayName}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent flex items-end justify-between p-4 sm:p-6">
          <p className="text-xs font-medium text-white/90 tracking-wide">
            Individual Wardrobe Archive · {seller.locality}, {seller.city}
          </p>
          {sellerDresses[0] && (
            <button
              onClick={() => navigate({ page: 'dress', id: sellerDresses[0].id })}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/95 text-[#1C1B19] text-xs font-semibold hover:bg-white cursor-pointer"
            >
              Featured · {formatINR(sellerDresses[0].weekendPrice)}
            </button>
          )}
        </div>
      </div>

      {/* Instagram-Style Profile Header */}
      <section className="flex flex-col sm:flex-row gap-6 sm:gap-10 items-start sm:items-center mb-8">
        {/* Avatar with Botanical Story Ring */}
        <button
          onClick={() => seller.highlights[0] && setActiveStory(seller.highlights[0])}
          className="relative p-1 rounded-full bg-gradient-to-tr from-[#1B4332] via-[#40916C] to-[#C6924A] shrink-0 cursor-pointer hover:scale-[1.03] transition-transform"
          aria-label="View latest story"
        >
          <div className="p-0.5 rounded-full bg-[#FAF9F6] dark:bg-[#0E110F]">
            <SafeImage
              src={seller.avatar}
              alt={seller.displayName}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover object-top"
              fallbackTitle={seller.displayName}
            />
          </div>
        </button>

        {/* Identity + Stats + Actions */}
        <div className="flex-1 min-w-0 space-y-4 w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF] flex items-center gap-2">
                {seller.displayName}
                {seller.verificationStatus === 'approved' && (
                  <ShieldCheck className="w-5 h-5 text-[#1B4332] dark:text-[#52B788] shrink-0" />
                )}
              </h1>
              <p className="text-sm text-[#5C574F] dark:text-[#A8A29A]">{seller.handle}</p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => toggleFollowSeller(seller.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isFollowing
                    ? 'bg-[#E8F2EC] dark:bg-[#1E2521] text-[#1B4332] dark:text-[#52B788] border border-[#1B4332]/25'
                    : 'bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] text-white'
                }`}
              >
                {isFollowing ? <UserCheck className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                {isFollowing ? 'Following' : 'Follow'}
              </button>
              <ContactSellerActions
                sellerId={seller.id}
                phone={seller.phone}
                whatsapp={seller.whatsapp}
                sellerName={seller.displayName}
                compact
              />
            </div>
          </div>

          {/* Metrics Row */}
          <div className="flex items-center gap-6 sm:gap-8 text-sm tabular-nums">
            <div>
              <span className="font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">{seller.posts.length}</span>{' '}
              <span className="text-[#5C574F] dark:text-[#A8A29A]">posts</span>
            </div>
            <div>
              <span className="font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">{sellerDresses.length}</span>{' '}
              <span className="text-[#5C574F] dark:text-[#A8A29A]">outfits</span>
            </div>
            <div>
              <span className="font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                {seller.followers.toLocaleString('en-IN')}
              </span>{' '}
              <span className="text-[#5C574F] dark:text-[#A8A29A]">followers</span>
            </div>
            <div className="inline-flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span className="font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">{seller.rating}</span>
            </div>
          </div>

          {/* Bio & Location */}
          <div className="text-sm text-[#1C1B19] dark:text-[#F4F3EF] space-y-1 max-w-2xl">
            <p className="leading-relaxed">{seller.bio}</p>
            <p className="text-xs text-[#5C574F] dark:text-[#A8A29A] flex flex-wrap items-center gap-2 pt-0.5">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {seller.locality}, {seller.city}
              </span>
              <span>·</span>
              <span>{seller.responseTime}</span>
              <span>·</span>
              <span>Request-to-book approval</span>
            </p>
          </div>
        </div>
      </section>

      {/* Story Highlights Carousel */}
      {seller.highlights.length > 0 && (
        <section className="flex items-center gap-5 overflow-x-auto no-scrollbar pb-4 mb-6">
          {seller.highlights.map((hl) => (
            <button
              key={hl.id}
              onClick={() => setActiveStory(hl)}
              className="flex flex-col items-center gap-1.5 shrink-0 group cursor-pointer"
            >
              <div className="p-0.5 rounded-full border-2 border-[#D8D2C5] dark:border-[#28312C] group-hover:border-[#1B4332] dark:group-hover:border-[#52B788] transition-colors">
                <SafeImage
                  src={hl.coverImage}
                  alt={hl.title}
                  className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full object-cover object-top"
                  fallbackTitle={hl.title}
                />
              </div>
              <span className="text-xs font-medium text-[#1C1B19] dark:text-[#F4F3EF] max-w-[76px] truncate">
                {hl.title}
              </span>
            </button>
          ))}
        </section>
      )}

      {/* Instagram-style Tab Navigation */}
      <div className="border-t border-[#E5E1D8] dark:border-[#28312C] flex items-center justify-center gap-6 sm:gap-12 mb-6">
        {([
          ['posts', 'Posts', Grid3X3],
          ['dresses', 'Rentals', ShoppingBag],
          ['edits', 'Edits', Bookmark],
          ['reviews', 'Reviews', Star],
        ] as const).map(([key, label, Icon]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-1.5 py-3.5 text-xs font-semibold tracking-wide border-t-2 -mt-[1px] transition-colors cursor-pointer ${
              tab === key
                ? 'border-[#1B4332] dark:border-[#52B788] text-[#1B4332] dark:text-[#52B788]'
                : 'border-transparent text-[#5C574F] dark:text-[#A8A29A] hover:text-[#1C1B19] dark:hover:text-[#F4F3EF]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Tab 1: Instagram Posts Grid */}
      {tab === 'posts' && (
        seller.posts.length === 0 ? (
          <EmptyState title="No posts yet" description="This seller hasn't shared lookbook posts yet." />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-3">
            {seller.posts.map((post) => (
              <button
                key={post.id}
                onClick={() => setActivePost(post)}
                className="group relative aspect-square overflow-hidden rounded-md sm:rounded-lg bg-[#F2F0EB] dark:bg-[#161B18] cursor-pointer"
              >
                <SafeImage
                  src={post.image}
                  alt={post.caption}
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  fallbackTitle={post.tag || 'Post'}
                />
                <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-3 text-white text-xs">
                  <div className="flex items-center gap-1.5 font-semibold mb-1">
                    <Heart className="w-4 h-4 fill-white" /> {post.likes}
                  </div>
                  <span className="line-clamp-2 text-center text-[11px] text-white/90">
                    {post.caption}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )
      )}

      {/* Tab 2: Available Rental Dresses */}
      {tab === 'dresses' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sellerDresses.map((dress) => {
            const isFav = user?.favorites.includes(dress.id);
            return (
              <article key={dress.id} className="group">
                <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#F2F0EB] dark:bg-[#161B18] mb-3">
                  <button onClick={() => navigate({ page: 'dress', id: dress.id })} className="w-full h-full block cursor-pointer">
                    <SafeImage
                      src={dress.images[0]}
                      alt={dress.title}
                      className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  </button>
                  <button
                    onClick={() => toggleFavorite(dress.id)}
                    aria-label="Favorite"
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/90 dark:bg-[#0E110F]/85 cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-[#1B4332] text-[#1B4332]' : ''}`} />
                  </button>
                </div>
                <button
                  onClick={() => navigate({ page: 'dress', id: dress.id })}
                  className="font-serif text-lg font-medium text-left text-[#1C1B19] dark:text-[#F4F3EF] hover:text-[#1B4332] cursor-pointer"
                >
                  {dress.title}
                </button>
                <p className="text-sm tabular-nums text-[#5C574F] dark:text-[#A8A29A] mt-0.5">
                  <strong className="text-[#1C1B19] dark:text-[#F4F3EF]">{formatINR(dress.weekendPrice)}</strong> / 3 days · Deposit {formatINR(dress.securityDeposit)}
                </p>
              </article>
            );
          })}
        </div>
      )}

      {/* Tab 3: Curated Edits */}
      {tab === 'edits' && (
        seller.collections.length === 0 ? (
          <EmptyState title="No curated edits yet" description="Browse all outfits in the Rentals tab." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {seller.collections.map((col) => (
              <div
                key={col.id}
                className="rounded-xl overflow-hidden bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <SafeImage src={col.coverImage} alt={col.title} className="w-full h-full object-cover object-top" />
                </div>
                <div className="p-5">
                  <h3 className="font-serif text-xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                    {col.title}
                  </h3>
                  <p className="text-sm text-[#5C574F] dark:text-[#A8A29A] mt-1">{col.subtitle}</p>
                  <button
                    onClick={() => setTab('dresses')}
                    className="mt-4 text-xs font-semibold text-[#1B4332] dark:text-[#52B788] hover:underline cursor-pointer"
                  >
                    Explore {col.dressIds.length} outfits →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Tab 4: Reviews */}
      {tab === 'reviews' && (
        seller.reviews.length === 0 ? (
          <EmptyState title="No reviews yet" description="Verified renter feedback will appear here." />
        ) : (
          <div className="space-y-4">
            {seller.reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-5 rounded-xl bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]"
              >
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                    {rev.authorName}
                  </span>
                  <span className="tabular-nums text-[#5C574F] dark:text-[#A8A29A]">
                    {rev.rating}.0 ★ · {rev.date}
                  </span>
                </div>
                <p className="text-sm text-[#5C574F] dark:text-[#A8A29A]">{rev.comment}</p>
                {rev.sellerReply && (
                  <div className="mt-3 p-3 rounded-lg bg-[#F2F0EB] dark:bg-[#1E2521] text-xs">
                    <span className="font-semibold text-[#1B4332] dark:text-[#52B788]">
                      Reply from {seller.displayName}:
                    </span>{' '}
                    {rev.sellerReply}
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      )}

      {/* Story Highlight Viewer Modal */}
      {activeStory && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setActiveStory(null)}
        >
          <div
            className="relative w-full max-w-sm aspect-[9/16] rounded-2xl overflow-hidden bg-black shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute top-3 left-3 right-3 h-1 bg-white/30 rounded-full overflow-hidden z-20">
              <div className="h-full bg-white animate-story-progress" />
            </div>
            <div className="absolute top-6 left-4 right-4 flex items-center justify-between z-20 text-white">
              <div className="flex items-center gap-2">
                <SafeImage src={seller.avatar} alt={seller.displayName} className="w-8 h-8 rounded-full object-cover" />
                <div>
                  <p className="text-xs font-semibold leading-none">{activeStory.title}</p>
                  <p className="text-[11px] text-white/75">{activeStory.date}</p>
                </div>
              </div>
              <button onClick={() => setActiveStory(null)} className="p-1.5 rounded-full bg-black/40">
                <X className="w-4 h-4" />
              </button>
            </div>
            <SafeImage src={activeStory.coverImage} alt={activeStory.title} className="w-full h-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/85 via-black/40 to-transparent text-white space-y-3">
              <p className="text-sm leading-relaxed">{activeStory.caption}</p>
              <button
                onClick={() => {
                  setActiveStory(null);
                  setTab('dresses');
                }}
                className="w-full py-2.5 rounded-lg bg-white text-[#1C1B19] text-xs font-semibold"
              >
                Shop Available Outfits
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Post Detail Modal */}
      <Modal
        open={Boolean(activePost)}
        onClose={() => setActivePost(null)}
        title={seller.handle}
        size="lg"
      >
        {activePost && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="aspect-[3/4] rounded-xl overflow-hidden bg-[#F2F0EB] dark:bg-[#1E2521]">
              <SafeImage src={activePost.image} alt={activePost.caption} className="w-full h-full object-cover object-top" />
            </div>
            <div className="flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <p className="text-sm text-[#1C1B19] dark:text-[#F4F3EF] leading-relaxed">
                  {activePost.caption}
                </p>
                <p className="text-xs text-[#5C574F] dark:text-[#A8A29A]">
                  {activePost.likes} likes · {activePost.date}
                </p>
              </div>
              <div className="space-y-2.5">
                {activePost.linkedDressId && (
                  <button
                    onClick={() => {
                      const id = activePost.linkedDressId!;
                      setActivePost(null);
                      navigate({ page: 'dress', id });
                    }}
                    className="w-full py-2.5 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-sm font-medium cursor-pointer"
                  >
                    Rent This Outfit
                  </button>
                )}
                <ContactSellerActions
                  sellerId={seller.id}
                  dressId={activePost.linkedDressId}
                  phone={seller.phone}
                  whatsapp={seller.whatsapp}
                  sellerName={seller.displayName}
                />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
