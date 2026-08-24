import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { Coupon } from '../../types';
import { addCoupon, updateCoupon, deleteCoupon } from '../../firebase/dbService';
import {
  Ticket,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Sparkles,
  Percent,
  DollarSign,
  Calendar,
  Layers,
  Copy
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const AdminCoupons: React.FC = () => {
  const { coupons } = useStore();
  const { showToast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Partial<Coupon> | null>(null);

  const initialCoupon: Partial<Coupon> = {
    code: '',
    type: 'percentage',
    value: 10,
    minPurchase: 0,
    maxUses: 100,
    usedCount: 0,
    active: true,
    expiresAt: ''
  };

  const handleOpenAdd = () => {
    setEditingCoupon(initialCoupon);
    setIsEditing(true);
  };

  const handleOpenEdit = (coupon: Coupon) => {
    setEditingCoupon({ ...coupon });
    setIsEditing(true);
  };

  const handleSaveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCoupon?.code || !editingCoupon.value) {
      showToast('Campos obrigatórios', 'Informe código e valor do desconto.', 'error');
      return;
    }

    try {
      const couponData = {
        code: editingCoupon.code.toUpperCase().trim(),
        type: editingCoupon.type || 'percentage',
        value: Number(editingCoupon.value),
        minPurchase: Number(editingCoupon.minPurchase || 0),
        maxUses: editingCoupon.maxUses ? Number(editingCoupon.maxUses) : null,
        usedCount: editingCoupon.usedCount || 0,
        active: editingCoupon.active ?? true,
        expiresAt: editingCoupon.expiresAt || null
      };

      if (editingCoupon.id && !editingCoupon.id.startsWith('init-')) {
        await updateCoupon(editingCoupon.id, couponData);
        showToast('Cupom Atualizado', `Cupom ${couponData.code} modificado.`, 'success');
      } else {
        await addCoupon(couponData);
        showToast('Cupom Criado', `Cupom ${couponData.code} disponível para uso.`, 'success');
      }

      setIsEditing(false);
      setEditingCoupon(null);
    } catch (err: any) {
      showToast('Erro ao salvar', err.message, 'error');
    }
  };

  const handleDeleteCoupon = async (id: string, code: string) => {
    if (confirm(`Deseja excluir o cupom ${code}?`)) {
      try {
        if (!id.startsWith('init-')) {
          await deleteCoupon(id);
        }
        showToast('Cupom Excluído', `Código ${code} removido.`, 'info');
      } catch (err: any) {
        showToast('Erro', err.message, 'error');
      }
    }
  };

  const handleToggleActive = async (coupon: Coupon) => {
    try {
      if (!coupon.id.startsWith('init-')) {
        await updateCoupon(coupon.id, { active: !coupon.active });
      }
      showToast('Status modificado', `Cupom ${!coupon.active ? 'ativado' : 'desativado'}.`, 'info');
    } catch (err: any) {
      showToast('Erro', err.message, 'error');
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    showToast('Código Copiado!', `Cupom "${code}" copiado para a área de transferência.`, 'info');
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black uppercase text-white tracking-wider flex items-center gap-2">
            <Ticket className="w-5 h-5 text-[#D4AF37]" />
            Gerador de Cupons & Promoções
          </h2>
          <p className="text-xs text-[#A3A3A3]">
            Crie cupons de porcentagem ou valor fixo para campanhas e clientes VIP
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F0D77B] to-[#C9A227] text-black font-black text-xs tracking-widest uppercase gold-glow-button flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-black" />
          <span>CRIAR NOVO CUPOM</span>
        </button>
      </div>

      {/* Coupons Table */}
      <div className="rounded-2xl bg-[#141414] border border-[#262626] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#E5E5E5]">
            <thead className="bg-[#0B0B0B] border-b border-[#262626] text-[#A3A3A3] uppercase tracking-wider font-bold text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Código</th>
                <th className="py-3.5 px-4">Desconto</th>
                <th className="py-3.5 px-4">Compra Mínima</th>
                <th className="py-3.5 px-4">Usos / Limite</th>
                <th className="py-3.5 px-4">Validade</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]">
              {coupons.map((coupon) => (
                <tr key={coupon.id} className="hover:bg-[#1A1810]/40 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-[#F0D77B] text-sm bg-[#0B0B0B] px-2.5 py-1 rounded-lg border border-[#D4AF37]/30">
                        {coupon.code}
                      </span>
                      <button
                        onClick={() => handleCopyCode(coupon.code)}
                        className="text-[#737373] hover:text-[#D4AF37] p-1"
                        title="Copiar código"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>

                  <td className="py-3 px-4 font-black text-[#D4AF37]">
                    {coupon.type === 'percentage'
                      ? `${coupon.value}% OFF`
                      : `R$ ${coupon.value.toFixed(2).replace('.', ',')} OFF`}
                  </td>

                  <td className="py-3 px-4 text-[#A3A3A3]">
                    {coupon.minPurchase > 0 ? `R$ ${coupon.minPurchase.toFixed(2).replace('.', ',')}` : 'Sem mínimo'}
                  </td>

                  <td className="py-3 px-4">
                    <span className="font-bold text-white">
                      {coupon.usedCount || 0}
                    </span>
                    <span className="text-[#737373]"> / {coupon.maxUses || '∞'}</span>
                  </td>

                  <td className="py-3 px-4 text-[#A3A3A3]">
                    {coupon.expiresAt ? new Date(coupon.expiresAt).toLocaleDateString('pt-BR') : 'Indeterminada'}
                  </td>

                  <td className="py-3 px-4">
                    <button
                      onClick={() => handleToggleActive(coupon)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${
                        coupon.active
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                      }`}
                    >
                      {coupon.active ? 'Ativo' : 'Desativado'}
                    </button>
                  </td>

                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpenEdit(coupon)}
                        className="p-2 rounded-lg bg-[#0B0B0B] text-[#E5E5E5] hover:text-[#D4AF37] border border-[#262626] transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteCoupon(coupon.id, coupon.code)}
                        className="p-2 rounded-lg bg-[#0B0B0B] text-[#737373] hover:text-red-400 border border-[#262626] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit/Add Modal */}
      <AnimatePresence>
        {isEditing && editingCoupon && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-[#141414] border border-[#D4AF37]/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-[#E5E5E5]"
            >
              <button
                onClick={() => setIsEditing(false)}
                className="absolute top-4 right-4 p-2 text-[#737373] hover:text-white rounded-full bg-[#0B0B0B] border border-[#262626]"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="text-lg font-black uppercase tracking-wider text-white mb-6 flex items-center gap-2">
                <Ticket className="w-5 h-5 text-[#D4AF37]" />
                {editingCoupon.id ? 'Editar Cupom' : 'Criar Novo Cupom'}
              </h3>

              <form onSubmit={handleSaveCoupon} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                    Código do Cupom *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCoupon.code || ''}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, code: e.target.value.toUpperCase() })}
                    placeholder="Ex: RAFAVIP20"
                    className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white uppercase focus:outline-none focus:border-[#D4AF37] font-mono font-bold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                      Tipo de Desconto *
                    </label>
                    <select
                      value={editingCoupon.type || 'percentage'}
                      onChange={(e) => setEditingCoupon({ ...editingCoupon, type: e.target.value as any })}
                      className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="percentage">Porcentagem (%)</option>
                      <option value="fixed">Valor Fixo (R$)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                      Valor do Desconto *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={editingCoupon.value ?? ''}
                      onChange={(e) => setEditingCoupon({ ...editingCoupon, value: parseFloat(e.target.value) || 0 })}
                      placeholder="Ex: 10"
                      className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                      Compra Mínima (R$)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={editingCoupon.minPurchase ?? 0}
                      onChange={(e) => setEditingCoupon({ ...editingCoupon, minPurchase: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                      Limite de Usos (Máximo)
                    </label>
                    <input
                      type="number"
                      value={editingCoupon.maxUses ?? ''}
                      onChange={(e) => setEditingCoupon({ ...editingCoupon, maxUses: e.target.value ? parseInt(e.target.value, 10) : null })}
                      placeholder="Deixe vazio para ilimitado"
                      className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                    Data de Validade (Opcional)
                  </label>
                  <input
                    type="date"
                    value={editingCoupon.expiresAt || ''}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, expiresAt: e.target.value })}
                    className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="coupon-active-chk"
                    checked={editingCoupon.active ?? true}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, active: e.target.checked })}
                    className="accent-[#D4AF37] w-4 h-4"
                  />
                  <label htmlFor="coupon-active-chk" className="text-xs font-bold text-white cursor-pointer">
                    Cupom Ativo e Válido para Compras
                  </label>
                </div>

                <div className="pt-4 border-t border-[#262626] flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-5 py-3 rounded-xl bg-[#0B0B0B] text-[#A3A3A3] hover:text-white text-xs font-bold uppercase"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F0D77B] text-black font-black text-xs uppercase gold-glow-button"
                  >
                    Salvar Cupom
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
