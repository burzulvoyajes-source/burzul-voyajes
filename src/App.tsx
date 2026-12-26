/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import Footer from './components/Footer';
import KashmirSnowCanvas from './components/KashmirSnowCanvas';
import MobileBottomBar from './components/MobileBottomBar';
import Navbar from './components/Navbar';
import ScrollToTop from './components/ScrollToTop';
import TripAssistantWidget from './components/TripAssistantWidget';
import { PricingProvider } from './context/PricingContext';
import AboutPage from './pages/AboutPage';
import AdminPage from './pages/AdminPage';
import BookingTermsPage from './pages/BookingTermsPage';
import ContactPage from './pages/ContactPage';
import DestinationsPage from './pages/DestinationsPage';
import HomePage from './pages/HomePage';
import PackageDetailPage from './pages/PackageDetailPage';
import PackagesPage from './pages/PackagesPage';
import PaymentsPage from './pages/PaymentsPage';
import ServicesPage from './pages/ServicesPage';

export default function App() {
  return (
    <ErrorBoundary>
      <PricingProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body overflow-x-hidden">
            <Navbar />
            <div className="flex-1 flex flex-col">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/packages" element={<PackagesPage />} />
                <Route path="/packages/:slug" element={<PackageDetailPage />} />
                <Route path="/destinations" element={<DestinationsPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/payments" element={<PaymentsPage />} />
                <Route path="/booking-terms" element={<BookingTermsPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
            <Footer />
          </div>
          <MobileBottomBar />
          <TripAssistantWidget />
          <KashmirSnowCanvas />
        </BrowserRouter>
      </PricingProvider>
    </ErrorBoundary>
  );
}
