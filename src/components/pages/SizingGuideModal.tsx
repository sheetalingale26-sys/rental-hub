import React, { useMemo, useState } from 'react';
import { Check, Ruler, Scissors } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MEN_OUTFIT_CATEGORIES } from '../../data/seedData';
import { DressCategory, FitProfile } from '../../types/rental';
import { Modal } from '../ui/Primitives';

const IN_TO_CM = 2.54;

type SizeRow = {
  size: string;
  bust: [number, number];
  waist: [number, number];
  hips: [number, number];
  shoulder: number;
};

const WOMENS_CHART: SizeRow[] = [
  { size: 'XS', bust: [31, 33], waist: [24, 26], hips: [34, 36], shoulder: 13.5 },
  { size: 'S', bust: [33, 35], waist: [26, 28], hips: [36, 38], shoulder: 14 },
  { size: 'M', bust: [35, 37.5], waist: [28, 31], hips: [38, 41], shoulder: 14.5 },
  { size: 'L', bust: [37.5, 40.5], waist: [31, 34], hips: [41, 44], shoulder: 15.2 },
  { size: 'XL', bust: [40.5, 43.5], waist: [34, 37], hips: [44, 47], shoulder: 16 },
];

const MENS_CHART: Array<{ size: string; chest: [number, number]; waist: [number, number]; shoulder: number; length: number }> = [
  { size: '38', chest: [36, 39], waist: [30, 32], shoulder: 17.2, length: 42 },
  { size: '40', chest: [39, 41], waist: [32, 34], shoulder: 18, length: 43 },
  { size: '42', chest: [41, 43], waist: [34, 36], shoulder: 18.8, length: 44 },
  { size: '44', chest: [43, 46], waist: [36, 39], shoulder: 19.6, length: 45 },
];

function fmtDim(inches: number, unit: 'in' | 'cm'): string {
  return unit === 'in'
    ? `${Number(inches.toFixed(1))}″`
    : `${Math.round(inches * IN_TO_CM)} cm`;
}

function fmtRange([min, max]: [number, number], unit: 'in' | 'cm'): string {
  return unit === 'in'
    ? `${min}–${max}″`
    : `${Math.round(min * IN_TO_CM)}–${Math.round(max * IN_TO_CM)} cm`;
}

