import React, { useState, useEffect } from 'react';
import { ToastProvider } from './context/ToastContext';
import { StoreProvider, useStore } from './context/StoreContext';
import { CartProvider } from './context/CartContext';
import { SplashScreen } from './components/common/SplashScreen';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { FloatingWhatsApp } from './components/common/FloatingWhatsApp';
import { HeroBanner } from './components/store/HeroBanner';
import { ProductShowcase } from './components/store/ProductShowcase';
import { AboutSection } from './components/store/AboutSection';
import { ContactSection } from './components/store/ContactSection';
import { CartDrawer } from './components/store/CartDrawer';
import { AdminLoginModal } from './components/admin/AdminLoginModal';
import { AdminLayout } from './components/admin/AdminLayout';

const MainStoreContent: React.FC = () => {
  const { isAdmin, isAdminAuthenticated } = useStore();
  const [showSplash, setShowSplash] = useState(true);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [isAdminViewActive, setIsAdminViewActive] = useState(false);

  // When admin logs in or clicks admin panel, show Admin Dashboard
  if (isAdminViewActive && (isAdmin || isAdminAuthenticated)) {
    return <AdminLayout onClose={() => setIsAdminViewActive(false)} />;
  }

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#E5E5E5] flex flex-col font-['Montserrat',sans-serif] selection:bg-[#D4AF37] selection:text-black relative overflow-x-hidden">
      
      {/* Immersive UI Radial Background Glow Overlay */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-20 z-0" 
        style={{ 
          backgroundImage: 'radial-gradient(circle at 20% 30%, #D4AF37 0%, transparent 40%), radial-gradient(circle at 80% 70%, #C9A227 0%, transparent 40%)' 
        }} 
      />

      {/* Luxury Brand Splash Screen */}
      {showSplash && (
        <SplashScreen onComplete={() => setShowSplash(false)} />
      )}

      {/* Main Store View */}
      <Header
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
        onOpenAdminPanel={() => setIsAdminViewActive(true)}
        onNavigateSection={(sectionId) => {
          const el = document.getElementById(sectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        }}
      />

      <main className="flex-1 relative z-10">
        {/* Dynamic Hero Carousel */}
        <HeroBanner onCtaClick={(link) => {
          const target = link.replace('#', '');
          const el = document.getElementById(target);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        }} />

        {/* Product Showcase Vitrine with Filters & Search */}
        <ProductShowcase />

        {/* Brand Manifesto & Quality Craft */}
        <AboutSection />

        {/* Direct Contact & Support */}
        <ContactSection />
      </main>

      {/* Footer with Seal & Admin Access Link */}
      <Footer
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
        onOpenAdminPanel={() => setIsAdminViewActive(true)}
        onNavigateSection={(sectionId) => {
          const el = document.getElementById(sectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        }}
      />

      {/* Slide-over Cart & WhatsApp Checkout */}
      <CartDrawer />

      {/* Floating WhatsApp Action Button */}
      <FloatingWhatsApp />

      {/* Protected Admin Login Modal */}
      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onSuccess={() => {
          setIsAdminLoginOpen(false);
          setIsAdminViewActive(true);
        }}
      />

    </div>
  );
};

export default function App() {
  return (
    <ToastProvider>
      <StoreProvider>
        <CartProvider>
          <MainStoreContent />
        </CartProvider>
      </StoreProvider>
    </ToastProvider>
  );
}
