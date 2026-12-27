import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  Eye,
  EyeOff,
  LayoutGrid,
  Lock,
  Percent,
  ShieldCheck,
  Store,
  TrendingUp,
  UserX,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR, formatShortDate, verificationMeta } from '../../utils/format';
import { WorkspaceNavItem, WorkspaceShell } from '../layout/WorkspaceSidebar';
import { ConfirmDialog, EmptyState, SafeImage } from '../ui/Primitives';

type AdminTab = 'overview' | 'fees' | 'verifications' | 'rejected' | 'payouts' | 'listings' | 'reports';

export const AdminLoginPage: React.FC = () => {
  const { loginAdmin, navigate } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginAdmin(email, password);
    if (!res.ok) {
      setError(res.error || 'Access denied.');
      return;
    }
    navigate({ page: 'admin', tab: 'overview' });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0E110F] text-[#F4F3EF] px-4 py-12">
      <div className="w-full max-w-md p-8 bg-[#121714] border border-[#242D28] shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-11 h-11 rounded-full bg-[#1B4332] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5 text-[#74C69D]" />
          </div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#74C69D]">
            Rental Hub · Operations
          </p>
          <h1 className="font-serif text-2xl font-semibold">Admin Console Sign In</h1>
          <p className="text-xs text-[#8E9691]">
            Manage the 10% platform commission on every sale, seller verifications, and payouts.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#A8A29A] mb-1.5">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@rentalhub.in"
              className="w-full px-3.5 py-2.5 text-sm bg-[#0E110F] border border-[#28312C] text-[#F4F3EF] focus:border-[#52B788] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A8A29A] mb-1.5">Passkey</label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter passkey"
                className="w-full px-3.5 py-2.5 pr-10 text-sm bg-[#0E110F] border border-[#28312C] text-[#F4F3EF] focus:border-[#52B788] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A8A29A] cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          {error && <p className="text-xs text-rose-400">{error}</p>}
          <button
            type="submit"
            className="w-full py-3 bg-[#40916C] hover:bg-[#52B788] text-white text-xs font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer"
          >
            Enter Admin Console
          </button>
        </form>

        <div className="p-3.5 bg-[#0E110F] border border-[#242D28] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[#8E9691] font-mono">admin@rentalhub.in / Admin@2026</span>
          <button
            type="button"
            onClick={() => {
              setEmail('admin@rentalhub.in');
              setPassword('Admin@2026');
            }}
            className="font-semibold text-[#74C69D] hover:underline cursor-pointer"
          >
            Auto-fill
          </button>
        </div>

        <button
          onClick={() => navigate({ page: 'landing' })}
          className="w-full text-center text-xs text-[#8E9691] hover:text-white cursor-pointer"
        >
          ← Return to storefront
        </button>
      </div>
    </div>
  );
};

