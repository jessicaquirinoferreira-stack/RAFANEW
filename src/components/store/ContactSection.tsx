import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  MessageSquare,
  Sparkles,
  CheckCircle2
} from 'lucide-react';

export const ContactSection: React.FC = () => {
  const { settings } = useStore();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      showToast('Campos obrigatórios', 'Por favor, preencha todos os campos.', 'error');
      return;
    }

    setIsSending(true);

    // Format for direct WhatsApp or email
    const cleanWhatsapp = (settings.whatsapp || '48998329528').replace(/\D/g, '');
    const intlNumber = cleanWhatsapp.startsWith('55') ? cleanWhatsapp : `55${cleanWhatsapp}`;
    const text = `*🦅 MENSAGEM VIA SITE RAFA DROPS*\n\n• *Nome:* ${name}\n• *Email:* ${email}\n• *Assunto:* ${subject || 'Dúvida Geral'}\n• *Mensagem:* ${message}`;
    const waUrl = `https://wa.me/${intlNumber}?text=${encodeURIComponent(text)}`;

    setTimeout(() => {
      window.open(waUrl, '_blank');
      showToast('Mensagem enviada!', 'Abrindo atendimento no WhatsApp...', 'success');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setIsSending(false);
    }, 600);
  };

  return (
    <section id="contato" className="py-24 bg-[#0B0B0B] text-[#E5E5E5] relative border-t border-[#1F1F1F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <div className="inline-block px-3 py-1 border border-[#D4AF37]/40 rounded-full w-max bg-[#D4AF37]/5">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#F0D77B] font-bold flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-[#D4AF37]" />
              {settings.contactBadge || 'CANAL DIRETO'}
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black italic text-white uppercase tracking-tight leading-none">
            {settings.contactTitle ? (
              <>
                {settings.contactTitle.split(' ')[0]} <span className="text-[#D4AF37]">{settings.contactTitle.split(' ').slice(1).join(' ')}</span>
              </>
            ) : (
              <>
                Fale com a <span className="text-[#D4AF37]">Rafa Drops</span>
              </>
            )}
          </h2>
          <p className="text-xs sm:text-sm text-gray-400">
            {settings.contactSubtitle || 'Tire dúvidas sobre tamanhos, lançamentos, pedidos especiais ou parcerias.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Contact Cards Info */}
          <div className="space-y-4">
            
            {/* WhatsApp Card */}
            <div className="p-6 rounded-2xl bg-[#141414] border border-[#262626] hover:border-[#D4AF37]/40 transition-colors">
              <div className="flex items-center gap-3.5">
                <div className="p-3 rounded-xl bg-[#1F1F1F] text-[#D4AF37] border border-[#D4AF37]/20">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white">WhatsApp Oficial</h4>
                  <a
                    href={`https://wa.me/55${(settings.whatsapp || '48998329528').replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-bold text-[#F0D77B] hover:underline mt-0.5 block"
                  >
                    {settings.phone || '(48) 99832-9528'}
                  </a>
                </div>
              </div>
              <p className="text-xs text-[#737373] mt-3">
                {settings.contactWorkingHours || 'Atendimento rápido de segunda a sábado das 09h às 20h.'}
              </p>
            </div>

            {/* Email Card */}
            <div className="p-6 rounded-2xl bg-[#141414] border border-[#262626] hover:border-[#D4AF37]/40 transition-colors">
              <div className="flex items-center gap-3.5">
                <div className="p-3 rounded-xl bg-[#1F1F1F] text-[#D4AF37] border border-[#D4AF37]/20">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white">E-mail de Suporte</h4>
                  <a
                    href={`mailto:${settings.email || 'contato@rafadrops.com'}`}
                    className="text-sm font-bold text-[#F0D77B] hover:underline mt-0.5 block break-all"
                  >
                    {settings.email || 'contato@rafadrops.com'}
                  </a>
                </div>
              </div>
              <p className="text-xs text-[#737373] mt-3">
                Para parcerias corporativas e notas fiscais.
              </p>
            </div>

            {/* Location Card */}
            <div className="p-6 rounded-2xl bg-[#141414] border border-[#262626] hover:border-[#D4AF37]/40 transition-colors">
              <div className="flex items-center gap-3.5">
                <div className="p-3 rounded-xl bg-[#1F1F1F] text-[#D4AF37] border border-[#D4AF37]/20">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white">Origem & Envio</h4>
                  <p className="text-sm font-bold text-[#E5E5E5] mt-0.5">
                    {settings.address || 'Florianópolis, SC - Brasil'}
                  </p>
                </div>
              </div>
              <p className="text-xs text-[#737373] mt-3">
                Entregas rápidas via Sedex e Transportadoras Expressas.
              </p>
            </div>

          </div>

          {/* Direct Interactive Form */}
          <div className="lg:col-span-2 p-8 rounded-3xl bg-[#141414] border border-[#D4AF37]/30 shadow-2xl relative">
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1.5">
                    Seu Nome *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Como podemos te chamar?"
                    className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1.5">
                    Seu E-mail *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1.5">
                  Assunto
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Ex: Dúvida sobre modelagem de camiseta, pedido..."
                  className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1.5">
                  Sua Mensagem *
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Escreva sua dúvida ou mensagem detalhada..."
                  className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <button
                type="submit"
                disabled={isSending}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F0D77B] to-[#C9A227] text-black font-black text-xs sm:text-sm tracking-[0.2em] uppercase gold-glow-button flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4 text-black" />
                <span>{isSending ? 'ENVIANDO...' : 'ENVIAR MENSAGEM VIA WHATSAPP'}</span>
              </button>
            </form>

          </div>

        </div>

      </div>
    </section>
  );
};
