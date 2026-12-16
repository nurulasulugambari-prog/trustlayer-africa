import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ToastProvider } from './components/Toast';
import { AssessPage } from './pages/Assess';
import { HistoryPage } from './pages/History';
import { HomePage } from './pages/Home';
import { NotFoundPage } from './pages/NotFound';
import { ReportPage } from './pages/Report';

const TITLES: Record<string, string> = {
  '/': 'TrustLayer Africa — Fraud Detection & Trust Assessment',
  '/assess': 'Assess Trust · TrustLayer Africa',
  '/report': 'Report Fraud · TrustLayer Africa',
  '/history': 'My History · TrustLayer Africa',
};

function AnimatedRoutes() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0 });
    document.title = TITLES[location.pathname] ?? 'TrustLayer Africa';
  }, [location.pathname]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<HomePage />} />
        <Route path="/assess" element={<AssessPage />} />
        <Route path="/report" element={<ReportPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <div className="flex min-h-screen flex-col pt-16">
        <Navbar />
        <main id="main" className="flex-1">
          <AnimatedRoutes />
        </main>
        <Footer />
      </div>
    </ToastProvider>
  );
}