export const AdminDashboard: React.FC = () => {
  const {
    theme,
    isAdmin,
    sellers,
    dresses,
    bookings,
    payouts,
    reports,
    navigate,
    logoutAdmin,
    adminReviewVerification,
    adminToggleListingVisibility,
    adminProcessPayout,
    adminResolveReport,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    cancelLabel?: string;
    onConfirm: () => void;
  } | null>(null);

  // Aggregate 10% platform commission math across all 5 sellers + live bookings
  const sellerFeeStats = useMemo(() => {
    return sellers.map((s) => {
      const sBookings = bookings.filter((b) => b.sellerId === s.id);
      const paidGross = sBookings
        .filter((b) => b.paymentStatus === 'paid')
        .reduce((sum, b) => sum + b.rentalAmount, 0);
      const gross = (s.historicalGross ?? 0) + paidGross;
      const fee10 = Math.round(gross * 0.1);
      const net90 = gross - fee10;
      return {
        seller: s,
        shortName: s.displayName.split(' ')[0],
        gross,
        fee10,
        net90,
        pending: s.pendingClearance ?? 0,
        bookingCount: sBookings.length,
      };
    });
  }, [sellers, bookings]);

  const totalGMV = sellerFeeStats.reduce((sum, x) => sum + x.gross, 0);
  const totalPlatformFees = sellerFeeStats.reduce((sum, x) => sum + x.fee10, 0);
  const totalSellerNet = totalGMV - totalPlatformFees;

  const monthlyPlatformFees = useMemo(() => {
    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((month) => {
      let gmv = 0;
      sellers.forEach((s) => {
        const entry = s.monthlyAnalytics?.find((m) => m.month === month);
        if (entry) gmv += entry.revenue;
      });
      return { month, gmv, fee: Math.round(gmv * 0.1) };
    });
  }, [sellers]);

  if (!isAdmin) {
    return <AdminLoginPage />;
  }

  const activeVerifications = sellers.filter(
    (s) => s.verificationStatus !== 'rejected'
  );
  const rejectedSellers = sellers.filter(
    (s) => s.verificationStatus === 'rejected'
  );
  const pendingSellers = activeVerifications.filter(
    (s) => s.verificationStatus === 'pending' || s.verificationStatus === 'resubmit'
  );
  const pendingPayouts = payouts.filter((p) => p.status === 'pending');
  const openReports = reports.filter((r) => r.status === 'open');

  const navItems: WorkspaceNavItem[] = [
    { key: 'overview', label: 'Overview & Fees', icon: TrendingUp },
    { key: 'fees', label: '10% Fee Ledger', icon: Percent, badge: bookings.length },
    { key: 'verifications', label: 'Verifications', icon: ShieldCheck, badge: pendingSellers.length },
    { key: 'rejected', label: 'Rejected Profiles', icon: UserX, badge: rejectedSellers.length || undefined },
    { key: 'payouts', label: 'Payouts', icon: Wallet, badge: pendingPayouts.length },
    { key: 'listings', label: 'Listings', icon: Store, badge: dresses.length },
    { key: 'reports', label: 'Reports', icon: AlertTriangle, badge: openReports.length },
  ];

  const headerMeta: Record<AdminTab, { title: string; subtitle: string }> = {
    overview: {
      title: 'Platform Revenue & Fees',
      subtitle: 'Live 10% commission tracking across all sellers and marketplace sales.',
    },
    fees: {
      title: '10% Fee Ledger',
      subtitle: 'Transaction-level breakdown showing rental gross, 10% platform fee, deposit, and seller payout.',
    },
    verifications: {
      title: 'Seller Verifications',
      subtitle: 'Review KYC documents and approve, request resubmissions, or reject.',
    },
    rejected: {
      title: 'Rejected Profiles',
      subtitle: 'Declined seller profiles removed from the active verification queue. Sellers are notified with your reason.',
    },
    payouts: {
      title: 'Payout Queue',
      subtitle: 'Process demo seller payouts after deducting the 10% commission.',
    },
    listings: {
      title: 'Marketplace Listings',
      subtitle: 'Monitor and moderate active outfits across all cities.',
    },
    reports: {
      title: 'Disputes & Reports',
      subtitle: 'Resolve buyer or seller issues raised on active bookings.',
    },
  };

  return (
    <WorkspaceShell
      subtitle="Admin Console"
      profileName="Platform Admin"
      profileMeta="admin@rentalhub.in"
      workspaceItems={[
        {
          label: 'Admin Console (10% Fees)',
          icon: ShieldCheck,
          active: true,
          onClick: () => setTab('overview'),
        },
        {
          label: 'Seller Studio',
          icon: Store,
          onClick: () => navigate({ page: 'seller-studio' }),
        },
        {
          label: 'Customer Dashboard',
          icon: LayoutGrid,
          onClick: () => navigate({ page: 'account', tab: 'bookings' }),
        },
      ]}
      navItems={navItems}
      activeKey={tab}
      onSelect={(key) => setTab(key as AdminTab)}
      footerActionLabel="Back to Storefront"
      onFooterAction={() => navigate({ page: 'landing' })}
      onSignOut={logoutAdmin}
      headerTitle={headerMeta[tab].title}
      headerSubtitle={headerMeta[tab].subtitle}
      headerRight={
        <div className="px-4 py-2 bg-[#E6EFE9] dark:bg-[#192A21] border border-[#C5D8CB] dark:border-[#2C4A3A] text-xs font-semibold text-[#1B4332] dark:text-[#74C69D] whitespace-nowrap shrink-0">
          Commission Rate: 10% / sale
        </div>
      }
    >
      {/* OVERVIEW & 10% PLATFORM FEES */}
      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-[#1B4332] dark:bg-[#192A21] border border-[#1B4332] dark:border-[#2C4A3A] text-white">
              <p className="text-[10px] uppercase tracking-[0.14em] text-white/80">Platform Fee Earned (10%)</p>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold mt-1.5">
                {formatINR(totalPlatformFees)}
              </p>
            </div>
            <div className="p-5 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]">
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#6B655D]">Total GMV</p>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold mt-1.5">
                {formatINR(totalGMV)}
              </p>
            </div>
            <div className="p-5 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]">
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#6B655D]">Seller Net (90%)</p>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold mt-1.5">
                {formatINR(totalSellerNet)}
              </p>
            </div>
            <div className="p-5 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]">
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#6B655D]">Pending Payouts</p>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-amber-700 dark:text-amber-400 mt-1.5">
                {pendingPayouts.length}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 p-5 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]">
              <h2 className="font-serif text-lg font-semibold mb-1">Monthly 10% Commission Revenue (₹)</h2>
              <p className="text-xs text-[#6B655D] mb-4">Combined 10% fee across all 5 sellers</p>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyPlatformFees}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                    <Tooltip
                      formatter={(value) => formatINR(Number(value ?? 0))}
                      contentStyle={{
                        backgroundColor: theme === 'dark' ? '#161B18' : '#FFFFFF',
                        borderColor: theme === 'dark' ? '#28312C' : '#E5E1D8',
                        borderRadius: '4px',
                        color: theme === 'dark' ? '#F4F3EF' : '#1C1B19',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="fee"
                      stroke={theme === 'dark' ? '#52B788' : '#1B4332'}
                      fill="#52B788"
                      fillOpacity={0.25}
                      strokeWidth={2.5}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 p-5 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28]">
              <h2 className="font-serif text-lg font-semibold mb-1">10% Fee by Seller (₹)</h2>
              <p className="text-xs text-[#6B655D] mb-4">Top commission contributors</p>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sellerFeeStats}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                    <XAxis dataKey="shortName" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                    <Tooltip
                      formatter={(value) => formatINR(Number(value ?? 0))}
                      contentStyle={{
                        backgroundColor: theme === 'dark' ? '#161B18' : '#FFFFFF',
                        borderColor: theme === 'dark' ? '#28312C' : '#E5E1D8',
                        borderRadius: '4px',
                        color: theme === 'dark' ? '#F4F3EF' : '#1C1B19',
                      }}
                    />
                    <Bar dataKey="fee10" fill={theme === 'dark' ? '#40916C' : '#1B4332'} radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Per-seller 10% Commission Breakdown Table */}
          <div className="bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] overflow-x-auto">
            <div className="px-6 py-4 border-b border-[#E5E1D8] dark:border-[#242D28] flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold">10% Commission Breakdown by Seller</h2>
              <button
                onClick={() => setTab('fees')}
                className="text-xs font-semibold text-[#1B4332] dark:text-[#74C69D] hover:underline cursor-pointer"
              >
                Full ledger →
              </button>
            </div>
            <table className="w-full text-sm text-left min-w-[680px]">
              <thead className="bg-[#FAF9F6] dark:bg-[#161C19] text-[10px] font-semibold tracking-[0.14em] uppercase text-[#6B655D]">
                <tr>
                  <th className="px-6 py-3.5">Seller</th>
                  <th className="px-4 py-3.5">City</th>
                  <th className="px-4 py-3.5 text-right">Gross Sales</th>
                  <th className="px-4 py-3.5 text-right">10% Fee</th>
                  <th className="px-4 py-3.5 text-right">Seller Net (90%)</th>
                  <th className="px-6 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#242D28] tabular-nums">
                {sellerFeeStats.map((row) => (
                  <tr key={row.seller.id}>
                    <td className="px-6 py-4">
                      <p className="font-medium">{row.seller.displayName}</p>
                      <p className="text-xs text-[#6B655D] capitalize">{row.seller.type}</p>
                    </td>
                    <td className="px-4 py-4 text-xs text-[#6B655D]">{row.seller.city}</td>
                    <td className="px-4 py-4 text-right font-mono">{formatINR(row.gross)}</td>
                    <td className="px-4 py-4 text-right font-mono font-semibold text-[#1B4332] dark:text-[#74C69D]">
                      {formatINR(row.fee10)}
                    </td>
                    <td className="px-4 py-4 text-right font-mono">{formatINR(row.net90)}</td>
                    <td className={`px-6 py-4 text-xs font-semibold ${verificationMeta(row.seller.verificationStatus).tone}`}>
                      {verificationMeta(row.seller.verificationStatus).label}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 10% TRANSACTION FEE LEDGER */}
      {tab === 'fees' && (
        <div className="space-y-4">
          <div className="px-5 py-3.5 bg-[#F3F0EA] dark:bg-[#171C19] border border-[#E5E1D8] dark:border-[#242D28] text-xs text-[#4B463F] dark:text-[#C5C9C6]">
            Rental Hub deducts a flat <strong>10% platform commission</strong> from the rental subtotal on every booking (refundable deposits are excluded from commission).
          </div>
          <div className="bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[740px]">
              <thead className="bg-[#FAF9F6] dark:bg-[#161C19] text-[10px] font-semibold tracking-[0.14em] uppercase text-[#6B655D]">
                <tr>
                  <th className="px-5 py-3.5">Booking</th>
                  <th className="px-4 py-3.5">Seller</th>
                  <th className="px-4 py-3.5 text-right">Rental</th>
                  <th className="px-4 py-3.5 text-right">10% Fee</th>
                  <th className="px-4 py-3.5 text-right">Deposit</th>
                  <th className="px-4 py-3.5 text-right">Seller Net</th>
                  <th className="px-5 py-3.5">Commission</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#242D28] tabular-nums">
                {bookings.map((b) => {
                  const collected = b.paymentStatus === 'paid';
                  return (
                    <tr key={b.id}>
                      <td className="px-5 py-3.5">
                        <p className="font-mono text-xs">{b.id}</p>
                        <p className="text-xs text-[#6B655D] max-w-[180px] truncate">{b.dressTitle}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs">{b.sellerName}</td>
                      <td className="px-4 py-3.5 text-right font-mono">{formatINR(b.rentalAmount)}</td>
                      <td className="px-4 py-3.5 text-right font-mono font-semibold text-[#1B4332] dark:text-[#74C69D]">
                        {formatINR(b.platformFee)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-[#6B655D]">{formatINR(b.securityDeposit)}</td>
                      <td className="px-4 py-3.5 text-right font-mono">{formatINR(b.rentalAmount - b.platformFee)}</td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex px-2 py-0.5 text-[10px] font-semibold uppercase border ${
                            collected
                              ? 'bg-[#E6EFE9] dark:bg-[#192A21] text-[#1B4332] dark:text-[#74C69D] border-[#C5D8CB] dark:border-[#2C4A3A]'
                              : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'
                          }`}
                        >
                          {collected ? 'Collected' : 'Pending'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VERIFICATIONS */}
      {tab === 'verifications' && (
        <div className="space-y-4">
          {rejectedSellers.length > 0 && (
            <div className="px-4 py-3 bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/60 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-rose-800 dark:text-rose-300">
                <strong>{rejectedSellers.length}</strong> rejected{' '}
                {rejectedSellers.length === 1 ? 'profile has' : 'profiles have'} been moved out of this list.
              </span>
              <button
                type="button"
                onClick={() => setTab('rejected')}
                className="font-semibold text-rose-700 dark:text-rose-300 hover:underline cursor-pointer"
              >
                View Rejected Profiles →
              </button>
            </div>
          )}

          {activeVerifications.length === 0 ? (
            <EmptyState
              title="No active seller profiles in queue"
              description="All seller verification profiles have been moved to Rejected Profiles."
              actionLabel={rejectedSellers.length > 0 ? 'Open Rejected Profiles' : undefined}
              onAction={rejectedSellers.length > 0 ? () => setTab('rejected') : undefined}
            />
          ) : (
            activeVerifications.map((s) => (
              <div
                key={s.id}
                className="p-5 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <SafeImage src={s.avatar} alt={s.displayName} className="w-11 h-11 rounded-full object-cover" />
                    <div>
                      <p className="font-semibold text-sm">{s.displayName} ({s.type})</p>
                      <p className="text-xs text-[#6B655D]">
                        {s.locality}, {s.city} · Doc: {s.submittedDocName || 'Not submitted'}
                      </p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold ${verificationMeta(s.verificationStatus).tone}`}>
                    {verificationMeta(s.verificationStatus).label}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    value={reviewNotes[s.id] || ''}
                    onChange={(e) => setReviewNotes({ ...reviewNotes, [s.id]: e.target.value })}
                    placeholder="Review note / rejection reason (shown to seller)"
                    className="flex-1 px-3 py-2 text-xs bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                  />
                  <button
                    onClick={() => {
                      adminReviewVerification(s.id, 'approved', reviewNotes[s.id] || 'Documents verified.');
                      setReviewNotes((prev) => ({ ...prev, [s.id]: '' }));
                    }}
                    className="px-3.5 py-2 bg-[#1B4332] text-white text-xs font-medium cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => {
                      adminReviewVerification(s.id, 'resubmit', reviewNotes[s.id] || 'Please re-upload clearer ID.');
                      setReviewNotes((prev) => ({ ...prev, [s.id]: '' }));
                    }}
                    className="px-3.5 py-2 border border-amber-400 text-amber-700 dark:text-amber-300 text-xs font-medium cursor-pointer"
                  >
                    Resubmit
                  </button>
                  <button
                    onClick={() =>
                      setConfirmState({
                        title: 'Reject verification?',
                        description: `Are you sure you want to reject ${s.displayName}’s profile? It will be removed from this list, moved to Rejected Profiles, and the seller will be notified.`,
                        confirmLabel: 'Yes, Reject & Notify',
                        cancelLabel: 'Go Back',
                        onConfirm: () => {
                          adminReviewVerification(
                            s.id,
                            'rejected',
                            reviewNotes[s.id] || 'Verification declined. Please update your details and resubmit.'
                          );
                          setReviewNotes((prev) => ({ ...prev, [s.id]: '' }));
                        },
                      })
                    }
                    className="px-3.5 py-2 border border-rose-300 text-rose-700 dark:text-rose-400 text-xs font-medium cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* REJECTED PROFILES */}
      {tab === 'rejected' && (
        <div className="space-y-4">
          {rejectedSellers.length === 0 ? (
            <EmptyState
              title="No rejected profiles"
              description="When you reject a seller verification, the profile is removed from Verifications, stored here, and the seller receives a notification."
              actionLabel="Back to Verifications"
              onAction={() => setTab('verifications')}
            />
          ) : (
            rejectedSellers.map((s) => (
              <div
                key={s.id}
                className="p-5 bg-white dark:bg-[#121714] border border-rose-200 dark:border-rose-900/60 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <SafeImage src={s.avatar} alt={s.displayName} className="w-11 h-11 rounded-full object-cover" />
                    <div>
                      <p className="font-semibold text-sm">{s.displayName} ({s.type})</p>
                      <p className="text-xs text-[#6B655D]">
                        {s.locality}, {s.city} · Doc: {s.submittedDocName || 'Not submitted'}
                      </p>
                      {s.rejectedAt && (
                        <p className="text-[11px] text-[#8E9691] mt-0.5">
                          Rejected on {formatShortDate(s.rejectedAt)} · Seller notified
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="inline-flex px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60">
                    Rejected
                  </span>
                </div>

                <div className="px-3.5 py-2.5 bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200/70 dark:border-rose-900/40 text-xs text-rose-900 dark:text-rose-200">
                  <strong>Reason sent to seller:</strong>{' '}
                  {s.verificationNote || 'Verification declined. Please update your details and resubmit.'}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    value={reviewNotes[s.id] || ''}
                    onChange={(e) => setReviewNotes({ ...reviewNotes, [s.id]: e.target.value })}
                    placeholder="Optional note before restoring or asking to resubmit"
                    className="flex-1 px-3 py-2 text-xs bg-[#FAF9F6] dark:bg-[#0E110F] border border-[#E5E1D8] dark:border-[#28312C]"
                  />
                  <button
                    onClick={() => {
                      adminReviewVerification(s.id, 'resubmit', reviewNotes[s.id] || 'Please re-upload clearer ID documents.');
                      setReviewNotes((prev) => ({ ...prev, [s.id]: '' }));
                    }}
                    className="px-3.5 py-2 border border-amber-400 text-amber-700 dark:text-amber-300 text-xs font-medium cursor-pointer"
                  >
                    Ask Resubmit
                  </button>
                  <button
                    onClick={() => {
                      adminReviewVerification(s.id, 'approved', reviewNotes[s.id] || 'Profile reviewed and restored.');
                      setReviewNotes((prev) => ({ ...prev, [s.id]: '' }));
                    }}
                    className="px-3.5 py-2 bg-[#1B4332] text-white text-xs font-medium cursor-pointer"
                  >
                    Restore &amp; Approve
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* PAYOUTS */}
      {tab === 'payouts' && (
        <div className="bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] divide-y divide-[#E5E1D8] dark:divide-[#242D28]">
          {payouts.map((p) => (
            <div key={p.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-medium text-sm">{p.sellerName} · {p.method}</p>
                <p className="text-xs text-[#6B655D]">{p.destination} · {p.id} · {p.requestedAt}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono font-semibold tabular-nums">{formatINR(p.amount)}</span>
                {p.status === 'pending' ? (
                  <button
                    onClick={() => adminProcessPayout(p.id)}
                    className="px-3.5 py-1.5 bg-[#1B4332] text-white text-xs font-medium cursor-pointer"
                  >
                    Mark Processed
                  </button>
                ) : (
                  <span
                    className={`text-xs font-semibold capitalize ${
                      p.status === 'processed'
                        ? 'text-[#1B4332] dark:text-[#74C69D]'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {p.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* LISTINGS */}
      {tab === 'listings' && (
        <div className="bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] divide-y divide-[#E5E1D8] dark:divide-[#242D28]">
          {dresses.map((d) => (
            <div key={d.id} className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <SafeImage src={d.images[0]} alt={d.title} className="w-12 h-14 object-cover shrink-0" />
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{d.title}</p>
                  <p className="text-xs text-[#6B655D] tabular-nums">
                    {formatINR(d.weekendPrice)} · {d.city} · Status: <strong>{d.status}</strong>
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  if (d.status !== 'hidden') {
                    setConfirmState({
                      title: 'Hide this listing?',
                      description: `Are you sure you want to hide "${d.title}" from the marketplace?`,
                      confirmLabel: 'Yes, Hide',
                      cancelLabel: 'Keep Visible',
                      onConfirm: () => adminToggleListingVisibility(d.id),
                    });
                  } else {
                    adminToggleListingVisibility(d.id);
                  }
                }}
                className="px-3.5 py-1.5 border border-[#D8D2C5] dark:border-[#333D38] text-xs font-medium cursor-pointer shrink-0"
              >
                {d.status === 'hidden' ? 'Restore' : 'Hide'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* REPORTS */}
      {tab === 'reports' && (
        <div className="space-y-3">
          {reports.map((r) => (
            <div
              key={r.id}
              className="p-5 bg-white dark:bg-[#121714] border border-[#E5E1D8] dark:border-[#242D28] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <p className="font-semibold text-sm">{r.subject} · {r.targetName}</p>
                <p className="text-xs text-[#6B655D] mt-0.5">{r.reason} — Reported by {r.reporterName}</p>
              </div>
              {r.status === 'open' ? (
                <button
                  onClick={() => adminResolveReport(r.id)}
                  className="px-4 py-2 bg-[#1B4332] text-white text-xs font-medium cursor-pointer"
                >
                  Mark Resolved
                </button>
              ) : (
                <span className="text-xs text-[#1B4332] dark:text-[#74C69D] font-medium">Resolved</span>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        description={confirmState?.description || ''}
        confirmLabel={confirmState?.confirmLabel}
        cancelLabel={confirmState?.cancelLabel}
        onConfirm={() => confirmState?.onConfirm()}
        onCancel={() => setConfirmState(null)}
      />
    </WorkspaceShell>
  );
};
