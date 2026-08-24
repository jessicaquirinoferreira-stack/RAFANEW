import React, { useState, useEffect } from 'react';
import { useStore } from '../../context/StoreContext';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight } from 'lucide-react';

interface HeroBannerProps {
  onCtaClick: (link: string) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ onCtaClick }) => {
  const { banners, settings } = useStore();
  const activeBanners = banners.filter((b) => b.active);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto slide
  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeBanners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [activeBanners.length]);

  if (activeBanners.length === 0) return null;

  const currentBanner = activeBanners[currentIndex] || activeBanners[0];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? activeBanners.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % activeBanners.length);
  };

  return (
    <section id="inicio" className="relative w-full overflow-hidden bg-[#0B0B0B]">
      <div className="relative w-full h-[520px] sm:h-[620px] lg:h-[720px] flex items-center">
        
        {/* Banner Images Carousel with Crossfade */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentBanner.id || currentIndex}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 w-full h-full"
          >
            {/* Background Image with High Quality & Dark Gradients */}
            <img
              src={currentBanner.imageUrl}
              alt={currentBanner.title}
              className="w-full h-full object-cover object-center"
              loading="eager"
            />

            {/* Cinematic Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B] via-[#0B0B0B]/60 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0B] via-[#0B0B0B]/70 to-transparent" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(11,11,11,0.6)_100%)]" />
          </motion.div>
        </AnimatePresence>

        {/* Content Container */}
        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 w-full">
          <div className="max-w-2xl space-y-6">
            
            {/* Exclusive Badge */}
            <motion.div
              key={`badge-${currentIndex}`}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="inline-block px-3.5 py-1.5 border border-[#D4AF37]/40 rounded-full w-max bg-[#D4AF37]/5"
            >
              <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[#F0D77B] font-bold flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                {settings.heroBadgeText || 'NOVA COLEÇÃO • STREETWEAR EXCLUSIVO'}
              </span>
            </motion.div>

            {/* Banner Title */}
            <motion.h1
              key={`title-${currentIndex}`}
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.7 }}
              className="text-4xl sm:text-6xl lg:text-7xl font-black italic tracking-tighter leading-[0.92] text-white uppercase"
            >
              {currentBanner.title}
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              key={`sub-${currentIndex}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.7 }}
              className="text-sm sm:text-base text-gray-400 max-w-lg leading-relaxed font-normal"
            >
              {currentBanner.subtitle || settings.heroDefaultSubtitle || 'Vista a exclusividade. Peças limitadas com acabamento premium e design inovador para quem não aceita o comum.'}
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              key={`cta-${currentIndex}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="flex flex-wrap items-center gap-4 pt-4"
            >
              <button
                onClick={() => onCtaClick(currentBanner.ctaLink || '#vitrine')}
                className="bg-[#D4AF37] hover:bg-[#C9A227] text-[#0B0B0B] px-8 sm:px-10 py-4 font-black uppercase tracking-widest text-xs sm:text-sm rounded-sm transition-all shadow-[0_0_20px_rgba(212,175,55,0.4)] flex items-center gap-2.5 group cursor-pointer"
                id="btn-hero-cta"
              >
                <span>{currentBanner.ctaText || settings.heroCtaText || 'EXPLORAR VITRINE'}</span>
                <ArrowRight className="w-4 h-4 text-black group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => onCtaClick('#vitrine')}
                className="border border-[#E5E5E5]/20 hover:border-[#D4AF37] text-white px-6 sm:px-8 py-4 font-black uppercase tracking-widest text-xs sm:text-sm rounded-sm transition-all cursor-pointer bg-black/40 backdrop-blur-sm"
              >
                VER MAIS
              </button>
            </motion.div>

          </div>
        </div>

        {/* Navigation Arrows */}
        {activeBanners.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-[#141414]/80 hover:bg-[#D4AF37] text-[#E5E5E5] hover:text-black border border-[#D4AF37]/30 hover:border-[#D4AF37] transition-all backdrop-blur-md shadow-xl"
              title="Banner Anterior"
              id="btn-hero-prev"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-[#141414]/80 hover:bg-[#D4AF37] text-[#E5E5E5] hover:text-black border border-[#D4AF37]/30 hover:border-[#D4AF37] transition-all backdrop-blur-md shadow-xl"
              title="Próximo Banner"
              id="btn-hero-next"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Carousel Indicators / Dots */}
        {activeBanners.length > 1 && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5">
            {activeBanners.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  currentIndex === idx
                    ? 'w-8 bg-gradient-to-r from-[#D4AF37] to-[#F0D77B] shadow-[0_0_10px_rgba(212,175,55,0.7)]'
                    : 'w-2 bg-[#E5E5E5]/30 hover:bg-[#E5E5E5]/60'
                }`}
                title={`Ir para banner ${idx + 1}`}
              />
            ))}
          </div>
        )}

      </div>
    </section>
  );
};
