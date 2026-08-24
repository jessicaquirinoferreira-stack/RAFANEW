import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { Banner } from '../../types';
import { addBanner, updateBanner, deleteBanner } from '../../firebase/dbService';
import {
  Plus,
  Edit2,
  Trash2,
  Image as ImageIcon,
  Sparkles,
  Eye,
  EyeOff,
  Upload,
  Layers,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const AdminBanners: React.FC = () => {
  const { banners } = useStore();
  const { showToast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Partial<Banner> | null>(null);

  const initialBanner: Partial<Banner> = {
    title: '',
    subtitle: '',
    imageUrl: '',
    ctaText: 'VER LANÇAMENTOS',
    ctaLink: '#vitrine',
    order: (banners.length || 0) + 1,
    active: true
  };

  const handleOpenAdd = () => {
    setEditingBanner(initialBanner);
    setIsEditing(true);
  };

  const handleOpenEdit = (banner: Banner) => {
    setEditingBanner({ ...banner });
    setIsEditing(true);
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBanner?.title || !editingBanner.imageUrl) {
      showToast('Campos obrigatórios', 'Preencha o título e a URL da imagem.', 'error');
      return;
    }

    try {
      const bannerData = {
        title: editingBanner.title,
        subtitle: editingBanner.subtitle || '',
        imageUrl: editingBanner.imageUrl,
        ctaText: editingBanner.ctaText || 'VER LANÇAMENTOS',
        ctaLink: editingBanner.ctaLink || '#vitrine',
        order: Number(editingBanner.order || 1),
        active: editingBanner.active ?? true
      };

      if (editingBanner.id && !editingBanner.id.startsWith('banner-')) {
        await updateBanner(editingBanner.id, bannerData);
        showToast('Banner Atualizado', 'Alterações salvas com sucesso.', 'success');
      } else {
        await addBanner(bannerData);
        showToast('Banner Criado', 'Novo banner adicionado ao Hero Carousel.', 'success');
      }

      setIsEditing(false);
      setEditingBanner(null);
    } catch (err: any) {
      showToast('Erro', err.message, 'error');
    }
  };

  const handleDeleteBanner = async (id: string) => {
    if (confirm('Deseja excluir este banner rotativo?')) {
      try {
        if (!id.startsWith('banner-')) {
          await deleteBanner(id);
        }
        showToast('Banner Excluído', 'O slide foi removido.', 'info');
      } catch (err: any) {
        showToast('Erro', err.message, 'error');
      }
    }
  };

  const handleToggleActive = async (banner: Banner) => {
    try {
      if (!banner.id.startsWith('banner-')) {
        await updateBanner(banner.id, { active: !banner.active });
      }
      showToast('Status alterado', `Banner ${!banner.active ? 'ativado' : 'desativado'}.`, 'info');
    } catch (err: any) {
      showToast('Erro', err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black uppercase text-white tracking-wider flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-[#D4AF37]" />
            Gerenciar Banners do Hero
          </h2>
          <p className="text-xs text-[#A3A3A3]">
            Personalize as imagens e mensagens do carrossel principal
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F0D77B] to-[#C9A227] text-black font-black text-xs tracking-widest uppercase gold-glow-button flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4 text-black" />
          <span>NOVO BANNER ROTATIVO</span>
        </button>
      </div>

      {/* Banners Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {banners.map((banner, idx) => (
          <div
            key={banner.id || idx}
            className="rounded-2xl bg-[#141414] border border-[#262626] overflow-hidden shadow-xl flex flex-col justify-between"
          >
            <div className="relative aspect-[16/9] bg-[#0B0B0B] overflow-hidden">
              <img
                src={banner.imageUrl}
                alt={banner.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141414] to-transparent opacity-80" />
              
              <div className="absolute top-3 left-3">
                <span className="px-2.5 py-1 rounded-md bg-black/80 text-[#D4AF37] font-mono text-[10px] font-bold border border-[#D4AF37]/30">
                  Ordem: #{banner.order || idx + 1}
                </span>
              </div>

              <div className="absolute top-3 right-3">
                <button
                  onClick={() => handleToggleActive(banner)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition-all flex items-center gap-1 ${
                    banner.active
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                  }`}
                >
                  {banner.active ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  {banner.active ? 'Ativo' : 'Oculto'}
                </button>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <h4 className="text-sm font-black uppercase text-white leading-snug">
                  {banner.title}
                </h4>
                <p className="text-xs text-[#A3A3A3] mt-1 line-clamp-2">
                  {banner.subtitle}
                </p>
                <div className="mt-3 text-[10px] text-[#D4AF37] font-bold">
                  Botão CTA: <span className="text-white">{banner.ctaText}</span> ({banner.ctaLink})
                </div>
              </div>

              <div className="pt-3 border-t border-[#262626] flex items-center justify-end gap-2">
                <button
                  onClick={() => handleOpenEdit(banner)}
                  className="p-2 rounded-xl bg-[#0B0B0B] text-[#E5E5E5] hover:text-[#D4AF37] border border-[#262626] hover:border-[#D4AF37]/40 transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteBanner(banner.id)}
                  className="p-2 rounded-xl bg-[#0B0B0B] text-[#737373] hover:text-red-400 border border-[#262626] hover:border-red-500/40 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Add Modal */}
      <AnimatePresence>
        {isEditing && editingBanner && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-xl bg-[#141414] border border-[#D4AF37]/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-[#E5E5E5]"
            >
              <button
                onClick={() => setIsEditing(false)}
                className="absolute top-4 right-4 p-2 text-[#737373] hover:text-white rounded-full bg-[#0B0B0B] border border-[#262626]"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="text-lg font-black uppercase tracking-wider text-white mb-6 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#D4AF37]" />
                {editingBanner.id ? 'Editar Banner' : 'Novo Banner'}
              </h3>

              <form onSubmit={handleSaveBanner} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                    Título Principal *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingBanner.title || ''}
                    onChange={(e) => setEditingBanner({ ...editingBanner, title: e.target.value })}
                    placeholder="Ex: NOVA COLEÇÃO DROPPING QUALITY"
                    className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                    Subtítulo / Descrição
                  </label>
                  <input
                    type="text"
                    value={editingBanner.subtitle || ''}
                    onChange={(e) => setEditingBanner({ ...editingBanner, subtitle: e.target.value })}
                    placeholder="Ex: O ápice do streetwear autêntico. Peças limitadas."
                    className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                    URL da Imagem de Alta Resolução *
                  </label>
                  <input
                    type="url"
                    required
                    value={editingBanner.imageUrl || ''}
                    onChange={(e) => setEditingBanner({ ...editingBanner, imageUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                      Texto do Botão (CTA)
                    </label>
                    <input
                      type="text"
                      value={editingBanner.ctaText || 'VER LANÇAMENTOS'}
                      onChange={(e) => setEditingBanner({ ...editingBanner, ctaText: e.target.value })}
                      className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                      Ordem de Exibição
                    </label>
                    <input
                      type="number"
                      value={editingBanner.order || 1}
                      onChange={(e) => setEditingBanner({ ...editingBanner, order: parseInt(e.target.value, 10) || 1 })}
                      className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="banner-active-chk"
                    checked={editingBanner.active ?? true}
                    onChange={(e) => setEditingBanner({ ...editingBanner, active: e.target.checked })}
                    className="accent-[#D4AF37] w-4 h-4"
                  />
                  <label htmlFor="banner-active-chk" className="text-xs font-bold text-white cursor-pointer">
                    Banner Ativo no Carrossel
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
                    Salvar Banner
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
