import React, { useState } from 'react';
import {
  ArrowLeft,
  LogOut,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SafeImage } from '../ui/Primitives';

export interface WorkspaceNavItem {
  key: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export interface WorkspaceSwitchItem {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active?: boolean;
  onClick: () => void;
}

export const WorkspaceShell: React.FC<{
  subtitle: string;
  profileName: string;
  profileMeta: string;
  profileAvatar?: string;
  workspaceItems: WorkspaceSwitchItem[];
  sidebarExtra?: React.ReactNode;
  navItems: WorkspaceNavItem[];
  activeKey: string;
  onSelect: (key: string) => void;
  footerActionLabel?: string;
  onFooterAction?: () => void;
  signOutLabel?: string;
  onSignOut: () => void;
  headerTitle: string;
  headerSubtitle: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}> = ({
  subtitle,
  profileName,
  profileMeta,
  profileAvatar,
  workspaceItems,
  sidebarExtra,
  navItems,
  activeKey,
  onSelect,
  footerActionLabel = 'Back to Marketplace',
  onFooterAction,
  signOutLabel = 'Sign Out',
  onSignOut,
  headerTitle,
  headerSubtitle,
  headerRight,
  children,
}) => {
  const { navigate, theme, toggleTheme } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleBack = onFooterAction || (() => navigate({ page: 'marketplace' }));

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#121714] text-[#1C1B19] dark:text-[#F4F3EF]">
      {/* Brand Block */}
      <div className="px-6 py-6 border-b border-[#E5E1D8] dark:border-[#242D28] flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate({ page: 'landing' })}
          className="text-left cursor-pointer group hover:opacity-80 transition-opacity"
        >
          <p className="font-mono text-lg font-bold tracking-[0.14em] text-[#1B4332] dark:text-[#F4F3EF] leading-none">
            RENTAL HUB
          </p>
          <p className="text-[10px] tracking-[0.18em] uppercase text-[#6B655D] dark:text-[#8E9691] mt-1.5">
            {subtitle}
          </p>
        </button>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-1.5 rounded-md text-[#5C574F] dark:text-[#A8A29A] hover:bg-[#F2F0EB] dark:hover:bg-[#1E2521] cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-md text-[#5C574F] dark:text-[#A8A29A] hover:bg-[#F2F0EB] dark:hover:bg-[#1E2521] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Profile Summary */}
      <div className="px-6 py-5 border-b border-[#E5E1D8] dark:border-[#242D28] flex items-center gap-3.5">
        {profileAvatar ? (
          <SafeImage
            src={profileAvatar}
            alt={profileName}
            className="w-11 h-11 rounded-full object-cover object-top shrink-0 border border-[#E5E1D8] dark:border-[#28312C]"
            fallbackTitle={profileName}
          />
        ) : (
          <div className="w-11 h-11 rounded-full bg-[#1B4332] dark:bg-[#40916C] text-white flex items-center justify-center font-serif text-lg font-semibold shrink-0">
            {profileName.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#1C1B19] dark:text-[#F4F3EF] truncate">
            {profileName}
          </p>
          <p className="text-xs text-[#6B655D] dark:text-[#8E9691] truncate">
            {profileMeta}
          </p>
        </div>
      </div>

      {/* Workspace Switcher */}
      <div className="px-6 py-4 border-b border-[#E5E1D8] dark:border-[#242D28] space-y-2">
        <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#6B655D] dark:text-[#8E9691]">
          Switch Workspace
        </p>
        <div className="space-y-1">
          {workspaceItems.map((ws) => {
            const Icon = ws.icon;
            return (
              <button
                key={ws.label}
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  ws.onClick();
                }}
                className={`w-full flex items-center gap-2.5 px-2 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  ws.active
                    ? 'text-[#1B4332] dark:text-[#74C69D] font-semibold bg-[#F4F7F5] dark:bg-[#19241E]'
                    : 'text-[#4B463F] dark:text-[#A8A29A] hover:text-[#1C1B19] dark:hover:text-[#F4F3EF] hover:bg-[#FAF9F6] dark:hover:bg-[#1A201D]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{ws.label}</span>
              </button>
            );
          })}
        </div>
        {sidebarExtra && <div className="pt-2">{sidebarExtra}</div>}
      </div>

      {/* Primary Sidebar Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-0 space-y-0.5" aria-label={subtitle}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeKey === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                onSelect(item.key);
              }}
              className={`relative w-full flex items-center justify-between gap-2 pl-6 pr-5 py-3 text-left text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                active
                  ? 'bg-[#EEF4F0] dark:bg-[#19241E] text-[#1B4332] dark:text-[#74C69D]'
                  : 'text-[#5C574F] dark:text-[#A8A29A] hover:bg-[#FAF9F6] dark:hover:bg-[#161C19] hover:text-[#1C1B19] dark:hover:text-[#F4F3EF]'
              }`}
            >
              {active && (
                <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#1B4332] dark:bg-[#52B788]" />
              )}
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="inline-flex items-center justify-center min-w-[21px] h-[21px] px-1.5 rounded-[2px] bg-[#1B4332] dark:bg-[#40916C] text-white font-mono tabular-nums text-[10px] font-semibold leading-none shrink-0">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Footer Links */}
      <div className="px-6 py-4 border-t border-[#E5E1D8] dark:border-[#242D28] space-y-1.5">
        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            handleBack();
          }}
          className="w-full flex items-center gap-2.5 py-1.5 text-xs font-medium text-[#4B463F] dark:text-[#A8A29A] hover:text-[#1C1B19] dark:hover:text-[#F4F3EF] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
          <span>{footerActionLabel}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            onSignOut();
          }}
          className="w-full flex items-center gap-2.5 py-1.5 text-xs font-medium text-[#B84A39] dark:text-[#F87171] hover:opacity-80 transition-opacity cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          <span>{signOutLabel}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAF9F6] dark:bg-[#0E110F] text-[#1C1B19] dark:text-[#F4F3EF]">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-[272px] shrink-0 border-r border-[#E5E1D8] dark:border-[#242D28] sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-[280px] max-w-[85vw] h-full border-r border-[#E5E1D8] dark:border-[#242D28] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Bar */}
        <div className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-white/95 dark:bg-[#121714]/95 backdrop-blur border-b border-[#E5E1D8] dark:border-[#242D28] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="p-1.5 rounded-md text-[#1C1B19] dark:text-[#F4F3EF] hover:bg-[#F2F0EB] dark:hover:bg-[#1E2521] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="font-mono text-sm font-bold leading-none text-[#1B4332] dark:text-[#F4F3EF] tracking-[0.12em]">
                RENTAL HUB
              </p>
              <p className="text-[9px] tracking-[0.18em] uppercase text-[#6B655D] dark:text-[#8E9691] mt-0.5 truncate">
                {subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-md text-[#5C574F] dark:text-[#A8A29A] cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        {/* Content Header */}
        <header className="px-5 sm:px-8 lg:px-10 pt-7 pb-6 border-b border-[#E5E1D8] dark:border-[#242D28] bg-[#FAF9F6] dark:bg-[#0E110F] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-serif text-3xl sm:text-[2.1rem] leading-tight font-semibold text-[#1C1B19] dark:text-[#F4F3EF]">
              {headerTitle}
            </h1>
            <p className="text-sm text-[#6B655D] dark:text-[#9CA39F] mt-1">
              {headerSubtitle}
            </p>
          </div>
          {headerRight && <div className="shrink-0">{headerRight}</div>}
        </header>

        {/* Scrollable Workspace Content */}
        <main className="flex-1 px-5 sm:px-8 lg:px-10 py-7 sm:py-8 max-w-6xl w-full">
          {children}
        </main>
      </div>
    </div>
  );
};
