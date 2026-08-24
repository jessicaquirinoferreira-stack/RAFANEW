import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RafaLogo, RAFA_LOGO_IMAGE_URL } from './RafaLogo';
import { Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
  durationInSeconds?: number;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onComplete,
  durationInSeconds = 3.5
}) => {
  const [progress, setProgress] = useState(0);
  const [isFadingOut, setIsFadingOut] = useState(false);

  // Preload crucial branding and showcase images immediately during splash
  useEffect(() => {
    const keyImages = [
      RAFA_LOGO_IMAGE_URL,
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1800&q=80',
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80'
    ];
    keyImages.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  useEffect(() => {
    const totalMs = durationInSeconds * 1000;
    const intervalMs = 40;
    const step = (intervalMs / totalMs) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + step;
        if (next >= 100) {
          clearInterval(timer);
          setIsFadingOut(true);
          setTimeout(() => {
            onComplete();
          }, 600);
          return 100;
        }
        return next;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [durationInSeconds, onComplete]);

  const handleSkip = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      onComplete();
    }, 250);
  };

  return (
    <AnimatePresence>
      {!isFadingOut ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#070707] overflow-hidden select-none px-4"
        >
          {/* Deep Cinematic Atmosphere Glow */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.22)_0%,rgba(7,7,7,0.95)_65%)] pointer-events-none" />
          
          {/* Dynamic Light Beams & Grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

          {/* Central Prominent Logo with Golden Aura Effects */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-center text-center max-w-xl w-full"
          >
            {/* Multiple Pulsing Glow Rings behind Logo */}
            <div className="absolute -inset-20 bg-[radial-gradient(circle,rgba(212,175,55,0.35)_0%,transparent_70%)] blur-3xl animate-pulse pointer-events-none" />
            
            {/* Rotating Decorative Concentric Gold Dashed Border */}
            <div className="absolute w-72 h-72 sm:w-96 sm:h-96 md:w-[420px] md:h-[420px] rounded-full border border-[#D4AF37]/20 border-dashed animate-[spin_25s_linear_infinite] pointer-events-none" />
            <div className="absolute w-60 h-60 sm:w-80 sm:h-80 md:w-[360px] md:h-[360px] rounded-full border border-[#F0D77B]/15 animate-[spin_18s_linear_infinite_reverse] pointer-events-none" />

            {/* Official Logo (Super Large & Ultra Crisp) */}
            <div className="relative mb-6 flex items-center justify-center">
              <motion.div
                animate={{
                  y: [0, -6, 0],
                  filter: [
                    'drop-shadow(0 0 25px rgba(212,175,55,0.45))',
                    'drop-shadow(0 0 45px rgba(212,175,55,0.75))',
                    'drop-shadow(0 0 25px rgba(212,175,55,0.45))'
                  ]
                }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <img
                  src={RAFA_LOGO_IMAGE_URL}
                  alt="Rafa Drops — Dropping Quality Official"
                  referrerPolicy="no-referrer"
                  loading="eager"
                  className="w-72 sm:w-96 md:w-[440px] max-h-[380px] h-auto object-contain transition-all"
                />
              </motion.div>
            </div>

            {/* Brand Manifesto & Quality Slogan */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.7 }}
              className="space-y-2"
            >
              <div className="flex items-center justify-center gap-3">
                <div className="h-[1px] w-12 sm:w-16 bg-gradient-to-r from-transparent to-[#D4AF37]" />
                <p className="text-xs sm:text-sm md:text-base font-black tracking-[0.45em] text-[#F0D77B] uppercase flex items-center gap-2 drop-shadow-[0_0_12px_rgba(212,175,55,0.6)]">
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] animate-spin" style={{ animationDuration: '5s' }} />
                  DROPPING QUALITY
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] animate-spin" style={{ animationDuration: '5s' }} />
                </p>
                <div className="h-[1px] w-12 sm:w-16 bg-gradient-to-l from-transparent to-[#D4AF37]" />
              </div>
              <p className="text-[11px] sm:text-xs tracking-[0.25em] text-gray-400 font-semibold uppercase">
                ORIGINAL STREETWEAR • DROP EXCLUSIVO
              </p>
            </motion.div>

            {/* Loading Progress Bar */}
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: '100%' }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="w-64 sm:w-80 mt-8"
            >
              <div className="h-2 w-full bg-[#141414] rounded-full overflow-hidden p-[1px] border border-[#D4AF37]/35 shadow-[inset_0_1px_3px_rgba(0,0,0,0.8)]">
                <motion.div
                  className="h-full bg-gradient-to-r from-[#D4AF37] via-[#FFF0A0] to-[#C9A227] rounded-full shadow-[0_0_15px_#D4AF37]"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[11px] text-[#A3A3A3] mt-2.5 font-mono tracking-wider">
                <span className="text-[#D4AF37] font-extrabold uppercase flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] animate-ping" />
                  Sincronizando Vitrine
                </span>
                <span className="font-black text-[#F0D77B]">{Math.round(progress)}%</span>
              </div>
            </motion.div>

            {/* Direct Skip / Enter Button */}
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSkip}
              className="mt-6 text-xs text-white hover:text-black flex items-center gap-2.5 transition-all duration-300 py-2.5 px-6 rounded-full border border-[#D4AF37]/50 hover:border-[#D4AF37] bg-[#141414]/90 hover:bg-[#D4AF37] backdrop-blur-md shadow-2xl font-bold uppercase tracking-widest cursor-pointer"
            >
              <span>Entrar no Drop</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </motion.button>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
};

