import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { logoutAdmin } from '../../firebase/authService';
import { seedInitialDatabaseData } from '../../firebase/dbService';
import { RafaLogo } from '../common/RafaLogo';
import { AdminOverview } from './AdminOverview';
import { AdminProducts } from './AdminProducts';
import { AdminCategories } from './AdminCategories';
import { AdminBanners } from './AdminBanners';
import { AdminSocialContact } from './AdminSocialContact';
import { AdminPOS } from './AdminPOS';
import { AdminCoupons } from './AdminCoupons';
import { AdminOrders } from './AdminOrders';
import {
  LayoutDashboard,
  Layers,
  Tag,
  Image as ImageIcon,
  Receipt,
  Ticket,
  ShoppingBag,
  Share2,
  LogOut,
  ArrowLeft,
  Database,
  Sparkles,
  Menu,
  X,
  Settings
} from 'lucide-react';

interface AdminLayoutProps {
  onClose: () => void;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ onClose }) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  const handleLogout = async () => {
    await logoutAdmin();
    showToast('Sessão encerrada', 'Você saiu do painel de administração.', 'info');
    onClose();
  };

  const handleSeedDemoData = async () => {
    if (confirm('Deseja recarregar o banco com os produtos e banners oficiais da Rafa Drops?')) {
      setIsSeeding(true);
      try {
        await seedInitialDatabaseData();
        showToast('Banco Inicializado!', 'Produtos, cupons e banners carregados.', 'success');
      } catch (err: any) {
        showToast('Erro', err.message, 'error');
      } finally {
        setIsSeeding(false);
      }
    }
  };

  const navItems = [
    { id: 'overview', label: 'Visão Geral', icon: LayoutDashboard },
    { id: 'products', label: 'Produtos (Vitrine)', icon: Layers },
    { id: 'categories', label: 'Categorias & Grade', icon: Tag },
    { id: 'banners', label: 'Banners do Hero', icon: ImageIcon },
    { id: 'pos', label: 'PDV (Caixa Rápido)', icon: Receipt },
    { id: 'coupons', label: 'Cupons de Desconto', icon: Ticket },
    { id: 'orders', label: 'Pedidos', icon: ShoppingBag },
    { id: 'social', label: 'Configurações do Site', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#E5E5E5] flex flex-col font-['Montserrat',sans-serif]">
      
      {/* Admin Topbar */}
      <header className="h-16 bg-[#141414] border-b border-[#262626] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-[#A3A3A3] hover:text-white lg:hidden rounded-lg bg-[#0B0B0B]"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-3">
            <RafaLogo size="sm" showText={false} />
            <div>
              <span className="text-xs font-black tracking-widest uppercase text-white font-['Montserrat',sans-serif]">
                Rafa Drops
              </span>
              <span className="ml-2 px-2 py-0.5 rounded bg-[#D4AF37]/20 text-[#F0D77B] text-[9px] font-black tracking-wider uppercase border border-[#D4AF37]/30">
                PAINEL ADMIN
              </span>
            </div>
          </div>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#0B0B0B] hover:bg-[#1F1F1F] text-xs font-bold text-[#E5E5E5] border border-[#262626] transition-all"
          >
            <ArrowLeft className="w-4 h-4 text-[#D4AF37]" />
            <span className="hidden sm:inline">Voltar para a Loja</span>
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-red-950/40 hover:bg-red-900/60 text-xs font-bold text-red-300 border border-red-800/40 transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>
      </header>

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-16 left-0 z-30 w-64 bg-[#111111] border-r border-[#1F1F1F] p-4 flex flex-col justify-between transition-transform duration-300 lg:static lg:translate-x-0 ${
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="space-y-1.5">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#737373] px-3 block mb-2">
              Menu de Gestão
            </span>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-[#D4AF37] to-[#F0D77B] text-black font-black shadow-lg shadow-[#D4AF37]/20'
                      : 'text-[#A3A3A3] hover:text-white hover:bg-[#1A1810]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-black' : 'text-[#D4AF37]'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Database Seed / Reset Utility */}
          <div className="pt-4 border-t border-[#1F1F1F] space-y-2">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#737373] px-3 block">
              Sincronização
            </span>
            <button
              onClick={handleSeedDemoData}
              disabled={isSeeding}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-[#141414] hover:bg-[#1F1F1F] text-[#A3A3A3] hover:text-[#F0D77B] text-[11px] font-bold border border-[#262626] transition-all"
              title="Recarrega dados padrão caso o banco esteja vazio"
            >
              <Database className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{isSeeding ? 'Carregando...' : 'Carregar Catálogo Inicial'}</span>
            </button>
          </div>
        </aside>

        {/* Content View Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#0B0B0B]">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'overview' && <AdminOverview onNavigateTab={(t) => setActiveTab(t)} />}
            {activeTab === 'products' && <AdminProducts />}
            {activeTab === 'categories' && <AdminCategories />}
            {activeTab === 'banners' && <AdminBanners />}
            {activeTab === 'pos' && <AdminPOS />}
            {activeTab === 'coupons' && <AdminCoupons />}
            {activeTab === 'orders' && <AdminOrders />}
            {activeTab === 'social' && <AdminSocialContact />}
          </div>
        </main>

      </div>

    </div>
  );
};
