/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Footer, Header, MobileBottomNav } from './components/layout/HeaderFooter';
import { ToastStack } from './components/ui/Primitives';
import { MessageSellerModal } from './components/ui/MessageSellerModal';
import { LandingPage } from './components/pages/LandingPage';
import { MarketplacePage } from './components/pages/MarketplacePage';
import { DressDetailPage } from './components/pages/DressDetailPage';
import { SellersDirectoryPage } from './components/pages/SellersDirectoryPage';
import { IndividualStorefrontPage } from './components/pages/IndividualStorefrontPage';
import { ShopStorefrontPage } from './components/pages/ShopStorefrontPage';
import { AuthPages } from './components/pages/AuthPages';
import { BuyerDashboard } from './components/pages/BuyerDashboard';
import { SellerDashboard } from './components/pages/SellerDashboard';
import { AdminDashboard, AdminLoginPage } from './components/pages/AdminPortal';
import { InfoPages } from './components/pages/InfoPages';

const AppRouter: React.FC = () => {
  const { route } = useApp();

  // Dedicated full-height workspace shells with left sidebar navigation
  if (route.page === 'admin-login') {
    return (
      <>
        <AdminLoginPage />
        <MessageSellerModal />
        <ToastStack />
      </>
    );
  }
  if (route.page === 'admin') {
    return (
      <>
        <AdminDashboard />
        <MessageSellerModal />
        <ToastStack />
      </>
    );
  }
  if (route.page === 'account') {
    return (
      <>
        <BuyerDashboard initialTab={route.tab} />
        <MessageSellerModal />
        <ToastStack />
      </>
    );
  }
  if (route.page === 'seller-studio') {
    return (
      <>
        <SellerDashboard />
        <MessageSellerModal />
        <ToastStack />
      </>
    );
  }

  let view: React.ReactNode = <LandingPage />;
  switch (route.page) {
    case 'landing':
      view = <LandingPage />;
      break;
    case 'marketplace':
      view = (
        <MarketplacePage
          initialQuery={route.query}
          initialCategory={route.category}
          initialSellerType={route.sellerType}
        />
      );
      break;
    case 'dress':
      view = <DressDetailPage dressId={route.id} />;
      break;
    case 'sellers':
      view = <SellersDirectoryPage />;
      break;
    case 'seller':
      view = <IndividualStorefrontPage slug={route.slug} />;
      break;
    case 'shop':
      view = <ShopStorefrontPage slug={route.slug} />;
      break;
    case 'login':
    case 'register':
    case 'forgot-password':
    case 'reset-password':
      view = <AuthPages mode={route.page} />;
      break;
    case 'about':
    case 'help':
    case 'contact':
      view = <InfoPages page={route.page} />;
      break;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C1B19] dark:bg-[#0E110F] dark:text-[#F4F3EF] transition-colors">
      <Header />
      <main className="flex-1 w-full pb-16 md:pb-0">{view}</main>
      <Footer />
      <MobileBottomNav />
      <MessageSellerModal />
      <ToastStack />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
