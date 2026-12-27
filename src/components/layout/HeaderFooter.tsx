import React, { useRef, useState } from 'react';
import {
  Compass,
  Heart,
  Home,
  Menu,
  Moon,
  Sun,
  User,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const Header: React.FC = () => {
  const { route, navigate, theme, toggleTheme, user } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks: Array<{ label: string; active: boolean; onClick: () => void }> = [
    {
      label: 'Marketplace',
      active: route.page === 'marketplace',
      onClick: () => navigate({ page: 'marketplace' }),
    },
    {
      label: 'Sellers',
      active: route.page === 'sellers' || route.page === 'seller',
      onClick: () => navigate({ page: 'sellers' }),
    },
    {
      label: 'Lookbooks',
      active: route.page === 'shop',
      onClick: () => navigate({ page: 'shop', slug: 'kala-and-loom' }),
    },
    {
      label: 'About',
      active: route.page === 'about',
      onClick: () => navigate({ page: 'about' }),
    },
  ];

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#FAF9F6]/95 dark:bg-[#0E110F]/95 backdrop-blur border-b border-[#E5E1D8] dark:border-[#28312C]">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <button
          onClick={() => navigate({ page: 'landing' })}
          className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#1C1B19] dark:text-[#F4F3EF] cursor-pointer whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity"
          aria-label="Rental Hub home"
        >
          Rental Hub
        </button>

        {/* Zone 2: Clean single-line text nav links (4 items) */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          {navLinks.map((item) => (
            <button
              key={item.label}
              onClick={item.onClick}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                item.active
                  ? 'text-[#1B4332] dark:text-[#52B788] border-b border-[#1B4332] dark:border-[#52B788]'
                  : 'text-[#5C574F] dark:text-[#A8A29A] hover:text-[#1C1B19] dark:hover:text-[#F4F3EF]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Theme + Single Primary Account Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-2 rounded-lg text-[#5C574F] dark:text-[#A8A29A] hover:bg-[#F2F0EB] dark:hover:bg-[#1E2521] transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <button
              onClick={() => navigate({ page: 'account', tab: 'overview' })}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] dark:hover:bg-[#52B788] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <User className="w-3.5 h-3.5" />
              <span className="max-w-[110px] truncate">{user.name.split(' ')[0]}</span>
            </button>
          ) : (
            <button
              onClick={() => navigate({ page: 'login' })}
              className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-medium rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-[#40916C] dark:hover:bg-[#52B788] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          )}

          <button
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="md:hidden p-2 rounded-lg text-[#1C1B19] dark:text-[#F4F3EF] hover:bg-[#F2F0EB] dark:hover:bg-[#1E2521]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#FAF9F6] dark:bg-[#0E110F] border-b border-[#E5E1D8] dark:border-[#28312C] px-4 py-4 space-y-1 shadow-lg">
          {navLinks.map((item) => (
            <button
              key={item.label}
              onClick={() => {
                setMobileOpen(false);
                item.onClick();
              }}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                item.active
                  ? 'bg-[#E8F2EC] dark:bg-[#1E2521] text-[#1B4332] dark:text-[#52B788]'
                  : 'text-[#1C1B19] dark:text-[#F4F3EF] hover:bg-[#F2F0EB] dark:hover:bg-[#161B18]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-[#E5E1D8] dark:border-[#28312C]">
            <button
              onClick={() => {
                setMobileOpen(false);
                navigate(user ? { page: 'account', tab: 'overview' } : { page: 'login' });
              }}
              className="w-full py-2.5 rounded-lg text-sm font-medium bg-[#1B4332] dark:bg-[#40916C] text-white"
            >
              {user ? `Account · ${user.name.split(' ')[0]}` : 'Sign In / Create Account'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export const MobileBottomNav: React.FC = () => {
  const { route, navigate, user } = useApp();
  if (route.page === 'admin' || route.page === 'admin-login' || route.page === 'login' || route.page === 'register') {
    return null;
  }

  const items = [
    { label: 'Home', icon: Home, active: route.page === 'landing', go: () => navigate({ page: 'landing' }) },
    { label: 'Explore', icon: Compass, active: route.page === 'marketplace', go: () => navigate({ page: 'marketplace' }) },
    { label: 'Sellers', icon: Users, active: route.page === 'sellers' || route.page === 'seller', go: () => navigate({ page: 'sellers' }) },
    { label: 'Saved', icon: Heart, active: route.page === 'account' && route.tab === 'favorites', go: () => navigate(user ? { page: 'account', tab: 'favorites' } : { page: 'login' }) },
    { label: 'Account', icon: User, active: route.page === 'account' && route.tab !== 'favorites', go: () => navigate(user ? { page: 'account', tab: 'overview' } : { page: 'login' }) },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#FAF9F6]/95 dark:bg-[#0E110F]/95 backdrop-blur border-t border-[#E5E1D8] dark:border-[#28312C] grid grid-cols-5"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.label}
            onClick={item.go}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              item.active
                ? 'text-[#1B4332] dark:text-[#52B788]'
                : 'text-[#5C574F] dark:text-[#A8A29A]'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="leading-none">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

export const Footer: React.FC = () => {
  const { navigate, location } = useApp();
  const clicksRef = useRef<number[]>([]);

  // Discreet backup trigger: 5 rapid clicks on © symbol
  const handleDiscreetClick = () => {
    const now = Date.now();
    clicksRef.current = [...clicksRef.current.filter((t) => now - t < 2500), now];
    if (clicksRef.current.length >= 5) {
      clicksRef.current = [];
      navigate({ page: 'admin-login' });
    }
  };

  return (
    <footer className="mt-20 border-t border-[#E5E1D8] dark:border-[#28312C] bg-[#F2F0EB]/60 dark:bg-[#161B18]/70 pb-20 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-1">
            <button
              type="button"
              onClick={() => navigate({ page: 'landing' })}
              className="font-serif text-2xl font-bold tracking-tight text-[#1C1B19] dark:text-[#F4F3EF] mb-3 cursor-pointer hover:opacity-80 transition-opacity"
            >
              Rental Hub
            </button>
            <p className="text-sm text-[#5C574F] dark:text-[#A8A29A] leading-relaxed">
              Editorial fashion rental across {location.city} and major Indian cities. Prices displayed in ₹ with transparent deposits.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#1C1B19] dark:text-[#F4F3EF] mb-3">
              Explore
            </h4>
            <ul className="space-y-2 text-sm text-[#5C574F] dark:text-[#A8A29A]">
              <li><button onClick={() => navigate({ page: 'marketplace' })} className="hover:text-[#1B4332] dark:hover:text-[#52B788] cursor-pointer">All Outfits</button></li>
              <li><button onClick={() => navigate({ page: 'marketplace', sellerType: 'individual' })} className="hover:text-[#1B4332] dark:hover:text-[#52B788] cursor-pointer">Personal Sellers</button></li>
              <li><button onClick={() => navigate({ page: 'marketplace', sellerType: 'shop' })} className="hover:text-[#1B4332] dark:hover:text-[#52B788] cursor-pointer">Rental Shops</button></li>
              <li><button onClick={() => navigate({ page: 'sellers' })} className="hover:text-[#1B4332] dark:hover:text-[#52B788] cursor-pointer">All Sellers</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#1C1B19] dark:text-[#F4F3EF] mb-3">
              Account
            </h4>
            <ul className="space-y-2 text-sm text-[#5C574F] dark:text-[#A8A29A]">
              <li><button onClick={() => navigate({ page: 'login' })} className="hover:text-[#1B4332] dark:hover:text-[#52B788] cursor-pointer">Sign In</button></li>
              <li><button onClick={() => navigate({ page: 'register' })} className="hover:text-[#1B4332] dark:hover:text-[#52B788] cursor-pointer">Create Account</button></li>
              <li><button onClick={() => navigate({ page: 'account', tab: 'bookings' })} className="hover:text-[#1B4332] dark:hover:text-[#52B788] cursor-pointer">My Bookings</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#1C1B19] dark:text-[#F4F3EF] mb-3">
              Policies &amp; Support
            </h4>
            <ul className="space-y-2 text-sm text-[#5C574F] dark:text-[#A8A29A]">
              <li><button onClick={() => navigate({ page: 'about' })} className="hover:text-[#1B4332] dark:hover:text-[#52B788] cursor-pointer">About &amp; Terms</button></li>
              <li><button onClick={() => navigate({ page: 'help' })} className="hover:text-[#1B4332] dark:hover:text-[#52B788] cursor-pointer">Help &amp; Sizing Guide</button></li>
              <li><button onClick={() => navigate({ page: 'contact' })} className="hover:text-[#1B4332] dark:hover:text-[#52B788] cursor-pointer">Contact &amp; Complaints</button></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E5E1D8] dark:border-[#28312C] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5C574F] dark:text-[#A8A29A]">
          <p>
            <button
              type="button"
              onClick={handleDiscreetClick}
              className="select-none cursor-default hover:text-[#5C574F]"
              aria-label="Copyright"
            >
              ©
            </button>{' '}
            2026 Rental Hub India. All prices shown in INR (₹).
          </p>

          {/* Discreet hover-only admin login zone in footer */}
          <div className="group flex items-center gap-4 min-h-[24px] px-2 -mx-2 rounded">
            <span className="text-[#5C574F] dark:text-[#A8A29A]">
              Verified wardrobes · Transparent deposits · Direct Call &amp; WhatsApp
            </span>
            <button
              type="button"
              onClick={() => navigate({ page: 'admin-login' })}
              className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-200 text-[11px] font-medium text-[#1B4332] dark:text-[#52B788] hover:underline whitespace-nowrap cursor-pointer"
              tabIndex={0}
              aria-label="Administrator login"
            >
              Admin
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