export const SizingGuideModal: React.FC<{
  open: boolean;
  onClose: () => void;
  category: DressCategory;
  dressTitle: string;
  availableSizes: string[];
  onApplySize: (size: string) => void;
}> = ({ open, onClose, category, dressTitle, availableSizes, onApplySize }) => {
  const { fitProfile, saveFitProfile } = useApp();
  const isMenswear = MEN_OUTFIT_CATEGORIES.includes(category);
  const isSaree = category === 'Saree';

  const [draft, setDraft] = useState<FitProfile>(fitProfile);
  const [activeZone, setActiveZone] = useState<'bust' | 'waist' | 'hips' | 'shoulder' | 'length'>('bust');
  const [viewTab, setViewTab] = useState<'calculator' | 'chart'>('calculator');

  const recommendation = useMemo(() => {
    if (isMenswear) {
      let best = MENS_CHART[1];
      let bestScore = Infinity;
      for (const row of MENS_CHART) {
        const chestMid = (row.chest[0] + row.chest[1]) / 2;
        const waistMid = (row.waist[0] + row.waist[1]) / 2;
        const score = Math.abs(draft.bust - chestMid) * 1.4 + Math.abs(draft.waist - waistMid);
        if (score < bestScore) {
          bestScore = score;
          best = row;
        }
      }
      const inStock = availableSizes.includes(best.size);
      const fitNote =
        draft.bust > best.chest[1]
          ? 'Slightly snug across chest — consider sizing up for layered kurta comfort.'
          : draft.bust < best.chest[0]
          ? 'Relaxed tailored fit — minor sleeve/waist taper can be done at studio pickup.'
          : 'Tailored shoulder & chest match for crisp royal silhouette.';
      return { size: best.size, inStock, fitNote, mensRow: best };
    }

    if (isSaree && availableSizes.includes('Free Size')) {
      return {
        size: 'Free Size',
        inStock: true,
        fitNote: `Drape fits all heights easily. Custom blouse matches up to ${fmtDim(draft.bust + 2, draft.unit)} with 2″ inner seam allowance.`,
      };
    }

    let best = WOMENS_CHART[2];
    let bestScore = Infinity;
    for (const row of WOMENS_CHART) {
      const bustMid = (row.bust[0] + row.bust[1]) / 2;
      const waistMid = (row.waist[0] + row.waist[1]) / 2;
      const hipsMid = (row.hips[0] + row.hips[1]) / 2;
      const score =
        Math.abs(draft.bust - bustMid) * 1.3 +
        Math.abs(draft.waist - waistMid) * 1.2 +
        Math.abs(draft.hips - hipsMid) * 0.7;
      if (score < bestScore) {
        bestScore = score;
        best = row;
      }
    }

    const inStock = availableSizes.includes(best.size);
    const closestAvailable = inStock
      ? best.size
      : availableSizes.find((s) => WOMENS_CHART.some((r) => r.size === s)) || availableSizes[0];

    const bustDiff = draft.bust - (best.bust[0] + best.bust[1]) / 2;
    const fitNote =
      Math.abs(bustDiff) <= 0.8
        ? 'Tailored match — designed to hug bodice cleanly with standard breathing room.'
        : bustDiff > 0.8
        ? 'Snug bodice fit — inner 1.5–2″ seam margin can be let out for a custom-tailored fit.'
        : 'Comfortable ease — waist hooks or subtle blouse tacking ensure a sculpted look.';

    return { size: best.size, closestAvailable, inStock, fitNote, womensRow: best };
  }, [availableSizes, draft.bust, draft.hips, draft.unit, draft.waist, isMenswear, isSaree]);

  const totalDressHeightIn = draft.heightIn + draft.heelIn;
  const lengthAdvice =
    totalDressHeightIn >= 68
      ? 'Full tall drape — request heel-length check via WhatsApp before dispatch.'
      : totalDressHeightIn <= 62
      ? 'Petite drape — complimentary minor hem taping recommended for floor clearance.'
      : 'Ideal floor-grazing drape length with your selected heels.';

  const updateField = (key: keyof FitProfile, value: number) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <Modal open={open} onClose={onClose} title="Virtual Fit & Measurement Guide" size="xl">
      <div className="space-y-6">
        {/* Top Bar: Outfit context + Unit & View Toggles */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E5E1D8] dark:border-[#28312C]">
          <div>
            <p className="text-xs font-medium text-[#1B4332] dark:text-[#52B788]">
              {category} tailoring guide
            </p>
            <p className="font-serif text-lg font-medium text-[#1C1B19] dark:text-[#F4F3EF]">
              {dressTitle}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex p-0.5 rounded-lg bg-[#F2F0EB] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] text-xs">
              <button
                type="button"
                onClick={() => setViewTab('calculator')}
                className={`px-3 py-1.5 rounded-md font-medium cursor-pointer ${
                  viewTab === 'calculator' ? 'bg-white dark:bg-[#1E2521] shadow-xs' : 'text-[#5C574F]'
                }`}
              >
                Fit Calculator
              </button>
              <button
                type="button"
                onClick={() => setViewTab('chart')}
                className={`px-3 py-1.5 rounded-md font-medium cursor-pointer ${
                  viewTab === 'chart' ? 'bg-white dark:bg-[#1E2521] shadow-xs' : 'text-[#5C574F]'
                }`}
              >
                Size Chart
              </button>
            </div>
            <div className="inline-flex p-0.5 rounded-lg bg-[#F2F0EB] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] text-xs font-mono">
              {(['in', 'cm'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, unit: u }))}
                  className={`px-2.5 py-1.5 rounded-md uppercase cursor-pointer ${
                    draft.unit === u ? 'bg-[#1B4332] text-white' : 'text-[#5C574F]'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
        </div>

        {viewTab === 'calculator' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Interactive Illustrated Body Measurement SVG */}
            <div className="lg:col-span-4 rounded-xl bg-[#F2F0EB]/75 dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] p-5 flex flex-col items-center">
              <p className="text-[11px] font-medium text-[#5C574F] dark:text-[#A8A29A] mb-3 flex items-center gap-1.5">
                <Ruler className="w-3.5 h-3.5 text-[#1B4332] dark:text-[#52B788]" />
                Active zone: <strong className="text-[#1C1B19] dark:text-[#F4F3EF] capitalize">{activeZone}</strong>
              </p>

              <svg viewBox="0 0 180 280" className="w-44 h-64">
                {/* Head */}
                <circle cx="90" cy="28" r="16" className="fill-[#E8E2D5] dark:fill-[#222B26] stroke-[#B8B09F] dark:stroke-[#3D4B43]" strokeWidth="1.5" />
                {/* Neck */}
                <rect x="83" y="43" width="14" height="14" rx="4" className="fill-[#E8E2D5] dark:fill-[#222B26]" />
                {/* Tailored Torso & Skirt/Sherwani Silhouette */}
                <path
                  d={
                    isMenswear
                      ? 'M52 62 C62 56, 118 56, 128 62 L138 122 L126 126 L122 106 L122 222 L58 222 L58 106 L54 126 L42 122 Z'
                      : 'M58 62 C68 56, 112 56, 122 62 L132 108 L119 112 L114 96 C110 112, 108 126, 110 140 C122 178, 134 218, 144 252 L36 252 C46 218, 58 178, 70 140 C72 126, 70 112, 66 96 L61 112 L48 108 Z'
                  }
                  className="fill-[#FAF9F6] dark:fill-[#1A221E] stroke-[#B8B09F] dark:stroke-[#3D4B43]"
                  strokeWidth="1.8"
                />

                {/* Shoulder Line */}
                <g opacity={activeZone === 'shoulder' ? 1 : 0.35}>
                  <line x1="56" y1="62" x2="124" y2="62" stroke="#1B4332" strokeWidth={activeZone === 'shoulder' ? 3 : 1.5} strokeDasharray="4 3" />
                  <circle cx="56" cy="62" r="3" fill="#1B4332" />
                  <circle cx="124" cy="62" r="3" fill="#1B4332" />
                </g>

                {/* Bust / Chest Line */}
                <g opacity={activeZone === 'bust' ? 1 : 0.35}>
                  <ellipse cx="90" cy="96" rx="28" ry="6" fill="none" stroke="#1B4332" strokeWidth={activeZone === 'bust' ? 3 : 1.5} />
                  <text x="90" y="90" textAnchor="middle" className="fill-[#1B4332] dark:fill-[#52B788] font-mono" style={{ fontSize: '9px', fontWeight: 700 }}>
                    {fmtDim(draft.bust, draft.unit)}
                  </text>
                </g>

                {/* Waist Line */}
                <g opacity={activeZone === 'waist' ? 1 : 0.35}>
                  <ellipse cx="90" cy="134" rx="22" ry="5" fill="none" stroke="#C6924A" strokeWidth={activeZone === 'waist' ? 3 : 1.5} />
                  <text x="90" y="128" textAnchor="middle" className="fill-[#9A6B29] dark:fill-[#E0AE66] font-mono" style={{ fontSize: '9px', fontWeight: 700 }}>
                    {fmtDim(draft.waist, draft.unit)}
                  </text>
                </g>

                {/* Hips Line */}
                {!isMenswear && (
                  <g opacity={activeZone === 'hips' ? 1 : 0.35}>
                    <ellipse cx="90" cy="168" rx="31" ry="6" fill="none" stroke="#2D6A4F" strokeWidth={activeZone === 'hips' ? 3 : 1.5} />
                    <text x="90" y="162" textAnchor="middle" className="fill-[#2D6A4F] dark:fill-[#74C69D] font-mono" style={{ fontSize: '9px', fontWeight: 700 }}>
                      {fmtDim(draft.hips, draft.unit)}
                    </text>
                  </g>
                )}

                {/* Vertical Length Guide */}
                <g opacity={activeZone === 'length' ? 1 : 0.3}>
                  <line x1="156" y1="62" x2="156" y2="252" stroke="#1B4332" strokeWidth={activeZone === 'length' ? 2.5 : 1.2} strokeDasharray="3 3" />
                  <line x1="151" y1="62" x2="161" y2="62" stroke="#1B4332" strokeWidth="1.5" />
                  <line x1="151" y1="252" x2="161" y2="252" stroke="#1B4332" strokeWidth="1.5" />
                </g>
              </svg>

              <p className="text-[11px] text-center text-[#5C574F] dark:text-[#A8A29A] mt-2 leading-relaxed">
                Keep the measuring tape snug yet relaxed — never pull tightly across bust or waist.
              </p>
            </div>

            {/* Right: Measurement Sliders + Live Fit Result */}
            <div className="lg:col-span-8 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  onMouseEnter={() => setActiveZone('bust')}
                  onFocus={() => setActiveZone('bust')}
                  className="p-3.5 rounded-lg bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]"
                >
                  <div className="flex justify-between text-xs mb-2">
                    <span className="font-medium">{isMenswear ? 'Chest' : 'Bust'}</span>
                    <span className="font-mono font-semibold tabular-nums text-[#1B4332] dark:text-[#52B788]">
                      {fmtDim(draft.bust, draft.unit)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={isMenswear ? 35 : 30}
                    max={isMenswear ? 47 : 45}
                    step={0.5}
                    value={draft.bust}
                    onChange={(e) => {
                      setActiveZone('bust');
                      updateField('bust', Number(e.target.value));
                    }}
                    className="w-full accent-[#1B4332] dark:accent-[#52B788]"
                  />
                </div>

                <div
                  onMouseEnter={() => setActiveZone('waist')}
                  onFocus={() => setActiveZone('waist')}
                  className="p-3.5 rounded-lg bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]"
                >
                  <div className="flex justify-between text-xs mb-2">
                    <span className="font-medium">Waist</span>
                    <span className="font-mono font-semibold tabular-nums text-[#1B4332] dark:text-[#52B788]">
                      {fmtDim(draft.waist, draft.unit)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={23}
                    max={40}
                    step={0.5}
                    value={draft.waist}
                    onChange={(e) => {
                      setActiveZone('waist');
                      updateField('waist', Number(e.target.value));
                    }}
                    className="w-full accent-[#1B4332] dark:accent-[#52B788]"
                  />
                </div>

                {!isMenswear && (
                  <div
                    onMouseEnter={() => setActiveZone('hips')}
                    onFocus={() => setActiveZone('hips')}
                    className="p-3.5 rounded-lg bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]"
                  >
                    <div className="flex justify-between text-xs mb-2">
                      <span className="font-medium">Hips</span>
                      <span className="font-mono font-semibold tabular-nums text-[#1B4332] dark:text-[#52B788]">
                        {fmtDim(draft.hips, draft.unit)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={33}
                      max={48}
                      step={0.5}
                      value={draft.hips}
                      onChange={(e) => {
                        setActiveZone('hips');
                        updateField('hips', Number(e.target.value));
                      }}
                      className="w-full accent-[#1B4332] dark:accent-[#52B788]"
                    />
                  </div>
                )}

                <div
                  onMouseEnter={() => setActiveZone('shoulder')}
                  onFocus={() => setActiveZone('shoulder')}
                  className="p-3.5 rounded-lg bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]"
                >
                  <div className="flex justify-between text-xs mb-2">
                    <span className="font-medium">Shoulder width</span>
                    <span className="font-mono font-semibold tabular-nums text-[#1B4332] dark:text-[#52B788]">
                      {fmtDim(draft.shoulder, draft.unit)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={isMenswear ? 16 : 12.5}
                    max={isMenswear ? 21 : 17.5}
                    step={0.2}
                    value={draft.shoulder}
                    onChange={(e) => {
                      setActiveZone('shoulder');
                      updateField('shoulder', Number(e.target.value));
                    }}
                    className="w-full accent-[#1B4332] dark:accent-[#52B788]"
                  />
                </div>

                <div
                  onMouseEnter={() => setActiveZone('length')}
                  onFocus={() => setActiveZone('length')}
                  className="p-3.5 rounded-lg bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]"
                >
                  <div className="flex justify-between text-xs mb-2">
                    <span className="font-medium">Your height</span>
                    <span className="font-mono font-semibold tabular-nums text-[#1B4332] dark:text-[#52B788]">
                      {Math.floor(draft.heightIn / 12)}′{draft.heightIn % 12}″ ({Math.round(draft.heightIn * IN_TO_CM)} cm)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={58}
                    max={74}
                    step={1}
                    value={draft.heightIn}
                    onChange={(e) => {
                      setActiveZone('length');
                      updateField('heightIn', Number(e.target.value));
                    }}
                    className="w-full accent-[#1B4332] dark:accent-[#52B788]"
                  />
                </div>

                <div
                  onMouseEnter={() => setActiveZone('length')}
                  onFocus={() => setActiveZone('length')}
                  className="p-3.5 rounded-lg bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]"
                >
                  <div className="flex justify-between text-xs mb-2">
                    <span className="font-medium">Heel / footwear height</span>
                    <span className="font-mono font-semibold tabular-nums text-[#1B4332] dark:text-[#52B788]">
                      {draft.heelIn}″ ({Math.round(draft.heelIn * IN_TO_CM)} cm)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={5}
                    step={0.5}
                    value={draft.heelIn}
                    onChange={(e) => {
                      setActiveZone('length');
                      updateField('heelIn', Number(e.target.value));
                    }}
                    className="w-full accent-[#1B4332] dark:accent-[#52B788]"
                  />
                </div>
              </div>

              {/* Recommendation Card */}
              <div className="p-5 rounded-xl bg-[#E8F2EC] dark:bg-[#1B2520] border border-[#1B4332]/20 dark:border-[#52B788]/30 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-[#1B4332] dark:text-[#52B788]">
                      Recommended tailored size
                    </p>
                    <p className="font-serif text-3xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                      Size {recommendation.size}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B4332] dark:text-[#52B788]">
                    <Scissors className="w-3.5 h-3.5" />
                    {recommendation.inStock ? 'Available for this outfit' : `Closest available: ${recommendation.closestAvailable || availableSizes[0]}`}
                  </span>
                </div>
                <p className="text-xs text-[#1C1B19]/85 dark:text-[#F4F3EF]/85 leading-relaxed">
                  {recommendation.fitNote}
                </p>
                <p className="text-xs text-[#5C574F] dark:text-[#A8A29A] leading-relaxed">
                  <strong>Length check:</strong> {lengthAdvice}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => saveFitProfile(draft)}
                  className="sm:flex-1 py-2.5 rounded-lg border border-[#1B4332] dark:border-[#52B788] text-[#1B4332] dark:text-[#52B788] text-sm font-medium cursor-pointer"
                >
                  Save My Fit Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = recommendation.inStock
                      ? recommendation.size
                      : recommendation.closestAvailable || availableSizes[0];
                    saveFitProfile(draft);
                    onApplySize(target);
                    onClose();
                  }}
                  className="sm:flex-[1.5] inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] text-white text-sm font-medium cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  Apply Size {recommendation.inStock ? recommendation.size : recommendation.closestAvailable || availableSizes[0]}
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Standard Size Chart Table */
          <div className="overflow-x-auto rounded-xl border border-[#E5E1D8] dark:border-[#28312C]">
            <table className="w-full text-sm text-left tabular-nums">
              <thead className="bg-[#F2F0EB] dark:bg-[#0E110F] text-xs text-[#5C574F] dark:text-[#A8A29A]">
                {isMenswear ? (
                  <tr>
                    <th className="px-4 py-3">Size</th>
                    <th className="px-4 py-3">Chest</th>
                    <th className="px-4 py-3">Waist</th>
                    <th className="px-4 py-3">Shoulder</th>
                    <th className="px-4 py-3">Kurta Length</th>
                  </tr>
                ) : (
                  <tr>
                    <th className="px-4 py-3">Size</th>
                    <th className="px-4 py-3">Bust</th>
                    <th className="px-4 py-3">Waist</th>
                    <th className="px-4 py-3">Hips</th>
                    <th className="px-4 py-3">Shoulder</th>
                  </tr>
                )}
              </thead>
              <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#28312C]">
                {isMenswear
                  ? MENS_CHART.map((row) => {
                      const isRec = row.size === recommendation.size;
                      return (
                        <tr
                          key={row.size}
                          className={
                            isRec
                              ? 'bg-[#E8F2EC] dark:bg-[#1B2520] font-semibold'
                              : 'bg-white dark:bg-[#161B18]'
                          }
                        >
                          <td className="px-4 py-3">
                            {row.size} {isRec ? '· Your match' : ''}
                          </td>
                          <td className="px-4 py-3 font-mono">{fmtRange(row.chest, draft.unit)}</td>
                          <td className="px-4 py-3 font-mono">{fmtRange(row.waist, draft.unit)}</td>
                          <td className="px-4 py-3 font-mono">{fmtDim(row.shoulder, draft.unit)}</td>
                          <td className="px-4 py-3 font-mono">{fmtDim(row.length, draft.unit)}</td>
                        </tr>
                      );
                    })
                  : WOMENS_CHART.map((row) => {
                      const isRec = row.size === recommendation.size;
                      return (
                        <tr
                          key={row.size}
                          className={
                            isRec
                              ? 'bg-[#E8F2EC] dark:bg-[#1B2520] font-semibold'
                              : 'bg-white dark:bg-[#161B18]'
                          }
                        >
                          <td className="px-4 py-3">
                            {row.size} {isRec ? '· Your match' : ''}
                          </td>
                          <td className="px-4 py-3 font-mono">{fmtRange(row.bust, draft.unit)}</td>
                          <td className="px-4 py-3 font-mono">{fmtRange(row.waist, draft.unit)}</td>
                          <td className="px-4 py-3 font-mono">{fmtRange(row.hips, draft.unit)}</td>
                          <td className="px-4 py-3 font-mono">{fmtDim(row.shoulder, draft.unit)}</td>
                        </tr>
                      );
                    })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Modal>
  );
};
