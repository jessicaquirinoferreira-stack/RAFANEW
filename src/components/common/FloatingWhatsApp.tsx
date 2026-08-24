import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { MessageCircle, Sparkles, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const FloatingWhatsApp: React.FC = () => {
  const { settings } = useStore();
  const [showTooltip, setShowTooltip] = useState(true);

  const cleanWhatsapp = (settings.whatsapp || '48998329528').replace(/\D/g, '');
  const internationalNumber = cleanWhatsapp.startsWith('55') ? cleanWhatsapp : `55${cleanWhatsapp}`;
  const whatsappUrl = `https://wa.me/${internationalNumber}?text=${encodeURIComponent(
    'Olá Rafa Drops! Gostaria de tirar uma dúvida sobre os lançamentos.'
  )}`;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-auto">
      {/* Interactive Tooltip Card */}
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="mb-3 max-w-[240px] bg-[#141414]/95 border border-[#D4AF37]/40 p-3 rounded-2xl shadow-2xl backdrop-blur-xl relative"
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowTooltip(false);
              }}
              className="absolute -top-1.5 -left-1.5 bg-[#1F1F1F] text-[#A3A3A3] hover:text-[#E5E5E5] w-5 h-5 rounded-full flex items-center justify-center text-xs border border-[#D4AF37]/30"
              title="Fechar dica"
            >
              <X className="w-3 h-3" />
            </button>
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#F0D77B] uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              Atendimento VIP
            </div>
            <p className="text-xs text-[#E5E5E5] mt-1 font-medium leading-snug">
              Dúvidas ou quer um atendimento personalizado? Fale conosco no WhatsApp!
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Main Button */}
      <motion.a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        className="relative group p-4 rounded-full bg-gradient-to-tr from-[#1E7E34] to-[#25D366] text-white shadow-[0_4px_25px_rgba(37,211,102,0.4)] border-2 border-[#D4AF37] flex items-center justify-center transition-all duration-300"
        id="btn-floating-whatsapp"
        title="Falar no WhatsApp Rafa Drops"
      >
        {/* Pulsing ring */}
        <span className="absolute -inset-1 rounded-full bg-[#D4AF37]/30 animate-ping pointer-events-none opacity-75" />
        
        {/* Icon */}
        <MessageCircle className="w-7 h-7 fill-white text-white drop-shadow-md" />

        {/* Online Indicator */}
        <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-[#F0D77B] rounded-full border-2 border-black" />
      </motion.a>
    </div>
  );
};
