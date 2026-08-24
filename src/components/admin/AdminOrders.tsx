import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { Order } from '../../types';
import { updateOrderStatus } from '../../firebase/dbService';
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  Truck,
  Phone,
  MapPin,
  MessageCircle,
  Eye,
  X,
  CreditCard,
  QrCode,
  DollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const AdminOrders: React.FC = () => {
  const { orders } = useStore();
  const { showToast } = useToast();

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('todos');

  const handleStatusChange = async (orderId: string, status: Order['status']) => {
    try {
      await updateOrderStatus(orderId, status);
      showToast('Status Atualizado', `Pedido alterado para ${status}.`, 'success');
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status });
      }
    } catch (err: any) {
      showToast('Erro ao alterar status', err.message, 'error');
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (filterStatus === 'todos') return true;
    return o.status === filterStatus;
  });

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'pago':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Pago</span>;
      case 'em_separacao':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-blue-500/20 text-blue-400 border border-blue-500/30">Em Separação</span>;
      case 'enviado':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-purple-500/20 text-purple-400 border border-purple-500/30">Enviado</span>;
      case 'entregue':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-emerald-600/30 text-emerald-300 border border-emerald-500/40">Entregue</span>;
      case 'cancelado':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-red-500/20 text-red-400 border border-red-500/30">Cancelado</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">Pendente</span>;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black uppercase text-white tracking-wider flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#D4AF37]" />
            Gerenciar Pedidos & Entregas
          </h2>
          <p className="text-xs text-[#A3A3A3]">
            {orders.length} pedidos recebidos via checkout do WhatsApp e site
          </p>
        </div>

        {/* Filter by status */}
        <div className="flex items-center gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-[#141414] border border-[#262626] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="todos">Todos os Status</option>
            <option value="pendente">Pendente</option>
            <option value="pago">Pago</option>
            <option value="em_separacao">Em Separação</option>
            <option value="enviado">Enviado</option>
            <option value="entregue">Entregue</option>
            <option value="cancelado">Cancelado</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-2xl bg-[#141414] border border-[#262626] overflow-hidden shadow-xl">
        {filteredOrders.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#737373] space-y-2">
            <ShoppingBag className="w-8 h-8 text-[#D4AF37] mx-auto opacity-50" />
            <p>Nenhum pedido encontrado com este filtro.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#E5E5E5]">
              <thead className="bg-[#0B0B0B] border-b border-[#262626] text-[#A3A3A3] uppercase tracking-wider font-bold text-[10px]">
                <tr>
                  <th className="py-3.5 px-4">Pedido #</th>
                  <th className="py-3.5 px-4">Cliente</th>
                  <th className="py-3.5 px-4">Cidade/UF</th>
                  <th className="py-3.5 px-4">Qtd Itens</th>
                  <th className="py-3.5 px-4">Total</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Detalhes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F1F1F]">
                {filteredOrders.map((order) => (
                  <tr key={order.id || order.orderNumber} className="hover:bg-[#1A1810]/40 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-[#F0D77B]">
                      #{order.orderNumber}
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-bold text-white">{order.customer?.fullName || 'Cliente'}</div>
                      <span className="text-[10px] text-[#737373]">{order.customer?.phone}</span>
                    </td>

                    <td className="py-3 px-4 text-[#A3A3A3]">
                      {order.customer?.city}/{order.customer?.state}
                    </td>

                    <td className="py-3 px-4">
                      {order.items?.length || 0} peças
                    </td>

                    <td className="py-3 px-4 font-black text-[#D4AF37]">
                      R$ {order.total?.toFixed(2).replace('.', ',')}
                    </td>

                    <td className="py-3 px-4">
                      {getStatusBadge(order.status)}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="px-3 py-1.5 rounded-lg bg-[#0B0B0B] text-[#E5E5E5] hover:text-[#D4AF37] hover:border-[#D4AF37]/50 border border-[#262626] text-xs font-bold transition-all"
                      >
                        Ver Detalhes
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-[#141414] border border-[#D4AF37]/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-[#E5E5E5] max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => setSelectedOrder(null)}
                className="absolute top-4 right-4 p-2 text-[#737373] hover:text-white rounded-full bg-[#0B0B0B] border border-[#262626]"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="border-b border-[#262626] pb-4 mb-6">
                <span className="text-[10px] text-[#A3A3A3] uppercase tracking-wider font-bold">
                  Detalhes do Pedido
                </span>
                <div className="flex items-center justify-between mt-1">
                  <h3 className="text-xl font-black text-white font-mono">
                    #{selectedOrder.orderNumber}
                  </h3>
                  {getStatusBadge(selectedOrder.status)}
                </div>
              </div>

              {/* Status Switcher Control */}
              <div className="mb-6 p-4 rounded-2xl bg-[#0B0B0B] border border-[#262626] space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block">
                  Alterar Status do Pedido:
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['pendente', 'pago', 'em_separacao', 'enviado', 'entregue', 'cancelado'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => handleStatusChange(selectedOrder.id, st)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase transition-all ${
                        selectedOrder.status === st
                          ? 'bg-[#D4AF37] text-black border border-[#D4AF37]'
                          : 'bg-[#141414] text-[#A3A3A3] border border-[#262626] hover:text-white'
                      }`}
                    >
                      {st.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Customer and Address Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="p-4 rounded-2xl bg-[#0B0B0B] border border-[#262626] space-y-2">
                  <h4 className="text-xs font-black uppercase text-[#D4AF37] flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" />
                    Cliente
                  </h4>
                  <p className="text-xs font-bold text-white">{selectedOrder.customer?.fullName}</p>
                  <p className="text-xs text-[#A3A3A3]">{selectedOrder.customer?.phone}</p>
                  <a
                    href={`https://wa.me/55${selectedOrder.customer?.phone.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold hover:bg-emerald-600/30 mt-2"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Chamar no WhatsApp
                  </a>
                </div>

                <div className="p-4 rounded-2xl bg-[#0B0B0B] border border-[#262626] space-y-1.5 text-xs">
                  <h4 className="text-xs font-black uppercase text-[#D4AF37] flex items-center gap-1.5 mb-2">
                    <MapPin className="w-3.5 h-3.5" />
                    Endereço de Entrega
                  </h4>
                  <p className="text-white font-medium">
                    {selectedOrder.customer?.street}, Nº {selectedOrder.customer?.number}
                    {selectedOrder.customer?.complement ? ` (${selectedOrder.customer?.complement})` : ''}
                  </p>
                  <p className="text-[#A3A3A3]">
                    {selectedOrder.customer?.neighborhood} • {selectedOrder.customer?.city} - {selectedOrder.customer?.state}
                  </p>
                  <p className="text-[#F0D77B] font-mono">CEP: {selectedOrder.customer?.cep}</p>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-3 mb-6">
                <h4 className="text-xs font-black uppercase tracking-wider text-white">
                  Itens Selecionados ({selectedOrder.items?.length})
                </h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {selectedOrder.items?.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#0B0B0B] border border-[#262626] text-xs"
                    >
                      <div className="flex items-center gap-3">
                        {item.image && (
                          <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />
                        )}
                        <div>
                          <div className="font-bold text-white">{item.name}</div>
                          <span className="text-[10px] text-[#A3A3A3]">Tam: {item.size} • Qtd: {item.quantity}x</span>
                        </div>
                      </div>
                      <span className="font-black text-[#D4AF37]">
                        R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial summary */}
              <div className="p-4 rounded-2xl bg-[#0B0B0B] border border-[#262626] space-y-2 text-xs">
                <div className="flex justify-between text-[#A3A3A3]">
                  <span>Subtotal</span>
                  <span>R$ {selectedOrder.subtotal?.toFixed(2).replace('.', ',')}</span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-[#F0D77B]">
                    <span>Desconto ({selectedOrder.couponCode})</span>
                    <span>-R$ {selectedOrder.discount?.toFixed(2).replace('.', ',')}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#A3A3A3]">
                  <span>Frete</span>
                  <span>{selectedOrder.shippingFee === 0 ? 'GRÁTIS' : `R$ ${selectedOrder.shippingFee?.toFixed(2).replace('.', ',')}`}</span>
                </div>
                <div className="pt-2 border-t border-[#262626] flex justify-between font-black text-sm text-white">
                  <span>Total</span>
                  <span className="text-[#D4AF37] font-mono text-base">
                    R$ {selectedOrder.total?.toFixed(2).replace('.', ',')}
                  </span>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
