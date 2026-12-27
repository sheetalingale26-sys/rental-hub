import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  MessageCircle,
  Percent,
  Phone,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { IMAGES } from '../../data/seedData';
import { getCallUrl, getWhatsAppUrl } from '../../utils/format';
import { BackButton, SafeImage } from '../ui/Primitives';

const POLICIES = [
  {
    icon: Percent,
    title: '01. Transparent 10% Platform Fee',
    body: 'On every completed rental, Rental Hub deducts a flat 10% platform fee to operate identity checks, payment tracking, support, and dispute resolution. Sellers keep the remaining 90% of the rental fee.',
  },
  {
    icon: UserCheck,
    title: '02. Right-Person Handover (OTP & ID Check)',
    body: 'Sellers must verify the renter’s booking ID and 6-digit handover OTP (plus a quick name/phone match) before releasing any outfit. Never hand a dress to an unverified courier or third party.',
  },
  {
    icon: Wallet,
    title: '03. Refundable Security Deposit',
    body: 'Every booking clearly separates the rental fee from the refundable security deposit. Deposits are collected prior to handover and refunded promptly once the outfit returns in good condition.',
  },
  {
    icon: ClipboardCheck,
    title: '04. Inspect Before Giving & Before Taking Back',
    body: 'Both buyer and seller should inspect the outfit together at handover and at return—checking embroidery, hems, zippers, stains, dupattas, and blouse pieces. Snap quick timestamped photos for peace of mind.',
  },
  {
    icon: Sparkles,
    title: '05. Care, Hygiene & Respectful Wear',
    body: 'Outfits must be freshly cleaned and steam-finished before delivery. Renters agree not to cut, glue, or permanently alter garments, and to return pieces on the agreed return date to avoid late fees.',
  },
  {
    icon: AlertTriangle,
    title: '06. Complaints Reviewed by Admin',
    body: 'If there is a missing piece, garment damage, hygiene concern, late return, or deposit dispute, either party can submit a complaint below. Every case goes directly into the Admin queue for fair review.',
  },
];

