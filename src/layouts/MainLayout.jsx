import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import PageNavStrip from '../components/PageNavStrip';
import { ApiStatusBanner } from '../components/StateFeedback';
import { useForgeData } from '../context/ForgeContext';

export default function MainLayout() {
  const { pathname } = useLocation();
  const {
    isSeedMode,
    apiLoading,
    apiError,
    sessionExpired,
    dismissSessionExpired,
    refreshClubData,
  } = useForgeData();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--ink)]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <ApiStatusBanner
        isSeedMode={isSeedMode}
        loading={apiLoading}
        error={apiError}
        sessionExpired={sessionExpired}
        onRetry={() => refreshClubData()}
        onDismissSession={dismissSessionExpired}
      />
      <PageNavStrip />
      <main id="main-content" className="flex-1">
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
        >
          <Outlet />
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}
