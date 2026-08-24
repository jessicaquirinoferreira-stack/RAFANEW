import React from 'react';
import { Sparkles, Shield, Award, Feather, Flame } from 'lucide-react';
import { RafaLogo } from '../common/RafaLogo';
import { useStore } from '../../context/StoreContext';

export const AboutSection: React.FC = () => {
  const { settings } = useStore();

  return (
    <section id="sobre" className="py-24 bg-[#0E0E0E] text-[#E5E5E5] relative overflow-hidden border-t border-[#1F1F1F]">
      {/* Decorative ambient lights */}
      <div className="absolute top-1/2 left-0 w-72 h-72 bg-[#D4AF37]/5 blur-3xl rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#D4AF37]/5 blur-3xl rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          
          {/* Visual Side with Seal & High End Imagery */}
          <div className="relative">
            <div className="relative aspect-square sm:aspect-[4/3] rounded-3xl overflow-hidden bg-[#141414] border border-[#D4AF37]/30 shadow-2xl flex items-center justify-center p-8 sm:p-12">
              {/* Central Background Ambient Glow */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.18)_0%,transparent_70%)] pointer-events-none" />
              
              <img
                src={settings.aboutImageUrl || "https://i.postimg.cc/QdKNw0wR/Chat-GPT-Image-24-08-2026-14-33-12.png"}
                alt="Rafa Drops Dropping Quality Logo"
                referrerPolicy="no-referrer"
                className="w-full h-full max-h-[380px] object-contain drop-shadow-[0_0_35px_rgba(212,175,55,0.5)] transition-transform duration-500 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/70 via-transparent to-transparent pointer-events-none" />

              {/* Floating Badge in Corner */}
              <div className="absolute bottom-6 left-6 p-3.5 sm:p-4 rounded-2xl bg-[#0B0B0B]/90 border border-[#D4AF37]/40 backdrop-blur-md flex items-center gap-3 shadow-2xl">
                <RafaLogo size="xs" showText={false} />
                <div>
                  <h4 className="text-xs font-black uppercase tracking-wider text-white">
                    Dropping Quality
                  </h4>
                  <p className="text-[10px] text-[#D4AF37] font-semibold">
                    {settings.aboutBadgeTag || 'Original Streetwear Culture'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Text & Values Side */}
          <div className="space-y-6">
            <div className="inline-block px-3 py-1 border border-[#D4AF37]/40 rounded-full w-max bg-[#D4AF37]/5">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#F0D77B] font-bold flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                {settings.aboutBadge || 'MANIFESTO DA MARCA'}
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black italic text-white uppercase tracking-tight leading-[1.1]">
              {settings.aboutTitle || 'Qualidade que não se discute.'} <br />
              <span className="text-transparent" style={{ WebkitTextStroke: '1px #D4AF37' }}>
                {settings.aboutSubtitle || 'Se veste.'}
              </span>
            </h2>

            <p className="text-sm sm:text-base text-gray-400 leading-relaxed font-normal">
              {settings.aboutStory || (
                <>
                  A <strong className="text-[#E5E5E5]">Rafa Drops</strong> nasceu da busca incessante pela perfeição estética e estrutural no streetwear autêntico. Confeccionamos peças pesadas com acabamento primoroso, unindo cortes boxy modernos a matérias-primas e aviamentos de alta durabilidade.
                </>
              )}
            </p>

            {/* Core Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              
              <div className="p-4 rounded-xl bg-[#141414] border border-[#1F1F1F] hover:border-[#D4AF37]/40 transition-colors space-y-1.5">
                <div className="flex items-center gap-2 text-[#D4AF37]">
                  <Feather className="w-4 h-4" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                    {settings.aboutPillar1Title || 'Heavyweight Cotton'}
                  </h4>
                </div>
                <p className="text-xs text-gray-500">
                  {settings.aboutPillar1Desc || 'Gramaturas exclusivas de 260g a 450g felpado para caimento boxy impecável.'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#141414] border border-[#1F1F1F] hover:border-[#D4AF37]/40 transition-colors space-y-1.5">
                <div className="flex items-center gap-2 text-[#D4AF37]">
                  <Award className="w-4 h-4" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                    {settings.aboutPillar2Title || 'Aviamentos Resistentes'}
                  </h4>
                </div>
                <p className="text-xs text-gray-500">
                  {settings.aboutPillar2Desc || 'Costuras duplas reforçadas, zíperes YKK e detalhes metálicos resistentes a lavagens.'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#141414] border border-[#1F1F1F] hover:border-[#D4AF37]/40 transition-colors space-y-1.5">
                <div className="flex items-center gap-2 text-[#D4AF37]">
                  <Flame className="w-4 h-4" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                    {settings.aboutPillar3Title || 'Drops Limitados'}
                  </h4>
                </div>
                <p className="text-xs text-gray-500">
                  {settings.aboutPillar3Desc || 'Tiragens numeradas sem reposições em massa para manter a sua exclusividade.'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#141414] border border-[#1F1F1F] hover:border-[#D4AF37]/40 transition-colors space-y-1.5">
                <div className="flex items-center gap-2 text-[#D4AF37]">
                  <Shield className="w-4 h-4" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                    {settings.aboutPillar4Title || 'Envio Seguro'}
                  </h4>
                </div>
                <p className="text-xs text-gray-500">
                  {settings.aboutPillar4Desc || 'Embalagens personalizadas com selo de autenticidade inviolável.'}
                </p>
              </div>

            </div>

          </div>

        </div>
      </div>
    </section>
  );
};
