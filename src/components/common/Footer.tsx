import React from 'react';
import { RafaLogo } from './RafaLogo';
import { useStore } from '../../context/StoreContext';
import {
  Instagram,
  Facebook,
  Youtube,
  Mail,
  Phone,
  MapPin,
  Lock,
  Truck,
  RotateCcw,
  Sparkles,
  ArrowUpRight
} from 'lucide-react';

interface FooterProps {
  onOpenAdminLogin: () => void;
  onOpenAdminPanel: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenAdminLogin,
  onOpenAdminPanel,
  onNavigateSection
}) => {
  const { settings, isAdmin, setSelectedCategory } = useStore();

  const handleCategoryFilter = (cat: string) => {
    setSelectedCategory(cat);
    onNavigateSection('vitrine');
  };

  return (
    <footer className="bg-[#0B0B0B] border-t border-[#1F1F1F] pt-16 pb-10 text-[#E5E5E5] relative overflow-hidden">
      {/* Background Decorative Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-[#D4AF37]/5 blur-3xl rounded-full pointer-events-none" />

      {/* Value Badges Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 mb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 rounded-xl bg-[#141414] border border-[#1F1F1F]">
          
          <div className="flex items-center gap-4 p-2">
            <div className="p-3.5 rounded-lg bg-[#1F1F1F] text-[#D4AF37] border border-[#D4AF37]/30 shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold tracking-wider uppercase text-[#E5E5E5]">
                {settings.benefit1Title || 'Envios Seguros & Rastreados'}
              </h4>
              <p className="text-xs text-gray-400 mt-0.5">
                {settings.benefit1Desc || 'Envios rápidos com código de rastreamento para todo o Brasil'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-2 border-t md:border-t-0 md:border-l border-[#1F1F1F] md:pl-6">
            <div className="p-3.5 rounded-lg bg-[#1F1F1F] text-[#D4AF37] border border-[#D4AF37]/30 shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold tracking-wider uppercase text-[#E5E5E5]">
                {settings.benefit2Title || 'Dropping Quality Garantido'}
              </h4>
              <p className="text-xs text-gray-400 mt-0.5">
                {settings.benefit2Desc || 'Algodão pesado 260g-450g e aviamentos de alta resistência'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-2 border-t md:border-t-0 md:border-l border-[#1F1F1F] md:pl-6">
            <div className="p-3.5 rounded-lg bg-[#1F1F1F] text-[#D4AF37] border border-[#D4AF37]/30 shrink-0">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold tracking-wider uppercase text-[#E5E5E5]">
                {settings.benefit3Title || 'Atendimento Exclusivo'}
              </h4>
              <p className="text-xs text-gray-400 mt-0.5">
                {settings.benefit3Desc || 'Suporte humanizado e direto com nosso time via WhatsApp'}
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-[#1F1F1F]">
          
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <RafaLogo size="lg" />
            <p className="text-xs text-gray-400 leading-relaxed max-w-sm">
              {settings.slogan || 'Dropping Quality — Streetwear Autêntico & Alta Performance.'} Peças concebidas com matérias-primas selecionadas, cortes estruturados e design autêntico para quem não aceita o comum.
            </p>
            
            {/* Social Icons */}
            <div className="flex items-center gap-3 pt-2">
              {settings.instagram && (
                <a
                  href={`https://instagram.com/${settings.instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full border border-gray-700 flex items-center justify-center text-gray-400 hover:text-[#D4AF37] hover:border-[#D4AF37] transition-all"
                >
                  <Instagram className="w-3.5 h-3.5" />
                </a>
              )}
              {settings.facebook && (
                <a
                  href={`https://facebook.com/${settings.facebook}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full border border-gray-700 flex items-center justify-center text-gray-400 hover:text-[#D4AF37] hover:border-[#D4AF37] transition-all"
                >
                  <Facebook className="w-3.5 h-3.5" />
                </a>
              )}
              {settings.youtube && (
                <a
                  href={`https://youtube.com/@${settings.youtube}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full border border-gray-700 flex items-center justify-center text-gray-400 hover:text-[#D4AF37] hover:border-[#D4AF37] transition-all"
                >
                  <Youtube className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          {/* Quick Categories */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
              Coleções & Drops
            </h4>
            <ul className="space-y-2 text-xs text-gray-400">
              {['Camisetas Oversized', 'Hoodies & Moletons', 'Calças Cargo', 'Acessórios & Bonés', 'Sneakers'].map((cat) => (
                <li key={cat}>
                  <button
                    onClick={() => handleCategoryFilter(cat)}
                    className="hover:text-[#D4AF37] transition-colors flex items-center gap-1 group cursor-pointer"
                  >
                    <span>{cat}</span>
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-[#D4AF37]" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Navegação */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
              Navegação
            </h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li>
                <button onClick={() => onNavigateSection('inicio')} className="hover:text-[#D4AF37] transition-colors cursor-pointer">
                  Início
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateSection('vitrine')} className="hover:text-[#D4AF37] transition-colors cursor-pointer">
                  Vitrine
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateSection('sobre')} className="hover:text-[#D4AF37] transition-colors cursor-pointer">
                  Sobre
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateSection('contato')} className="hover:text-[#D4AF37] transition-colors cursor-pointer">
                  Contato
                </button>
              </li>
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
              Atendimento
            </h4>
            <div className="space-y-2.5 text-xs text-gray-400">
              <div className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <a href={`mailto:${settings.email || 'contato@rafadrops.com'}`} className="hover:text-[#D4AF37] break-all">
                  {settings.email || 'contato@rafadrops.com'}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <a
                  href={`https://wa.me/${(settings.whatsapp || '5548998329528').replace(/\D/g, '').startsWith('55') ? (settings.whatsapp || '5548998329528').replace(/\D/g, '') : `55${(settings.whatsapp || '48998329528').replace(/\D/g, '')}`}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#D4AF37]"
                >
                  {settings.phone || '(48) 99832-9528'}
                </a>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span>{settings.address || 'Florianópolis, SC - Brasil'}</span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar & Discreet Admin Link */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-gray-500">
          <p>{settings.footerCopyright || `© ${new Date().getFullYear()} RAFA DROPS - TODOS OS DIREITOS RESERVADOS`}</p>

          <div className="flex items-center gap-6">
            <span className="text-gray-500 flex items-center gap-1.5 font-medium">
              <Lock className="w-3.5 h-3.5 text-[#D4AF37]" />
              Pagamento Seguro via PIX / WhatsApp
            </span>

            {/* Discreet Admin Link */}
            <button
              onClick={isAdmin ? onOpenAdminPanel : onOpenAdminLogin}
              className="text-gray-500 hover:text-[#D4AF37] uppercase font-bold tracking-wider flex items-center gap-1 transition-colors cursor-pointer"
              id="footer-admin-link"
            >
              <Lock className="w-3 h-3" />
              <span>{isAdmin ? 'Painel Administrativo' : 'Área Administrativa'}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
