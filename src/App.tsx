import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { LandingPage } from './pages/LandingPage';
import { PublicReelsPage } from './pages/PublicReelsPage';
import { PublicPortfolioPage } from './pages/PublicPortfolioPage';
import { PrivateReviewPage } from './pages/PrivateReviewPage';
import { CreatorPanel } from './pages/CreatorPanel';
import { BrandPanel } from './pages/BrandPanel';
import { AdminPanel } from './pages/AdminPanel';
import { RoleSwitcherDrawer } from './components/layout/RoleSwitcherDrawer';
import { AuthModal } from './components/modals/AuthModal';
import { HireQuoteModal } from './components/modals/HireQuoteModal';
import { ReportReelModal } from './components/modals/ReportReelModal';
import { InvoiceModal } from './components/modals/InvoiceModal';
import { ConfirmModal, LegalModal, ToastContainer } from './components/ui/Primitives';

const AppRouter: React.FC = () => {
  const { route } = useApp();
  const cleanPath = route.split('?')[0] || '/';

  let screen: React.ReactNode;

  if (cleanPath === '/reels') {
    screen = <PublicReelsPage />;
  } else if (cleanPath.startsWith('/c/')) {
    const username = cleanPath.replace('/c/', '').split('/')[0];
    screen = <PublicPortfolioPage username={username} />;
  } else if (cleanPath.startsWith('/review/')) {
    const token = cleanPath.replace('/review/', '').split('/')[0];
    screen = <PrivateReviewPage token={token} />;
  } else if (cleanPath.startsWith('/creator')) {
    const sub = cleanPath.replace('/creator', '').replace(/^\//, '') || 'dashboard';
    screen = <CreatorPanel initialTab={sub} />;
  } else if (cleanPath.startsWith('/brand')) {
    const sub = cleanPath.replace('/brand', '').replace(/^\//, '') || 'dashboard';
    screen = <BrandPanel initialTab={sub} />;
  } else if (cleanPath.startsWith('/admin')) {
    screen = <AdminPanel />;
  } else {
    screen = <LandingPage />;
  }

  return (
    <>
      {screen}
      <RoleSwitcherDrawer />
      <AuthModal />
      <HireQuoteModal />
      <ReportReelModal />
      <InvoiceModal />
      <ConfirmModal />
      <LegalModal />
      <ToastContainer />
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
