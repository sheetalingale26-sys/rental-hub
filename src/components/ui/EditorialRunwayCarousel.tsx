import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Heart,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DressListing, SellerProfile } from '../../types/rental';
import { formatINR } from '../../utils/format';
import { SafeImage } from './Primitives';

type RunwayChapter = {
  id: string;
  label: string;
  heading: string;
  subtitle: string;
  dresses: DressListing[];
  heroImage: string;
};

const SWATCH_MAP: Array<[RegExp, string]> = [
  [/emerald|teal|forest/i, '#1B4332'],
  [/sage|mint|olive/i, '#7C9885'],
  [/ivory|cream|white/i, '#F3EEE3'],
  [/champagne|gold|beige/i, '#DEC69A'],
  [/plum|wine/i, '#5A2A43'],
  [/burgundy|maroon/i, '#6E1E2B'],
  [/crimson|red|ruby/i, '#8B1E24'],
  [/rose|blush|pink/i, '#D49BA1'],
  [/ochre|marigold|yellow|mustard/i, '#D99B26'],
  [/navy|blue|royal/i, '#1F3A5F'],
  [/black|charcoal/i, '#1F1F1D'],
];

function getSwatchColor(colorName: string): string {
  for (const [pattern, hex] of SWATCH_MAP) {
    if (pattern.test(colorName)) return hex;
  }
  return '#8D7B68';
}

// Alternating staggered gallery offsets matching the editorial runway lookbook
const STAGGER_PRESETS = [
  { align: 'self-start mt-6', imgClass: 'w-[220px] sm:w-[250px] h-[300px] sm:h-[340px]', sideText: true },
  { align: 'self-end mb-6', imgClass: 'w-[205px] sm:w-[235px] h-[270px] sm:h-[310px]', sideText: false },
  { align: 'self-center -mt-4', imgClass: 'w-[230px] sm:w-[265px] h-[320px] sm:h-[370px]', sideText: true },
  { align: 'self-start mt-12', imgClass: 'w-[200px] sm:w-[228px] h-[265px] sm:h-[305px]', sideText: false },
];

