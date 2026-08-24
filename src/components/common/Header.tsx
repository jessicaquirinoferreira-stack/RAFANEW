import React, { useState } from 'react';
import {
  ShoppingBag,
  Search,
  Menu,
  X,
  Instagram,
  Facebook,
  Youtube,
  ShieldCheck,
  Sparkles,
  UserCheck
} from 'lucide-react';
import { RafaLogo } from './RafaLogo';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { motion, AnimatePresence } from 'motion/react';

interface HeaderProps {
  onOpenAdminLogin: () => void;
  onOpenAdminPanel: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenAdminLogin,
  onOpenAdminPanel,
  onNavigateSection
}) => {
  const { totalItemsCount, setIsCartOpen } = useCart();
  const { settings, isAdmin, searchQuery, setSearchQuery, setSelectedCategory } = useStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const navLinks = [
    { label: 'Início', href: '#inicio', category: 'Todos' },
    { label: 'Vitrine', href: '#vitrine', category: 'Todos' },
    { label: 'Lançamentos', href: '#vitrine', category: 'Lançamentos' },
    { label: 'Categorias', href: '#vitrine', category: 'Categorias' },
    { label: 'Sobre', href: '#sobre' },
    { label: 'Contato', href: '#contato' },
  ];

  const handleNavClick = (link: typeof navLinks[0]) => {
    if (link.category && link.category !== 'Categorias') {
      setSelectedCategory(link.category);
    }
    setIsMobileMenuOpen(false);
    onNavigateSection(link.href.replace('#', ''));
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B0B0B]/80 backdrop-blur-md border-b border-[#D4AF37]/20 transition-all duration-300">
      {/* Top Announcement Ribbon */}
      {settings.bannerAnnouncement && (
        <div className="bg-gradient-to-r from-[#0B0B0B] via-[#1A1810] to-[#0B0B0B] border-b border-[#D4AF37]/15 py-1.5 px-4 text-center">
          <p className="text-[11px] sm:text-xs font-semibold tracking-widest text-[#F0D77B] flex items-center justify-center gap-2">
            <Sparkles className="w-3 h-3 text-[#D4AF37] animate-pulse shrink-0" />
            <span className="truncate">
              {settings.bannerAnnouncement.replace(/\|?\s*FRETE GR[ÁA]TIS[^\w]*.*$/i, '').trim() || '🔥 NOVO DROP EXCLUSIVO LIBERADO | DROPPING QUALITY — STREETWEAR AUTÊNTICO'}
            </span>
            <Sparkles className="w-3 h-3 text-[#D4AF37] animate-pulse shrink-0" />
          </p>
        </div>
      )}

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo */}
          <div 
            onClick={() => handleNavClick(navLinks[0])}
            className="cursor-pointer transition-transform hover:scale-[1.02] active:scale-95"
            id="header-logo-container"
          >
            <RafaLogo size="md" />
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-8 text-xs font-bold uppercase tracking-widest">
            {navLinks.map((link) => (
              <button
                key={link.label}
                onClick={() => handleNavClick(link)}
                className="text-[#E5E5E5]/80 hover:text-[#D4AF37] transition-colors relative py-1 group cursor-pointer"
              >
                {link.label}
                <span className="absolute bottom-0 left-0 w-0 h-[1.5px] bg-[#D4AF37] transition-all duration-300 group-hover:w-full" />
              </button>
            ))}
          </nav>

          {/* Actions & Utilities */}
          <div className="flex items-center gap-4 sm:gap-6">
            
            {/* Search Bar / Toggle */}
            <div className="relative">
              {isSearchOpen ? (
                <div className="flex items-center bg-[#141414] border border-[#D4AF37]/40 rounded-full px-3 py-1.5 shadow-lg w-48 sm:w-64 transition-all">
                  <Search className="w-4 h-4 text-[#D4AF37] shrink-0 mr-2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar peça, hoodie, drop..."
                    autoFocus
                    className="bg-transparent text-xs text-[#E5E5E5] placeholder-[#737373] focus:outline-none w-full"
                  />
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setIsSearchOpen(false);
                    }}
                    className="text-[#737373] hover:text-[#E5E5E5] ml-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setIsSearchOpen(true)}
                  className="p-2.5 rounded-full text-[#E5E5E5]/80 hover:text-[#D4AF37] hover:bg-[#141414] border border-transparent hover:border-[#D4AF37]/30 transition-all"
                  title="Pesquisar produtos"
                  id="btn-search-toggle"
                >
                  <Search className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Admin Badge Shortcut / Login */}
            {isAdmin ? (
              <button
                onClick={onOpenAdminPanel}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#D4AF37]/15 text-[#F0D77B] border border-[#D4AF37]/40 hover:bg-[#D4AF37] hover:text-black transition-all"
                title="Acessar Painel Administrativo"
                id="btn-admin-shortcut"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>PAINEL ADMIN</span>
              </button>
            ) : (
              <button
                onClick={onOpenAdminLogin}
                className="w-10 h-10 rounded-full border border-[#D4AF37]/50 bg-[#141414] flex items-center justify-center cursor-pointer hover:border-[#D4AF37] hover:bg-[#1A1810] transition-all"
                title="Área Administrativa"
                id="btn-admin-login-header"
              >
                <UserCheck className="w-5 h-5 text-[#D4AF37]" />
              </button>
            )}

            {/* Shopping Cart Trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative w-10 h-10 rounded-full bg-[#141414] border border-[#D4AF37]/50 text-[#E5E5E5] hover:text-[#D4AF37] hover:border-[#D4AF37] transition-all hover:scale-105 active:scale-95 flex items-center justify-center cursor-pointer"
              id="btn-open-cart"
              title="Abrir Carrinho"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalItemsCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  key={totalItemsCount}
                  className="absolute -top-1.5 -right-1.5 bg-[#D4AF37] text-[#0B0B0B] text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-lg"
                >
                  {totalItemsCount}
                </motion.span>
              )}
            </button>

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2.5 text-[#E5E5E5] hover:text-[#D4AF37] rounded-lg hover:bg-[#141414]"
              id="btn-mobile-menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-[#0E0E0E] border-b border-[#D4AF37]/20 px-6 py-6 space-y-4"
          >
            <div className="flex flex-col space-y-3">
              {navLinks.map((link) => (
                <button
                  key={link.label}
                  onClick={() => handleNavClick(link)}
                  className="text-left text-sm tracking-widest uppercase font-bold text-[#E5E5E5] hover:text-[#D4AF37] py-2 border-b border-[#1F1F1F]"
                >
                  {link.label}
                </button>
              ))}

              {isAdmin ? (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenAdminPanel();
                  }}
                  className="flex items-center gap-2 text-sm font-bold text-[#F0D77B] py-2"
                >
                  <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                  Acessar Painel Admin
                </button>
              ) : (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenAdminLogin();
                  }}
                  className="flex items-center gap-2 text-xs text-[#A3A3A3] hover:text-[#D4AF37] py-2"
                >
                  <UserCheck className="w-4 h-4" />
                  Área Administrativa
                </button>
              )}
            </div>

            {/* Social Links in Mobile */}
            <div className="pt-4 border-t border-[#1F1F1F] flex items-center gap-4">
              <span className="text-xs text-[#737373] uppercase tracking-wider">Siga a marca:</span>
              {settings.instagram && (
                <a
                  href={`https://instagram.com/${settings.instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#D4AF37] p-1"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {settings.facebook && (
                <a
                  href={`https://facebook.com/${settings.facebook}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#D4AF37] p-1"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
