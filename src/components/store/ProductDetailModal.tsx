import React, { useState } from 'react';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import {
  X,
  ShoppingBag,
  Truck,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Check,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose }) => {
  const { addToCart, setIsCartOpen, freeShippingThreshold } = useCart();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [cepInput, setCepInput] = useState('');
  const [cepResult, setCepResult] = useState<{ city: string; state: string; days: number; fee: number } | null>(null);
  const [isSearchingCep, setIsSearchingCep] = useState(false);

  // Initialize selected size
  React.useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'Único');
      setSelectedImageIndex(0);
      setQuantity(1);
      setCepResult(null);
    }
  }, [product]);

  if (!product) return null;

  const images = product.images && product.images.length > 0
    ? product.images
    : ['https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=85'];

  const finalPrice = product.promoPrice ?? product.price;
  const hasDiscount = product.promoPrice && product.promoPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.promoPrice!) / product.price) * 100)
    : 0;

  const isOutOfStock = product.stock <= 0;

  const handlePrevImg = () => {
    setSelectedImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImg = () => {
    setSelectedImageIndex((prev) => (prev + 1) % images.length);
  };

  const handleCalculateShipping = async () => {
    const cleanCep = cepInput.replace(/\D/g, '');
    if (cleanCep.length !== 8) return;

    setIsSearchingCep(true);
    try {
      const res = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const data = await res.json();
      if (!data.erro) {
        setCepResult({
          city: data.localidade,
          state: data.uf,
          days: 3,
          fee: 25.00
        });
      }
    } catch {
      // fallback
    } finally {
      setIsSearchingCep(false);
    }
  };

  const handleAddToCart = (directToCheckout = false) => {
    if (isOutOfStock) return;
    addToCart(product, selectedSize, quantity);
    onClose();
    if (directToCheckout) {
      setIsCartOpen(true);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/85 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-4xl bg-[#141414] border border-[#D4AF37]/30 rounded-3xl overflow-hidden shadow-2xl my-auto text-[#E5E5E5]"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-30 p-2.5 rounded-full bg-[#0B0B0B]/80 hover:bg-[#D4AF37] text-[#E5E5E5] hover:text-black transition-all border border-[#D4AF37]/30 backdrop-blur-md"
            title="Fechar"
            id="btn-close-product-modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2">
            
            {/* Gallery Column */}
            <div className="p-6 sm:p-8 bg-[#0B0B0B] flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#1F1F1F]">
              
              {/* Main Active Image with Slide Controls */}
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#141414] border border-[#262626]">
                <img
                  src={images[selectedImageIndex]}
                  alt={product.name}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />

                {images.length > 1 && (
                  <>
                    <button
                      onClick={handlePrevImg}
                      className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/70 hover:bg-[#D4AF37] text-white hover:text-black transition-colors"
                      title="Foto anterior"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleNextImg}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/70 hover:bg-[#D4AF37] text-white hover:text-black transition-colors"
                      title="Próxima foto"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}

                {/* Badge Overlay */}
                {product.badge && (
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-md bg-[#D4AF37] text-black text-xs font-black uppercase tracking-wider shadow-lg">
                    {product.badge}
                  </span>
                )}
              </div>

              {/* Thumbnails Strip */}
              {images.length > 1 && (
                <div className="flex items-center gap-2.5 mt-4 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`relative w-16 h-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                        selectedImageIndex === idx
                          ? 'border-[#D4AF37] scale-105 shadow-md shadow-[#D4AF37]/30'
                          : 'border-[#262626] opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="Miniatura" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details & Purchase Controls */}
            <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6 max-h-[85vh] overflow-y-auto">
              
              <div>
                {/* Category & Dropping Quality Brand */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black uppercase tracking-[0.25em] text-[#D4AF37]">
                    {product.category}
                  </span>
                  <span className="text-[10px] text-[#A3A3A3] font-mono tracking-widest uppercase">
                    SKU: RD-{product.id?.substring(0, 5) || '100'}
                  </span>
                </div>

                {/* Title */}
                <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight mt-1 leading-snug">
                  {product.name}
                </h2>

                {/* Price Display */}
                <div className="mt-4 p-4 rounded-2xl bg-[#0B0B0B] border border-[#262626] flex items-center justify-between">
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-2xl sm:text-3xl font-black text-[#D4AF37] font-['Outfit',sans-serif]">
                        R$ {finalPrice.toFixed(2).replace('.', ',')}
                      </span>
                      {hasDiscount && (
                        <span className="text-sm text-[#737373] line-through">
                          R$ {product.price.toFixed(2).replace('.', ',')}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#A3A3A3] mt-0.5">
                      Em até <strong className="text-white">12x de R$ {(finalPrice / 12).toFixed(2).replace('.', ',')}</strong> sem juros
                    </p>
                  </div>

                  {hasDiscount && (
                    <span className="px-3 py-1.5 rounded-lg bg-red-600/20 text-red-400 border border-red-500/30 text-xs font-black uppercase">
                      {discountPercent}% DE DESCONTO
                    </span>
                  )}
                </div>

                {/* Description */}
                <div className="mt-5 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-[#E5E5E5]">
                    Detalhes do Drop:
                  </h4>
                  <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
                    {product.description}
                  </p>
                </div>

                {/* Size Selector */}
                {product.sizes && product.sizes.length > 0 && (() => {
                  const isFootwear =
                    product.category.toLowerCase().includes('sneaker') ||
                    product.category.toLowerCase().includes('tênis') ||
                    product.category.toLowerCase().includes('tenis') ||
                    product.category.toLowerCase().includes('calçado') ||
                    product.category.toLowerCase().includes('calcado') ||
                    product.category.toLowerCase().includes('slide') ||
                    product.sizes.some((s) => ['32', '33', '34', '35', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45'].includes(s));

                  return (
                    <div className="mt-6 space-y-2.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                          {isFootwear ? (
                            <>
                              <span>👟</span>
                              <span>Numeração do Calçado (BR):</span>
                            </>
                          ) : (
                            <>
                              <span>👕</span>
                              <span>Selecione o Tamanho:</span>
                            </>
                          )}
                        </span>
                        <span className="text-[#D4AF37] font-bold font-mono">
                          {isFootwear ? `Nº ${selectedSize}` : selectedSize}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {product.sizes.map((size) => {
                          const isNumeric = !isNaN(Number(size));
                          return (
                            <button
                              key={size}
                              onClick={() => setSelectedSize(size)}
                              className={`px-3.5 py-2 rounded-xl text-xs font-black tracking-wider transition-all cursor-pointer ${
                                isNumeric ? 'font-mono min-w-[42px] text-center' : ''
                              } ${
                                selectedSize === size
                                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#F0D77B] text-black shadow-lg shadow-[#D4AF37]/30 scale-105'
                                  : 'bg-[#0B0B0B] text-[#A3A3A3] border border-[#262626] hover:border-[#D4AF37]/50 hover:text-white'
                              }`}
                            >
                              {size}
                            </button>
                          );
                        })}
                      </div>

                      {isFootwear && (
                        <p className="text-[11px] text-gray-500 italic">
                          * Forma padrão brasileira (32 ao 45). Recomendamos escolher sua numeração habitual.
                        </p>
                      )}
                    </div>
                  );
                })()}

                {/* Quantity & Stock Status */}
                <div className="mt-6 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#A3A3A3]">
                      Qtd:
                    </span>
                    <div className="flex items-center bg-[#0B0B0B] border border-[#262626] rounded-xl overflow-hidden">
                      <button
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        disabled={quantity <= 1 || isOutOfStock}
                        className="px-3 py-1.5 text-[#E5E5E5] hover:bg-[#1F1F1F] disabled:opacity-40"
                      >
                        -
                      </button>
                      <span className="px-3 py-1.5 text-xs font-bold text-white min-w-[28px] text-center">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                        disabled={quantity >= product.stock || isOutOfStock}
                        className="px-3 py-1.5 text-[#E5E5E5] hover:bg-[#1F1F1F] disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    {isOutOfStock ? (
                      <span className="text-xs font-extrabold text-red-400 uppercase tracking-wider">
                        Esgotado no momento
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-[#F0D77B] flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 text-[#D4AF37]" />
                        {product.stock} unidades em estoque
                      </span>
                    )}
                  </div>
                </div>

                {/* Shipping Estimator */}
                <div className="mt-6 p-4 rounded-2xl bg-[#0B0B0B]/70 border border-[#262626] space-y-2.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#E5E5E5] flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#D4AF37]" />
                    Calcular Frete & Prazo (ViaCEP)
                  </span>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={cepInput}
                      onChange={(e) => setCepInput(e.target.value)}
                      placeholder="00000-000"
                      maxLength={9}
                      className="flex-1 bg-[#141414] border border-[#262626] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                    <button
                      onClick={handleCalculateShipping}
                      disabled={isSearchingCep}
                      className="px-4 py-2 rounded-xl bg-[#1F1F1F] hover:bg-[#D4AF37] hover:text-black text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50"
                    >
                      {isSearchingCep ? 'Calculando...' : 'Calcular'}
                    </button>
                  </div>

                  {cepResult && (
                    <div className="text-xs text-[#A3A3A3] pt-1">
                      Envio para <strong className="text-white">{cepResult.city}/{cepResult.state}</strong>:{' '}
                      <span className="text-[#D4AF37] font-bold">
                        R$ {cepResult.fee.toFixed(2).replace('.', ',')}
                      </span>{' '}
                      (~{cepResult.days} dias úteis)
                    </div>
                  )}
                </div>

              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-4 border-t border-[#1F1F1F]">
                <button
                  onClick={() => handleAddToCart(true)}
                  disabled={isOutOfStock}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F0D77B] to-[#C9A227] text-black font-black text-sm tracking-[0.2em] uppercase gold-glow-button flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  id="btn-buy-now"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{isOutOfStock ? 'PRODUTO ESGOTADO' : 'FINALIZAR NO WHATSAPP'}</span>
                </button>

                <button
                  onClick={() => handleAddToCart(false)}
                  disabled={isOutOfStock}
                  className="w-full py-3 rounded-xl bg-[#0B0B0B] hover:bg-[#1F1F1F] text-[#E5E5E5] hover:text-[#D4AF37] border border-[#D4AF37]/30 text-xs font-extrabold uppercase tracking-widest transition-all disabled:opacity-40 cursor-pointer"
                >
                  ADICIONAR À SACOLA
                </button>
              </div>

            </div>

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
