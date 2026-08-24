import React from 'react';
import { useStore } from '../../context/StoreContext';
import {
  Package,
  Sparkles,
  ShoppingBag,
  AlertTriangle,
  DollarSign,
  TrendingUp,
  ArrowUpRight,
  Clock,
  CheckCircle2
} from 'lucide-react';

interface AdminOverviewProps {
  onNavigateTab: (tab: string) => void;
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({ onNavigateTab }) => {
  const { products, orders, posSales } = useStore();

  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.active).length;
  const featuredProducts = products.filter((p) => p.featured).length;
  const lowStockProducts = products.filter((p) => p.stock > 0 && p.stock <= 5);
  const outOfStockProducts = products.filter((p) => p.stock <= 0);

  const totalOrdersCount = orders.length;
  const totalPOSSalesCount = posSales.length;

  const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0) +
    posSales.reduce((sum, s) => sum + (s.total || 0), 0);

  return (
    <div className="space-y-8">
      
      {/* Top Banner KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Total Products */}
        <div className="p-6 rounded-2xl bg-[#141414] border border-[#262626] hover:border-[#D4AF37]/40 transition-all space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#A3A3A3]">
              Catálogo Total
            </span>
            <div className="p-2.5 rounded-xl bg-[#0B0B0B] text-[#D4AF37] border border-[#D4AF37]/30">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-black text-white font-['Outfit',sans-serif]">
              {totalProducts}
            </span>
            <p className="text-[11px] text-[#A3A3A3] mt-1">
              <strong className="text-[#F0D77B]">{activeProducts}</strong> ativos na vitrine pública
            </p>
          </div>
        </div>

        {/* Featured Products */}
        <div className="p-6 rounded-2xl bg-[#141414] border border-[#262626] hover:border-[#D4AF37]/40 transition-all space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#A3A3A3]">
              Em Destaque
            </span>
            <div className="p-2.5 rounded-xl bg-[#0B0B0B] text-[#F0D77B] border border-[#D4AF37]/30">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-black text-white font-['Outfit',sans-serif]">
              {featuredProducts}
            </span>
            <p className="text-[11px] text-[#A3A3A3] mt-1">
              Exibidos com prioridade no topo
            </p>
          </div>
        </div>

        {/* Total Orders / Leads */}
        <div className="p-6 rounded-2xl bg-[#141414] border border-[#262626] hover:border-[#D4AF37]/40 transition-all space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#A3A3A3]">
              Pedidos & PDV
            </span>
            <div className="p-2.5 rounded-xl bg-[#0B0B0B] text-emerald-400 border border-emerald-500/30">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-black text-white font-['Outfit',sans-serif]">
              {totalOrdersCount + totalPOSSalesCount}
            </span>
            <p className="text-[11px] text-[#A3A3A3] mt-1">
              {totalOrdersCount} WhatsApp + {totalPOSSalesCount} Caixa PDV
            </p>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="p-6 rounded-2xl bg-[#141414] border border-[#262626] hover:border-amber-500/40 transition-all space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#A3A3A3]">
              Alertas de Estoque
            </span>
            <div className="p-2.5 rounded-xl bg-[#0B0B0B] text-amber-400 border border-amber-500/30">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-black text-white font-['Outfit',sans-serif]">
              {lowStockProducts.length + outOfStockProducts.length}
            </span>
            <p className="text-[11px] text-amber-300 mt-1">
              {lowStockProducts.length} baixos • {outOfStockProducts.length} esgotados
            </p>
          </div>
        </div>

      </div>

      {/* Quick Action Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div 
          onClick={() => onNavigateTab('products')}
          className="p-5 rounded-2xl bg-gradient-to-br from-[#141414] to-[#1A1810] border border-[#D4AF37]/30 hover:border-[#D4AF37] cursor-pointer transition-all flex items-center justify-between group"
        >
          <div>
            <h4 className="text-sm font-black uppercase text-white group-hover:text-[#F0D77B] transition-colors">
              Adicionar Novo Drop
            </h4>
            <p className="text-xs text-[#A3A3A3] mt-0.5">Cadastre fotos, estoque e tamanhos</p>
          </div>
          <ArrowUpRight className="w-5 h-5 text-[#D4AF37] group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
        </div>

        <div 
          onClick={() => onNavigateTab('categories')}
          className="p-5 rounded-2xl bg-gradient-to-br from-[#141414] to-[#161824] border border-blue-500/30 hover:border-blue-400 cursor-pointer transition-all flex items-center justify-between group"
        >
          <div>
            <h4 className="text-sm font-black uppercase text-white group-hover:text-blue-300 transition-colors">
              Gerenciar Categorias
            </h4>
            <p className="text-xs text-[#A3A3A3] mt-0.5">Criar, editar e excluir departamentos</p>
          </div>
          <ArrowUpRight className="w-5 h-5 text-blue-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
        </div>

        <div 
          onClick={() => onNavigateTab('pos')}
          className="p-5 rounded-2xl bg-gradient-to-br from-[#141414] to-[#141A14] border border-emerald-500/30 hover:border-emerald-400 cursor-pointer transition-all flex items-center justify-between group"
        >
          <div>
            <h4 className="text-sm font-black uppercase text-white group-hover:text-emerald-400 transition-colors">
              Abrir Caixa (PDV)
            </h4>
            <p className="text-xs text-[#A3A3A3] mt-0.5">Venda presencial rápida</p>
          </div>
          <ArrowUpRight className="w-5 h-5 text-emerald-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
        </div>

        <div 
          onClick={() => onNavigateTab('coupons')}
          className="p-5 rounded-2xl bg-gradient-to-br from-[#141414] to-[#1A141A] border border-[#D4AF37]/30 hover:border-[#D4AF37] cursor-pointer transition-all flex items-center justify-between group"
        >
          <div>
            <h4 className="text-sm font-black uppercase text-white group-hover:text-[#F0D77B] transition-colors">
              Cupons VIP
            </h4>
            <p className="text-xs text-[#A3A3A3] mt-0.5">Criar códigos promocionais</p>
          </div>
          <ArrowUpRight className="w-5 h-5 text-[#D4AF37] group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
        </div>

      </div>

      {/* Two Column Section: Low Stock & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Low Stock Warning Table */}
        <div className="p-6 rounded-2xl bg-[#141414] border border-[#262626] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Necessitam de Reposição de Estoque
            </h3>
            <button
              onClick={() => onNavigateTab('products')}
              className="text-xs text-[#D4AF37] hover:underline"
            >
              Gerenciar todos
            </button>
          </div>

          {lowStockProducts.length === 0 && outOfStockProducts.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#A3A3A3] flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Nenhum produto com estoque crítico no momento!
            </div>
          ) : (
            <div className="space-y-2.5">
              {[...outOfStockProducts, ...lowStockProducts].slice(0, 5).map((prod) => (
                <div
                  key={prod.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#0B0B0B] border border-[#262626]"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={prod.images?.[0] || ''}
                      alt={prod.name}
                      className="w-10 h-10 rounded-lg object-cover bg-[#141414]"
                    />
                    <div>
                      <h5 className="text-xs font-bold text-white truncate max-w-[200px]">
                        {prod.name}
                      </h5>
                      <span className="text-[10px] text-[#A3A3A3]">{prod.category}</span>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${
                      prod.stock <= 0
                        ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    }`}
                  >
                    {prod.stock <= 0 ? 'Esgotado' : `${prod.stock} unids`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent WhatsApp Orders */}
        <div className="p-6 rounded-2xl bg-[#141414] border border-[#262626] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#D4AF37]" />
              Últimos Pedidos Gerados
            </h3>
            <button
              onClick={() => onNavigateTab('orders')}
              className="text-xs text-[#D4AF37] hover:underline"
            >
              Ver todos ({orders.length})
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#A3A3A3]">
              Nenhum pedido recebido ainda. Os pedidos finalizados no checkout aparecerão aqui em tempo real!
            </div>
          ) : (
            <div className="space-y-2.5">
              {orders.slice(0, 5).map((order) => (
                <div
                  key={order.id || order.orderNumber}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#0B0B0B] border border-[#262626]"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-[#F0D77B]">
                        #{order.orderNumber}
                      </span>
                      <span className="text-xs text-white font-medium">
                        {order.customer?.fullName || 'Cliente'}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#737373]">
                      {order.items?.length} {order.items?.length === 1 ? 'item' : 'itens'} • {order.customer?.city}/{order.customer?.state}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-black text-[#D4AF37]">
                      R$ {order.total.toFixed(2).replace('.', ',')}
                    </span>
                    <span className="block text-[9px] uppercase font-bold text-amber-400">
                      {order.status || 'Pendente'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