export const InfoPages: React.FC<{ page: 'about' | 'help' | 'contact' }> = ({ page }) => {
  const { pushToast, submitReport, user, sellers, navigate } = useApp();
  const [msg, setMsg] = useState({ name: '', email: '', note: '' });
  const [complaint, setComplaint] = useState({
    reporterName: user?.name || '',
    targetName: sellers[0]?.displayName || '',
    subject: 'Garment condition / inspection issue',
    reason: '',
  });
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  if (page === 'about') {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
        <BackButton label="Back" />

        {/* Double-Framed Editorial About Showcase */}
        <div className="p-2 sm:p-3 rounded-2xl border border-[#D8D2C5] dark:border-[#303B35] bg-[#F4F1EB]/70 dark:bg-[#121714]">
          <div className="rounded-xl border border-[#C9A86A]/45 dark:border-[#C9A86A]/35 bg-white dark:bg-[#161B18] overflow-hidden">
            {/* Editorial Top Hero inside frame */}
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-center space-y-5">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#1B4332] dark:text-[#74C69D]">
                    About Rental Hub
                  </p>
                  <p className="text-xs text-[#6B655D] dark:text-[#8E9691] mt-0.5">
                    Shared Indian couture · Built on trust
                  </p>
                </div>

                <h1 className="font-serif text-3xl sm:text-5xl font-semibold leading-[1.1] text-[#1C1B19] dark:text-[#F4F3EF]">
                  Wardrobes worth wearing again, protected at every handover.
                </h1>

                <p className="text-sm sm:text-base text-[#5C574F] dark:text-[#A8A29A] leading-relaxed">
                  Rental Hub brings personal wedding wardrobes and boutique rental houses together in one calm, transparent marketplace across India. Every listing is priced clearly in ₹ with separate refundable deposits, direct in-app chat, Call &amp; WhatsApp support, and admin oversight.
                </p>

                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#E5E1D8] dark:border-[#28312C] tabular-nums">
                  <div>
                    <p className="font-serif text-2xl font-semibold text-[#1B4332] dark:text-[#74C69D]">10%</p>
                    <p className="text-[11px] text-[#6B655D] dark:text-[#8E9691] mt-0.5">Flat platform fee</p>
                  </div>
                  <div>
                    <p className="font-serif text-2xl font-semibold text-[#1B4332] dark:text-[#74C69D]">90%</p>
                    <p className="text-[11px] text-[#6B655D] dark:text-[#8E9691] mt-0.5">Kept by sellers</p>
                  </div>
                  <div>
                    <p className="font-serif text-2xl font-semibold text-[#1B4332] dark:text-[#74C69D]">100%</p>
                    <p className="text-[11px] text-[#6B655D] dark:text-[#8E9691] mt-0.5">Itemized deposits</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 relative min-h-[280px] lg:min-h-full bg-[#F2F0EB] dark:bg-[#1E2521]">
                <SafeImage
                  src={IMAGES.shopAtelier}
                  alt="Rental Hub curated wardrobe atelier"
                  className="w-full h-full object-cover"
                  fallbackTitle="Rental Hub Atelier"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent flex items-end p-5">
                  <p className="text-xs text-white/95 font-medium leading-snug">
                    One account lets you rent for this weekend and open your own closet next week.
                  </p>
                </div>
              </div>
            </div>

            {/* Subtle gold divider inside frame */}
            <div className="h-px bg-gradient-to-r from-transparent via-[#C9A86A]/55 to-transparent" />

            {/* Terms & Rental Policies Section */}
            <section className="p-7 sm:p-10 lg:p-12 space-y-7">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1B4332] dark:text-[#74C69D] mb-1.5">
                    Terms &amp; Rental Policies
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                    Fair rules for every buyer &amp; seller
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'marketplace' })}
                  className="self-start sm:self-auto text-xs font-semibold text-[#1B4332] dark:text-[#74C69D] hover:underline cursor-pointer"
                >
                  Browse Marketplace →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {POLICIES.map((p) => {
                  const Icon = p.icon;
                  return (
                    <div
                      key={p.title}
                      className="p-5 rounded-xl bg-[#FAF9F6] dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] space-y-2"
                    >
                      <div className="flex items-center gap-2.5 text-[#1B4332] dark:text-[#74C69D]">
                        <Icon className="w-4 h-4 shrink-0" />
                        <h3 className="text-sm font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                          {p.title}
                        </h3>
                      </div>
                      <p className="text-xs sm:text-sm text-[#5C574F] dark:text-[#A8A29A] leading-relaxed">
                        {p.body}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Handover Checklist Banner */}
              <div className="p-5 rounded-xl bg-[#EEF4F0] dark:bg-[#19241E] border border-[#1B4332]/20 dark:border-[#52B788]/25 flex flex-col sm:flex-row sm:items-center gap-4">
                <ShieldCheck className="w-6 h-6 text-[#1B4332] dark:text-[#74C69D] shrink-0" />
                <div className="text-xs sm:text-sm text-[#1C1B19] dark:text-[#F4F3EF] leading-relaxed">
                  <strong>Quick Handover Rule:</strong> Confirm the renter’s OTP &amp; identity → inspect fabric, embroidery, blouse &amp; dupatta together → confirm the refundable security deposit is recorded → repeat the same check when taking the outfit back.
                </div>
              </div>
            </section>

            {/* Subtle divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-[#C9A86A]/55 to-transparent" />

            {/* File a Complaint Form (Goes directly to Admin Console → Reports) */}
            <section className="p-7 sm:p-10 lg:p-12 space-y-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9B3B2B] dark:text-[#FCA5A5] mb-1.5">
                  Dispute &amp; Safety Desk
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                  File a complaint for admin review
                </h2>
                <p className="text-sm text-[#5C574F] dark:text-[#A8A29A] mt-1">
                  Report damaged returns, missing accessories, wrong-person handovers, deposit delays, or seller/buyer issues. Every report is sent directly to the Admin Console.
                </p>
              </div>

              {submittedRef ? (
                <div className="p-5 rounded-xl bg-[#E8F2EC] dark:bg-[#19241E] border border-[#1B4332]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#1B4332] dark:text-[#74C69D] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
                        Complaint {submittedRef} received
                      </p>
                      <p className="text-xs text-[#5C574F] dark:text-[#A8A29A] mt-0.5">
                        Your report is now queued in the Admin Console under Reports for review and resolution.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="self-start sm:self-auto px-4 py-2 rounded-lg border border-[#1B4332] dark:border-[#74C69D] text-xs font-semibold text-[#1B4332] dark:text-[#74C69D] cursor-pointer"
                  >
                    File Another
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const created = submitReport(complaint);
                    setSubmittedRef(created.id);
                    setComplaint({
                      reporterName: user?.name || '',
                      targetName: sellers[0]?.displayName || '',
                      subject: 'Garment condition / inspection issue',
                      reason: '',
                    });
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  <div>
                    <label className="block text-xs font-medium mb-1.5 text-[#1C1B19] dark:text-[#F4F3EF]">
                      Your name
                    </label>
                    <input
                      required
                      value={complaint.reporterName}
                      onChange={(e) => setComplaint({ ...complaint, reporterName: e.target.value })}
                      placeholder="Full name"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5 text-[#1C1B19] dark:text-[#F4F3EF]">
                      Seller / Shop / Party involved
                    </label>
                    <input
                      required
                      value={complaint.targetName}
                      onChange={(e) => setComplaint({ ...complaint, targetName: e.target.value })}
                      placeholder="Seller name or Booking ID"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium mb-1.5 text-[#1C1B19] dark:text-[#F4F3EF]">
                      Issue category
                    </label>
                    <select
                      value={complaint.subject}
                      onChange={(e) => setComplaint({ ...complaint, subject: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF]"
                    >
                      <option>Garment condition / inspection issue</option>
                      <option>Deposit refund delay or dispute</option>
                      <option>Wrong person / OTP handover concern</option>
                      <option>Missing blouse, dupatta, or accessory</option>
                      <option>Late return or communication issue</option>
                      <option>Other platform complaint</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium mb-1.5 text-[#1C1B19] dark:text-[#F4F3EF]">
                      Describe what happened
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={complaint.reason}
                      onChange={(e) => setComplaint({ ...complaint, reason: e.target.value })}
                      placeholder="Share booking ID, dates, and what occurred during handover or return..."
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C] text-[#1C1B19] dark:text-[#F4F3EF]"
                    />
                  </div>
                  <div className="sm:col-span-2 flex items-center justify-between gap-3 flex-wrap">
                    <p className="text-xs text-[#6B655D] dark:text-[#8E9691]">
                      Note: Submitted complaints appear in the Admin Console → Reports queue.
                    </p>
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] text-white text-xs font-semibold tracking-wide cursor-pointer"
                    >
                      Submit Complaint
                    </button>
                  </div>
                </form>
              )}
            </section>
          </div>
        </div>
      </div>
    );
  }

  if (page === 'help') {
    const faqs = [
      ['How does booking differ for Individual Sellers vs Rental Shops?', 'Individual sellers review and approve your requested dates before payment. Rental shops maintain multi-size inventory for instant demo checkout.'],
      ['What is the platform fee?', 'Rental Hub charges a transparent 10% platform fee on every completed rental. Sellers receive 90% of the rental amount.'],
      ['When is my security deposit refunded?', 'Refundable deposits are returned after the outfit passes post-return inspection. In this demo frontend, refund statuses are simulated and labelled clearly.'],
      ['Can I speak with the seller before booking?', 'Yes. Every listing, storefront, and directory card includes Message, Call, and WhatsApp buttons pre-filled with the outfit details.'],
      ['How do complaints work?', 'Submit a complaint on the About & Terms page—it goes directly into the Admin Console queue for review and resolution.'],
    ];
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <BackButton label="Back" />
        <h1 className="font-serif text-4xl font-semibold">Help &amp; FAQ</h1>
        <div className="space-y-4">
          {faqs.map(([q, a]) => (
            <div key={q} className="p-5 rounded-xl bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C]">
              <h2 className="font-semibold text-sm mb-1.5">{q}</h2>
              <p className="text-sm text-[#5C574F] dark:text-[#A8A29A] leading-relaxed">{a}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <BackButton label="Back" />
      <h1 className="font-serif text-4xl font-semibold">Contact Rental Hub</h1>
      <div className="flex flex-wrap gap-3">
        <a href={getCallUrl('+912240110000')} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5E1D8] dark:border-[#28312C] text-sm font-medium">
          <Phone className="w-4 h-4" /> Call Support
        </a>
        <a href={getWhatsAppUrl('919820000001', 'Hi Rental Hub team, I have a question.')} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1F7A4D] text-white text-sm font-medium">
          <MessageCircle className="w-4 h-4" /> WhatsApp Us
        </a>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitReport({
            subject: 'Contact / support inquiry',
            reporterName: msg.name,
            targetName: msg.email,
            reason: msg.note,
          });
          setMsg({ name: '', email: '', note: '' });
          pushToast('Message received and routed to our admin support queue.', 'success');
        }}
        className="p-6 rounded-xl bg-white dark:bg-[#161B18] border border-[#E5E1D8] dark:border-[#28312C] space-y-4"
      >
        <input required value={msg.name} onChange={(e) => setMsg({ ...msg, name: e.target.value })} placeholder="Your name" className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
        <input required type="email" value={msg.email} onChange={(e) => setMsg({ ...msg, email: e.target.value })} placeholder="Your email" className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
        <textarea required rows={4} value={msg.note} onChange={(e) => setMsg({ ...msg, note: e.target.value })} placeholder="How can we help or report an issue?" className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]" />
        <button type="submit" className="px-6 py-2.5 rounded-lg bg-[#1B4332] text-white text-sm font-medium cursor-pointer">
          Send Message
        </button>
      </form>
    </div>
  );
};