export const EditorialRunwayCarousel: React.FC = () => {
  const { dresses, sellers, user, toggleFavorite, navigate } = useApp();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Smooth drag-to-scroll state
  const dragState = useRef<{ down: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    down: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeChapterId, setActiveChapterId] = useState<string>('lehengas');
  const [hoveredDressId, setHoveredDressId] = useState<string | null>(null);
  const [quickViewDress, setQuickViewDress] = useState<DressListing | null>(null);
  const [quickViewImgIdx, setQuickViewImgIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [cursorHint, setCursorHint] = useState<{ visible: boolean; x: number; y: number }>({
    visible: false,
    x: 0,
    y: 0,
  });

  const activeDresses = useMemo(
    () => dresses.filter((d) => d.status === 'active'),
    [dresses]
  );

  // Organize into 3 cohesive editorial runway chapters without repeating outfits
  const chapters = useMemo<RunwayChapter[]>(() => {
    const lehengas = activeDresses.filter((d) => d.category === 'Lehenga');
    const sarees = activeDresses.filter((d) => d.category === 'Saree');
    const couture = activeDresses.filter(
      (d) => d.category !== 'Lehenga' && d.category !== 'Saree'
    );

    const list: RunwayChapter[] = [];
    if (lehengas.length > 0) {
      list.push({
        id: 'lehengas',
        label: 'Lehengas',
        heading: 'LEHENGAS',
        subtitle: 'Bridal, sangeet & courtyard zardozi',
        dresses: lehengas,
        heroImage: lehengas[0].images[0],
      });
    }
    if (sarees.length > 0) {
      list.push({
        id: 'sarees',
        label: 'Sarees',
        heading: 'SAREES',
        subtitle: 'Organza, handloom silk & pre-draped gowns',
        dresses: sarees,
        heroImage: sarees[0].images[0],
      });
    }
    if (couture.length > 0) {
      list.push({
        id: 'couture',
        label: 'Couture & Sets',
        heading: 'COUTURE',
        subtitle: 'Anarkalis, reception gowns & sherwanis',
        dresses: couture,
        heroImage: couture[0].images[0],
      });
    }
    return list;
  }, [activeDresses]);

  const sellerById = useMemo(() => {
    const map = new Map<string, SellerProfile>();
    sellers.forEach((s) => map.set(s.id, s));
    return map;
  }, [sellers]);

  // Reset modal controls when opening quickview
  const openQuickView = (dress: DressListing) => {
    setQuickViewDress(dress);
    setQuickViewImgIdx(0);
    setSelectedSize(dress.sizes[0] || '');
  };

  // Close quickview on Escape & lock scroll gently
  useEffect(() => {
    if (!quickViewDress) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQuickViewDress(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [quickViewDress]);

  // Update progress bar & active chapter on scroll
  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
    setScrollProgress(Math.min(1, Math.max(0, el.scrollLeft / maxScroll)));

    let current = chapters[0]?.id || 'lehengas';
    for (const ch of chapters) {
      const node = chapterRefs.current[ch.id];
      if (!node) continue;
      const offset = node.offsetLeft - el.scrollLeft;
      if (offset <= 220) current = ch.id;
    }
    setActiveChapterId(current);
  };

  // Pointer drag scrolling
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('a')) return;
    const el = trackRef.current;
    if (!el) return;
    dragState.current = {
      down: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setCursorHint({
      visible: true,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });

    if (!dragState.current.down) return;
    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 5) {
      dragState.current.moved = true;
      setIsDragging(true);
    }
    if (dragState.current.moved) {
      el.scrollLeft = dragState.current.scrollLeft - dx * 1.15;
    }
  };

  const endDrag = () => {
    dragState.current.down = false;
    setTimeout(() => {
      dragState.current.moved = false;
      setIsDragging(false);
    }, 40);
  };

  const scrollByAmount = (delta: number) => {
    trackRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const scrollToChapter = (chapterId: string) => {
    const el = trackRef.current;
    const target = chapterRefs.current[chapterId];
    if (!el || !target) return;
    el.scrollTo({
      left: Math.max(0, target.offsetLeft - 32),
      behavior: 'smooth',
    });
    setActiveChapterId(chapterId);
  };

  if (chapters.length === 0) return null;

  const quickViewSeller = quickViewDress ? sellerById.get(quickViewDress.sellerId) : undefined;
  const quickViewIsFav = quickViewDress ? user?.favorites.includes(quickViewDress.id) : false;

  return (
    <section className="w-full border-t border-b border-[#E5E1D8] dark:border-[#28312C] bg-[#F6F3ED] dark:bg-[#111513] overflow-hidden">
      {/* Subtle Top Editorial Control Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1B4332] dark:text-[#74C69D] mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Interactive Runway Edit
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
            Lookbook Showcase
          </h2>
          <p className="text-xs sm:text-sm text-[#5C574F] dark:text-[#A8A29A] mt-1">
            Drag or glide sideways to browse by category, hover for fabric detail, and tap Quickview for sizes &amp; shades.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Chapter Jump Controls */}
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/80 dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]">
            {chapters.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => scrollToChapter(ch.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors whitespace-nowrap cursor-pointer ${
                  activeChapterId === ch.id
                    ? 'bg-[#1C1B19] text-[#FAF9F6] dark:bg-[#F4F3EF] dark:text-[#0E110F]'
                    : 'text-[#5C574F] dark:text-[#A8A29A] hover:text-[#1C1B19] dark:hover:text-[#F4F3EF]'
                }`}
              >
                {ch.label}
              </button>
            ))}
          </div>

          {/* Prev / Next Scroll Arrows */}
          <div className="hidden sm:inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByAmount(-420)}
              aria-label="Scroll lookbook left"
              className="w-9 h-9 rounded-full flex items-center justify-center border border-[#D8D2C5] dark:border-[#28312C] bg-white dark:bg-[#161B18] text-[#1C1B19] dark:text-[#F4F3EF] hover:border-[#1B4332] dark:hover:border-[#52B788] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(420)}
              aria-label="Scroll lookbook right"
              className="w-9 h-9 rounded-full flex items-center justify-center border border-[#D8D2C5] dark:border-[#28312C] bg-white dark:bg-[#161B18] text-[#1C1B19] dark:text-[#F4F3EF] hover:border-[#1B4332] dark:hover:border-[#52B788] transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Staggered Editorial Gallery Track */}
      <div className="relative">
        {/* Soft drag indicator ring visible on desktop pointer hover */}
        {cursorHint.visible && !hoveredDressId && (
          <div
            aria-hidden="true"
            className={`hidden lg:flex items-center justify-center pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#1C1B19]/50 dark:border-[#F4F3EF]/50 bg-[#FAF9F6]/65 dark:bg-[#0E110F]/65 backdrop-blur-xs transition-[width,height,opacity] duration-150 ${
              isDragging ? 'w-14 h-8 opacity-100' : 'w-9 h-9 opacity-75'
            }`}
            style={{ left: cursorHint.x, top: cursorHint.y }}
          >
            <span className="text-[8px] font-bold uppercase tracking-[0.14em] text-[#1C1B19] dark:text-[#F4F3EF]">
              {isDragging ? '← →' : ''}
            </span>
          </div>
        )}

        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerLeave={() => {
            endDrag();
            setCursorHint((c) => ({ ...c, visible: false }));
          }}
          className={`flex items-stretch gap-10 sm:gap-14 overflow-x-auto no-scrollbar px-5 sm:px-12 lg:px-16 py-6 sm:py-8 min-h-[470px] sm:min-h-[560px] select-none ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {chapters.map((chapter, chIdx) => (
            <div
              key={chapter.id}
              ref={(node) => {
                chapterRefs.current[chapter.id] = node;
              }}
              className="flex items-stretch gap-8 sm:gap-12 shrink-0"
            >
              {/* Chapter Title Marker (matching SWEATERS / DRESSES divider in reference video) */}
              <div className="relative flex items-center shrink-0 w-[290px] sm:w-[370px] h-[420px] sm:h-[490px] self-center">
                {/* Editorial Portrait pushed right behind the bold serif title */}
                <div className="ml-auto w-[210px] sm:w-[270px] h-full overflow-hidden bg-[#ECE7DC] dark:bg-[#19201C] shadow-sm">
                  <SafeImage
                    src={chapter.heroImage}
                    alt={chapter.heading}
                    className="w-full h-full object-cover object-top"
                    fallbackTitle={chapter.heading}
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#F6F3ED]/95 via-[#F6F3ED]/25 to-transparent dark:from-[#111513]/95 dark:via-[#111513]/25 dark:to-transparent pointer-events-none" />
                </div>

                {/* Bold Overlapping Display Typography */}
                <div className="absolute left-0 top-1/2 -translate-y-1/2 z-10 pr-4 max-w-[230px] sm:max-w-[280px]">
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#1B4332] dark:text-[#74C69D] mb-2">
                    0{chIdx + 1} · {chapter.dresses.length}{' '}
                    {chapter.dresses.length === 1 ? 'OUTFIT' : 'OUTFITS'}
                  </p>
                  <h3 className="font-sans text-3xl sm:text-5xl font-black tracking-[0.06em] uppercase text-[#1C1B19] dark:text-[#F4F3EF] leading-none">
                    {chapter.heading}
                  </h3>
                  <p className="mt-2.5 text-xs text-[#5C574F] dark:text-[#B4AFA6] leading-relaxed">
                    {chapter.subtitle}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'marketplace', category: chapter.id === 'lehengas' ? 'Lehenga' : chapter.id === 'sarees' ? 'Saree' : 'All' })}
                    className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#1C1B19] dark:text-[#F4F3EF] border-b border-[#1C1B19] dark:border-[#F4F3EF] pb-0.5 hover:text-[#1B4332] hover:border-[#1B4332] dark:hover:text-[#74C69D] dark:hover:border-[#74C69D] transition-colors cursor-pointer"
                  >
                    Shop All <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Staggered Runway Outfit Cards */}
              {chapter.dresses.map((dress, idx) => {
                const preset = STAGGER_PRESETS[(idx + chIdx) % STAGGER_PRESETS.length];
                const isFav = user?.favorites.includes(dress.id);
                const isHovered = hoveredDressId === dress.id;
                const seller = sellerById.get(dress.sellerId);
                const fabricDetailImg = dress.images[0];

                return (
                  <article
                    key={dress.id}
                    onMouseEnter={() => setHoveredDressId(dress.id)}
                    onMouseLeave={() => setHoveredDressId(null)}
                    className={`group relative flex shrink-0 ${preset.align} ${
                      preset.sideText
                        ? 'flex-col sm:flex-row sm:items-end gap-4 sm:gap-5'
                        : 'flex-col gap-3.5'
                    }`}
                  >
                    {/* Subtle Hover Fabric / Detail Close-up Sheet (like video 00:05-00:06) */}
                    {isHovered && (
                      <div
                        aria-hidden="true"
                        className="hidden lg:block absolute -right-10 -top-6 w-48 h-64 overflow-hidden shadow-2xl border border-[#E5E1D8] dark:border-[#28312C] bg-[#ECE7DC] dark:bg-[#19201C] pointer-events-none z-0 opacity-95 transition-all duration-500 animate-fade-in-up"
                      >
                        <SafeImage
                          src={fabricDetailImg}
                          alt=""
                          className="w-full h-full object-cover object-center scale-[2.15]"
                          fallbackTitle={dress.title}
                        />
                        <div className="absolute bottom-2 left-2 right-2 px-2 py-1 bg-white/85 dark:bg-[#0E110F]/85 backdrop-blur-xs text-[9px] font-semibold uppercase tracking-[0.14em] text-[#1C1B19] dark:text-[#F4F3EF]">
                          {dress.color} · Weave Zoom
                        </div>
                      </div>
                    )}

                    {/* Borderless Studio Portrait */}
                    <div
                      className={`relative z-10 overflow-hidden bg-[#ECE7DC] dark:bg-[#19201C] ${preset.imgClass} shrink-0`}
                    >
                      <button
                        type="button"
                        onClick={() => openQuickView(dress)}
                        className="block w-full h-full cursor-pointer text-left"
                        aria-label={`Quick view ${dress.title}`}
                      >
                        <SafeImage
                          src={dress.images[0]}
                          alt={dress.title}
                          className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                          fallbackTitle={dress.title}
                        />
                      </button>

                      {/* Minimal Wishlist Heart (top-left, like reference video) */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(dress.id);
                        }}
                        aria-label={isFav ? 'Remove from favorites' : 'Save outfit'}
                        className="absolute top-3 left-3 w-8 h-8 rounded-full bg-white/90 dark:bg-[#0E110F]/85 flex items-center justify-center text-[#1C1B19] dark:text-[#F4F3EF] hover:scale-105 transition-transform cursor-pointer"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            isFav
                              ? 'fill-[#1B4332] text-[#1B4332] dark:fill-[#52B788] dark:text-[#52B788]'
                              : ''
                          }`}
                        />
                      </button>

                      {/* Subtle swatch dot */}
                      <span
                        title={dress.color}
                        className="absolute bottom-3 right-3 w-3 h-3 rounded-full border border-white/90 shadow-xs"
                        style={{ backgroundColor: getSwatchColor(dress.color) }}
                      />
                    </div>

                    {/* Floating Minimal Outfit Info + Bordered QUICKVIEW Button */}
                    <div
                      className={`relative z-10 flex flex-col ${
                        preset.sideText ? 'sm:w-[175px] pb-1' : 'w-[220px] sm:w-[235px]'
                      }`}
                    >
                      <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#5C574F] dark:text-[#A8A29A] mb-1 truncate">
                        {seller ? seller.handle : dress.city}
                      </p>
                      <button
                        type="button"
                        onClick={() => openQuickView(dress)}
                        className="text-left text-xs sm:text-[13px] font-bold uppercase tracking-[0.06em] leading-snug text-[#1C1B19] dark:text-[#F4F3EF] hover:text-[#1B4332] dark:hover:text-[#74C69D] transition-colors cursor-pointer line-clamp-2"
                      >
                        {dress.title}
                      </button>
                      <p className="mt-1.5 text-xs font-medium tabular-nums text-[#5C574F] dark:text-[#A8A29A]">
                        {formatINR(dress.weekendPrice)}{' '}
                        <span className="text-[10px] uppercase tracking-wider">/ 3 days</span>
                      </p>

                      <button
                        type="button"
                        onClick={() => openQuickView(dress)}
                        className="mt-3 self-start px-3.5 py-1.5 border border-[#1C1B19] dark:border-[#E5E1D8] text-[10px] font-bold uppercase tracking-[0.16em] text-[#1C1B19] dark:text-[#F4F3EF] bg-transparent hover:bg-[#1C1B19] hover:text-[#FAF9F6] dark:hover:bg-[#F4F3EF] dark:hover:text-[#0E110F] transition-colors cursor-pointer"
                      >
                        Quickview
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ))}

          {/* End Spacer CTA to Browse Full Marketplace */}
          <div className="shrink-0 self-center flex flex-col items-start justify-center w-[240px] pr-12 pl-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1B4332] dark:text-[#74C69D] mb-2">
              Full Collection
            </p>
            <h3 className="font-serif text-3xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF] leading-tight mb-4">
              Filter by city, budget &amp; size.
            </h3>
            <button
              type="button"
              onClick={() => navigate({ page: 'marketplace' })}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] dark:hover:bg-[#52B788] text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
            >
              Open Marketplace <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Minimal Scroll Progress Track */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-9 pt-2 flex items-center gap-4">
        <div className="flex-1 h-[1.5px] bg-[#E2DDD2] dark:bg-[#28312C] overflow-hidden">
          <div
            className="h-full bg-[#1B4332] dark:bg-[#52B788] transition-[width] duration-150"
            style={{ width: `${Math.max(10, scrollProgress * 100)}%` }}
          />
        </div>
        <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#5C574F] dark:text-[#A8A29A] shrink-0">
          {activeDresses.length} outfits · Drag to explore
        </span>
      </div>

      {/* Split-Panel Interactive Quickview Modal (matching reference video 00:08–00:09) */}
      {quickViewDress && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs animate-fade-in-up"
          onClick={() => setQuickViewDress(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view ${quickViewDress.title}`}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl bg-[#FAF9F6] dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2 max-h-[92vh]"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setQuickViewDress(null)}
              aria-label="Close quickview"
              className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-white/90 dark:bg-[#0E110F]/85 border border-[#E5E1D8] dark:border-[#28312C] flex items-center justify-center text-[#1C1B19] dark:text-[#F4F3EF] hover:bg-[#1C1B19] hover:text-white dark:hover:bg-[#F4F3EF] dark:hover:text-[#0E110F] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Left Column: Full Editorial Photo + View Thumbnails */}
            <div className="relative bg-[#ECE7DC] dark:bg-[#111513] flex flex-col">
              <div className="relative aspect-[4/5] md:aspect-auto md:flex-1 min-h-[300px] overflow-hidden">
                <SafeImage
                  src={quickViewDress.images[quickViewImgIdx] || quickViewDress.images[0]}
                  alt={quickViewDress.title}
                  className="w-full h-full object-cover object-top"
                  fallbackTitle={quickViewDress.title}
                />
              </div>

              {quickViewDress.images.length > 1 && (
                <div className="flex items-center gap-2 p-3 bg-white/75 dark:bg-[#0E110F]/75 border-t border-[#E5E1D8] dark:border-[#28312C] overflow-x-auto">
                  {quickViewDress.images.map((img, i) => (
                    <button
                      key={`${quickViewDress.id}-qv-${i}`}
                      type="button"
                      onClick={() => setQuickViewImgIdx(i)}
                      className={`w-12 h-14 overflow-hidden shrink-0 border-2 transition-colors cursor-pointer ${
                        quickViewImgIdx === i
                          ? 'border-[#1B4332] dark:border-[#52B788]'
                          : 'border-transparent opacity-65 hover:opacity-100'
                      }`}
                    >
                      <SafeImage
                        src={img}
                        alt={`View ${i + 1}`}
                        className="w-full h-full object-cover object-top"
                        fallbackTitle={quickViewDress.title}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column: Shade Swatch, Size Selector & Booking Action */}
            <div className="p-6 sm:p-8 flex flex-col overflow-y-auto">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#1B4332] dark:text-[#74C69D] mb-2">
                {quickViewDress.category} · {quickViewDress.occasion}
              </p>

              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF] leading-tight pr-6">
                {quickViewDress.title}
              </h3>

              <div className="mt-3 flex items-baseline gap-3 tabular-nums">
                <span className="text-xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                  {formatINR(quickViewDress.weekendPrice)}
                </span>
                <span className="text-xs text-[#5C574F] dark:text-[#A8A29A]">
                  / 3 days · +{formatINR(quickViewDress.securityDeposit)} refundable deposit
                </span>
              </div>

              <p className="mt-4 text-sm text-[#5C574F] dark:text-[#B4AFA6] leading-relaxed">
                {quickViewDress.description}
              </p>

              {/* Color Swatch */}
              <div className="mt-5 pt-4 border-t border-[#E5E1D8] dark:border-[#28312C]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C574F] dark:text-[#A8A29A] mb-2">
                  Shade:{' '}
                  <span className="text-[#1C1B19] dark:text-[#F4F3EF]">
                    {quickViewDress.color}
                  </span>
                </p>
                <div className="flex items-center gap-2">
                  <span
                    className="w-7 h-7 rounded-full border-2 border-[#1B4332] dark:border-[#52B788] flex items-center justify-center shadow-xs"
                    style={{ backgroundColor: getSwatchColor(quickViewDress.color) }}
                  >
                    <Check className="w-3.5 h-3.5 text-white drop-shadow" />
                  </span>
                  <span className="text-xs text-[#5C574F] dark:text-[#A8A29A]">
                    Condition: {quickViewDress.condition}
                  </span>
                </div>
              </div>

              {/* Size Selector */}
              <div className="mt-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C574F] dark:text-[#A8A29A] mb-2">
                  Select Size
                </p>
                <div className="flex flex-wrap gap-2">
                  {quickViewDress.sizes.map((size) => {
                    const variant = quickViewDress.variants?.find((v) => v.size === size);
                    const outOfStock = variant ? variant.stock <= 0 : false;
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        disabled={outOfStock}
                        onClick={() => setSelectedSize(size)}
                        className={`px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                          active
                            ? 'bg-[#1C1B19] text-[#FAF9F6] border-[#1C1B19] dark:bg-[#F4F3EF] dark:text-[#0E110F] dark:border-[#F4F3EF]'
                            : 'bg-white dark:bg-[#0E110F] text-[#1C1B19] dark:text-[#F4F3EF] border-[#D8D2C5] dark:border-[#28312C] hover:border-[#1B4332] dark:hover:border-[#52B788]'
                        }`}
                      >
                        {size}
                        {outOfStock ? ' (Out)' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary CTAs */}
              <div className="mt-6 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const targetId = quickViewDress.id;
                    setQuickViewDress(null);
                    navigate({ page: 'dress', id: targetId });
                  }}
                  className="flex-1 px-5 py-3 bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] dark:hover:bg-[#52B788] text-white text-xs font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer"
                >
                  Select Dates &amp; Rent
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavorite(quickViewDress.id)}
                  aria-label="Save to favorites"
                  className="px-3.5 py-3 border border-[#D8D2C5] dark:border-[#28312C] bg-white dark:bg-[#0E110F] text-[#1C1B19] dark:text-[#F4F3EF] hover:border-[#1B4332] dark:hover:border-[#52B788] transition-colors cursor-pointer"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      quickViewIsFav
                        ? 'fill-[#1B4332] text-[#1B4332] dark:fill-[#52B788] dark:text-[#52B788]'
                        : ''
                    }`}
                  />
                </button>
              </div>

              {/* Seller Link & Inspection Guarantee */}
              <div className="mt-5 pt-4 border-t border-[#E5E1D8] dark:border-[#28312C] flex flex-col gap-2 text-xs text-[#5C574F] dark:text-[#A8A29A]">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#1B4332] dark:text-[#52B788] shrink-0" />
                  <span>Inspected &amp; steam-finished before handover and return.</span>
                </div>
                {quickViewSeller && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuickViewDress(null);
                      navigate(
                        quickViewSeller.type === 'individual'
                          ? { page: 'seller', slug: quickViewSeller.slug }
                          : { page: 'shop', slug: quickViewSeller.slug }
                      );
                    }}
                    className="self-start text-xs font-medium text-[#1B4332] dark:text-[#74C69D] hover:underline cursor-pointer"
                  >
                    Listed by {quickViewSeller.displayName} ({quickViewSeller.handle}) →
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
