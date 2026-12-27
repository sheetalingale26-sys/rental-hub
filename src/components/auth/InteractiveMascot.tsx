import React, { useEffect, useRef, useState } from 'react';
import { Heart, Scissors, Sparkles, Star } from 'lucide-react';

export type MascotMood = 'idle' | 'email' | 'password' | 'peek' | 'happy' | 'oops' | 'encourage';

type FloatingPop = {
  id: number;
  x: number;
  y: number;
  kind: 'star' | 'heart' | 'sparkle' | 'scissors' | 'tag';
  label?: string;
  color: string;
};

const POP_WORDS = ['Chic!', 'Fitted!', 'Velvet', 'Silk', 'Sangeet!', 'Ready!'];
const POP_COLORS = ['#1B4332', '#52B788', '#C6924A', '#9A3D52', '#2D6A4F'];

export const InteractiveMascot: React.FC<{
  mood: MascotMood;
  emailLength?: number;
  popTrigger?: number;
  compact?: boolean;
}> = ({ mood, emailLength = 0, popTrigger = 0, compact = false }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pupil, setPupil] = useState({ x: 0, y: 0 });
  const [blinking, setBlinking] = useState(false);
  const [pops, setPops] = useState<FloatingPop[]>([]);
  const popIdRef = useRef(0);

  // Track cursor smoothly relative to mascot face
  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      if (!containerRef.current || mood === 'password' || mood === 'happy') return;
      const rect = containerRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const maxOffset = 7;
      const scale = Math.min(maxOffset, dist / 22);
      setPupil({ x: (dx / dist) * scale, y: (dy / dist) * scale });
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [mood]);

  // Subtle horizontal reading motion while typing email
  useEffect(() => {
    if (mood === 'email') {
      const x = Math.min(6.5, Math.max(-6.5, (emailLength - 10) * 0.45));
      setPupil({ x, y: 3.5 });
    }
  }, [mood, emailLength]);

  // Natural blinking every few seconds
  useEffect(() => {
    const timer = window.setInterval(() => {
      setBlinking(true);
      window.setTimeout(() => setBlinking(false), 150);
    }, 3800);
    return () => window.clearInterval(timer);
  }, []);

  const spawnPop = (count = 1, customX?: number, customY?: number) => {
    const kinds: FloatingPop['kind'][] = ['star', 'heart', 'sparkle', 'scissors', 'tag'];
    const newPops: FloatingPop[] = Array.from({ length: count }).map((_, idx) => {
      popIdRef.current += 1;
      const kind = kinds[(popIdRef.current + idx) % kinds.length];
      return {
        id: popIdRef.current,
        x: customX ?? 22 + Math.random() * 56,
        y: customY ?? 28 + Math.random() * 24,
        kind,
        label: kind === 'tag' ? POP_WORDS[popIdRef.current % POP_WORDS.length] : undefined,
        color: POP_COLORS[popIdRef.current % POP_COLORS.length],
      };
    });
    setPops((prev) => [...prev.slice(-8), ...newPops]);
    window.setTimeout(() => {
      const ids = new Set(newPops.map((p) => p.id));
      setPops((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 1150);
  };

  useEffect(() => {
    if (popTrigger > 0) {
      spawnPop(mood === 'happy' ? 6 : 2);
    }
  }, [popTrigger, mood]);

  const handsCoveringAll = mood === 'password';
  const handsPeeking = mood === 'peek';

  const eyePx = mood === 'happy' ? 0 : pupil.x;
  const eyePy = mood === 'happy' ? 0 : pupil.y;

  const animClass =
    mood === 'happy'
      ? 'animate-happy-hop'
      : mood === 'oops'
      ? 'animate-shy-shake'
      : 'animate-gentle-bob';

  return (
    <div
      ref={containerRef}
      onClick={() => spawnPop(3)}
      title="Tap me!"
      className={`relative select-none cursor-pointer flex flex-col items-center justify-center ${
        compact ? 'w-36 h-36' : 'w-64 h-64 sm:w-72 sm:h-72'
      }`}
    >
      {/* Floating Pop Elements */}
      {pops.map((p) => (
        <div
          key={p.id}
          className="absolute pointer-events-none animate-float-pop z-20"
          style={{ left: `${p.x}%`, top: `${p.y}%`, color: p.color }}
        >
          {p.kind === 'star' && <Star className="w-5 h-5 fill-current" />}
          {p.kind === 'heart' && <Heart className="w-5 h-5 fill-current" />}
          {p.kind === 'sparkle' && <Sparkles className="w-5 h-5" />}
          {p.kind === 'scissors' && <Scissors className="w-5 h-5" />}
          {p.kind === 'tag' && (
            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-white dark:bg-[#1E2521] text-[#1B4332] dark:text-[#52B788] border border-[#E5E1D8] dark:border-[#28312C] shadow-sm whitespace-nowrap">
              {p.label}
            </span>
          )}
        </div>
      ))}

      {/* Soft ground shadow */}
      <div
        className={`absolute bottom-4 rounded-full bg-black/10 dark:bg-black/40 blur-md ${
          compact ? 'w-20 h-3' : 'w-36 h-5'
        }`}
      />

      {/* Character SVG: "Pinny" the plush fashion-atelier buddy */}
      <svg
        viewBox="0 0 220 220"
        className={`w-full h-full drop-shadow-sm ${animClass}`}
        aria-label="Interactive atelier mascot tracking your cursor"
      >
        {/* Little forest-green beret hat */}
        <g transform="rotate(-10 110 56)">
          <ellipse cx="108" cy="54" rx="54" ry="20" fill="#1B4332" />
          <path d="M58 58 Q110 38 160 58 Q110 68 58 58 Z" fill="#2D6A4F" />
          <circle cx="110" cy="34" r="6" fill="#C6924A" />
          {/* Cute tiny stitch accent */}
          <line x1="88" y1="50" x2="100" y2="48" stroke="#D8F3DC" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 4" />
        </g>

        {/* Soft plush cream body / head */}
        <path
          d="M42 126 C42 74, 72 56, 110 56 C148 56, 178 74, 178 126 C178 168, 150 186, 110 186 C70 186, 42 168, 42 126 Z"
          fill="#FAF6EE"
          stroke="#DDD4C3"
          strokeWidth="3"
        />

        {/* Subtle botanical scarf */}
        <path
          d="M62 164 Q110 182 158 164 Q162 178 148 184 Q110 198 72 184 Q58 178 62 164 Z"
          fill="#1B4332"
        />
        <path d="M126 178 L138 202 L120 202 L114 182 Z" fill="#2D6A4F" />
        <line x1="120" y1="196" x2="136" y2="196" stroke="#C6924A" strokeWidth="2" strokeLinecap="round" />

        {/* Rosy cheeks */}
        <ellipse cx="72" cy="134" rx="11" ry="6.5" fill="#E8B4A6" opacity="0.7" />
        <ellipse cx="148" cy="134" rx="11" ry="6.5" fill="#E8B4A6" opacity="0.7" />

        {/* Eyes */}
        {mood === 'happy' ? (
          <>
            <path d="M74 118 Q86 105 98 118" fill="none" stroke="#1C1B19" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M122 118 Q134 105 146 118" fill="none" stroke="#1C1B19" strokeWidth="4.5" strokeLinecap="round" />
          </>
        ) : blinking ? (
          <>
            <line x1="75" y1="118" x2="97" y2="118" stroke="#1C1B19" strokeWidth="4" strokeLinecap="round" />
            <line x1="123" y1="118" x2="145" y2="118" stroke="#1C1B19" strokeWidth="4" strokeLinecap="round" />
          </>
        ) : (
          <>
            {/* Left sclera */}
            <circle cx="86" cy="116" r="15" fill="#FFFFFF" stroke="#D5CCB8" strokeWidth="2" />
            {/* Right sclera */}
            <circle cx="134" cy="116" r="15" fill="#FFFFFF" stroke="#D5CCB8" strokeWidth="2" />
            {/* Left pupil */}
            <circle
              cx={86 + eyePx}
              cy={116 + eyePy}
              r="7.2"
              fill="#1C1B19"
              style={{ transition: 'cx 90ms ease-out, cy 90ms ease-out' }}
            />
            <circle cx={88.5 + eyePx} cy={113 + eyePy} r="2.5" fill="#FFFFFF" />
            {/* Right pupil */}
            <circle
              cx={134 + eyePx}
              cy={116 + eyePy}
              r="7.2"
              fill="#1C1B19"
              style={{ transition: 'cx 90ms ease-out, cy 90ms ease-out' }}
            />
            <circle cx={136.5 + eyePx} cy={113 + eyePy} r="2.5" fill="#FFFFFF" />
          </>
        )}

        {/* Subtle eyebrows for expressive 'encourage' mood */}
        {mood === 'encourage' && (
          <>
            <path d="M74 96 Q86 102 98 98" fill="none" stroke="#1C1B19" strokeWidth="3" strokeLinecap="round" />
            <path d="M122 98 Q134 102 146 96" fill="none" stroke="#1C1B19" strokeWidth="3" strokeLinecap="round" />
          </>
        )}

        {/* Friendly mouth */}
        {mood === 'happy' ? (
          <path d="M98 138 Q110 154 122 138 Z" fill="#C76D66" stroke="#1C1B19" strokeWidth="2.5" strokeLinejoin="round" />
        ) : mood === 'oops' ? (
          <path d="M99 144 Q110 136 121 144" fill="none" stroke="#1C1B19" strokeWidth="3.5" strokeLinecap="round" />
        ) : mood === 'encourage' ? (
          <path d="M100 142 Q110 138 120 141" fill="none" stroke="#1C1B19" strokeWidth="3.2" strokeLinecap="round" />
        ) : mood === 'email' ? (
          <ellipse cx="110" cy="141" rx="5.5" ry="4" fill="#1C1B19" opacity="0.8" />
        ) : (
          <path d="M98 138 Q110 148 122 138" fill="none" stroke="#1C1B19" strokeWidth="3.2" strokeLinecap="round" />
        )}

        {/* Little mitten hands (animate smoothly up when typing password or cheering!) */}
        <g
          style={{
            transform: handsCoveringAll
              ? 'translate(0px, -44px) rotate(12deg)'
              : handsPeeking
              ? 'translate(-4px, -22px) rotate(-6deg)'
              : mood === 'happy'
              ? 'translate(-6px, -26px) rotate(-18deg)'
              : mood === 'encourage'
              ? 'translate(-2px, -12px) rotate(-8deg)'
              : 'translate(0px, 0px)',
            transformOrigin: '60px 160px',
            transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <ellipse cx="56" cy="160" rx="18" ry="15" fill="#FAF6EE" stroke="#D5CCB8" strokeWidth="2.5" />
          <path d="M47 158 Q56 151 65 158" fill="none" stroke="#D5CCB8" strokeWidth="2" strokeLinecap="round" />
        </g>

        <g
          style={{
            transform: handsCoveringAll
              ? 'translate(0px, -44px) rotate(-12deg)'
              : handsPeeking
              ? 'translate(4px, -40px) rotate(-10deg)'
              : mood === 'happy'
              ? 'translate(6px, -26px) rotate(18deg)'
              : mood === 'encourage'
              ? 'translate(2px, -12px) rotate(8deg)'
              : 'translate(0px, 0px)',
            transformOrigin: '160px 160px',
            transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <ellipse cx="164" cy="160" rx="18" ry="15" fill="#FAF6EE" stroke="#D5CCB8" strokeWidth="2.5" />
          <path d="M155 158 Q164 151 173 158" fill="none" stroke="#D5CCB8" strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
};
