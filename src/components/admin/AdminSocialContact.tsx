import React, { useState, useEffect } from 'react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { updateStoreSettings } from '../../firebase/dbService';
import {
  Phone,
  Mail,
  Instagram,
  Facebook,
  Youtube,
  MapPin,
  Truck,
  MessageSquare,
  Save,
  Sparkles,
  Share2
} from 'lucide-react';

export const AdminSocialContact: React.FC = () => {
  const { settings } = useStore();
  const { showToast } = useToast();

  const [formData, setFormData] = useState(settings);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setFormData(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateStoreSettings(formData);
      showToast('Configurações Salvas!', 'As alterações já estão ativas no site.', 'success');
    } catch (err: any) {
      showToast('Erro ao salvar', err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h2 className="text-xl font-black uppercase text-white tracking-wider flex items-center gap-2">
          <Share2 className="w-5 h-5 text-[#D4AF37]" />
          Redes Sociais, WhatsApp & Informações de Contato
        </h2>
        <p className="text-xs text-[#A3A3A3]">
          Os dados editados aqui são sincronizados instantaneamente no cabeçalho, rodapé e checkout.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Contact Numbers & Channels */}
        <div className="p-6 rounded-2xl bg-[#141414] border border-[#262626] space-y-4">
          <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2 border-b border-[#262626] pb-3">
            <Phone className="w-4 h-4 text-[#D4AF37]" />
            Canais de Atendimento e Pedidos
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                WhatsApp Oficial da Loja (Recebimento de Pedidos) *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={formData.whatsapp || ''}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  placeholder="Ex: 48998329528"
                  className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <span className="text-[10px] text-[#737373] mt-1 block">
                Formato com DDD sem traços (ex: 48998329528)
              </span>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                Telefone de Exibição / Formatado
              </label>
              <input
                type="text"
                value={formData.phone || ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="Ex: (48) 99832-9528"
                className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                E-mail de Contato Principal *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={formData.email || ''}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Ex: contato@rafadrops.com"
                  className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                Endereço / Localização
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={formData.address || ''}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Ex: Florianópolis, SC - Brasil"
                  className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

          </div>
        </div>

        {/* Social Media Networks */}
        <div className="p-6 rounded-2xl bg-[#141414] border border-[#262626] space-y-4">
          <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2 border-b border-[#262626] pb-3">
            <Share2 className="w-4 h-4 text-[#D4AF37]" />
            Redes Sociais da Marca
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                Instagram (@usuário)
              </label>
              <div className="relative">
                <Instagram className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={formData.instagram || ''}
                  onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                  placeholder="rafadrops_oficial"
                  className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                TikTok (@usuário)
              </label>
              <input
                type="text"
                value={formData.tiktok || ''}
                onChange={(e) => setFormData({ ...formData, tiktok: e.target.value })}
                placeholder="rafadrops"
                className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                Facebook (página/usuário)
              </label>
              <div className="relative">
                <Facebook className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={formData.facebook || ''}
                  onChange={(e) => setFormData({ ...formData, facebook: e.target.value })}
                  placeholder="rafadropsoficial"
                  className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                YouTube (@canal)
              </label>
              <div className="relative">
                <Youtube className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={formData.youtube || ''}
                  onChange={(e) => setFormData({ ...formData, youtube: e.target.value })}
                  placeholder="rafadrops"
                  className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

          </div>
        </div>

        {/* Store Banners & Announcements */}
        <div className="p-6 rounded-2xl bg-[#141414] border border-[#262626] space-y-4">
          <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2 border-b border-[#262626] pb-3">
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
            Faixa de Anúncio Superior (Topbar)
          </h3>

          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
              Mensagem de Destaque no Topo da Loja
            </label>
            <input
              type="text"
              value={formData.bannerAnnouncement || ''}
              onChange={(e) => setFormData({ ...formData, bannerAnnouncement: e.target.value })}
              placeholder="🔥 NOVO DROP EXCLUSIVO LIBERADO | DROPPING QUALITY — STREETWEAR AUTÊNTICO"
              className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
            />
            <span className="text-[10px] text-[#737373] mt-1 block">
              Esta mensagem aparece com destaque dourado na barra superior do site para todos os visitantes.
            </span>
          </div>
        </div>

        {/* Section: Showcase */}
        <div className="p-6 rounded-2xl bg-[#141414] border border-[#262626] space-y-4">
          <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2 border-b border-[#262626] pb-3">
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
            Sessão da Vitrine (Showcase)
          </h3>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">Título</label>
              <input type="text" value={formData.showcaseTitle || ''} onChange={(e) => setFormData({ ...formData, showcaseTitle: e.target.value })} className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-2.5 text-xs text-white" />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">Subtítulo</label>
              <input type="text" value={formData.showcaseSubtitle || ''} onChange={(e) => setFormData({ ...formData, showcaseSubtitle: e.target.value })} className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-2.5 text-xs text-white" />
            </div>
          </div>
        </div>

        {/* Section: Sobre Nós (Manifesto) */}
        <div className="p-6 rounded-2xl bg-[#141414] border border-[#262626] space-y-4">
          <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2 border-b border-[#262626] pb-3">
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
            Sessão Sobre Nós (Manifesto)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">Título Principal</label>
              <input type="text" value={formData.aboutTitle || ''} onChange={(e) => setFormData({ ...formData, aboutTitle: e.target.value })} className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-2.5 text-xs text-white" />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">Subtítulo Destacado</label>
              <input type="text" value={formData.aboutSubtitle || ''} onChange={(e) => setFormData({ ...formData, aboutSubtitle: e.target.value })} className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-2.5 text-xs text-white" />
            </div>
            <div className="md:col-span-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">Texto da História</label>
              <textarea value={formData.aboutStory || ''} onChange={(e) => setFormData({ ...formData, aboutStory: e.target.value })} className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-2.5 text-xs text-white min-h-[100px]" />
            </div>
            <div className="md:col-span-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">Imagem da Sessão (URL)</label>
              <input type="text" value={formData.aboutImageUrl || ''} onChange={(e) => setFormData({ ...formData, aboutImageUrl: e.target.value })} className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-2.5 text-xs text-white" />
            </div>
          </div>
        </div>

        {/* Section: Rodapé & Benefícios */}
        <div className="p-6 rounded-2xl bg-[#141414] border border-[#262626] space-y-4">
          <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2 border-b border-[#262626] pb-3">
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
            Rodapé e Benefícios
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">Slogan do Rodapé</label>
              <input type="text" value={formData.slogan || ''} onChange={(e) => setFormData({ ...formData, slogan: e.target.value })} className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-2.5 text-xs text-white" />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">Copyright (Texto final)</label>
              <input type="text" value={formData.footerCopyright || ''} onChange={(e) => setFormData({ ...formData, footerCopyright: e.target.value })} className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-2.5 text-xs text-white" />
            </div>
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F0D77B] to-[#C9A227] text-black font-black text-xs uppercase tracking-widest gold-glow-button flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4 text-black" />
            <span>{isSaving ? 'SALVANDO DADOS...' : 'SALVAR CONFIGURAÇÕES'}</span>
          </button>
        </div>

      </form>

    </div>
  );
};
