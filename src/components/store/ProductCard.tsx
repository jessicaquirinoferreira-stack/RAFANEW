import React, { useState } from 'react';
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { ShoppingBag, Eye, Sparkles, Check, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onQuickView }) => {
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<string>(
    product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'Único'
  );
  const [isHovered, setIsHovered] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);

  const finalPrice = product.promoPrice ?? product.price;
  const hasDiscount = product.promoPrice && product.promoPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.promoPrice!) / product.price) * 100)
    : 0;

  const installmentValue = (finalPrice / 12).toFixed(2);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const primaryImage = product.images && product.images.length > 0
    ? product.images[imageIndex] || product.images[0]
    : 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80';

  const secondaryImage = product.images && product.images.length > 1
    ? product.images[1]
    : primaryImage;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="bg-[#141414] rounded-xl border border-[#1F1F1F] hover:border-[#D4AF37]/50 p-4 relative group cursor-pointer overflow-hidden transition-all duration-300 flex flex-col justify-between shadow-lg hover:shadow-[0_0_25px_rgba(212,175,55,0.15)]"
      id={`product-card-${product.id}`}
    >
      {/* Ambient background glow inside card */}
      <div className="w-32 h-32 bg-[#D4AF37]/10 rounded-full absolute -top-10 -right-10 blur-3xl pointer-events-none group-hover:bg-[#D4AF37]/20 transition-all duration-500" />

      {/* Product Image Container */}
      <div className="relative w-full aspect-[4/5] bg-gradient-to-tr from-[#1F1F1F] to-[#0B0B0B] rounded-lg mb-4 flex items-center justify-center overflow-hidden">
        
        {/* Main Product Image with Smooth Hover Swap */}
        <img
          src={isHovered && secondaryImage !== primaryImage ? secondaryImage : primaryImage}
          alt={product.name}
          className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
        />

        {/* Dark Vignette Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/90 via-transparent to-black/20 opacity-60 group-hover:opacity-30 transition-opacity" />

        {/* Badges Overlay */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.badge && (
            <span className="bg-[#D4AF37] text-[#0B0B0B] text-[10px] font-bold px-2 py-1 rounded shadow">
              {product.badge}
            </span>
          )}
          {hasDiscount && (
            <span className="bg-red-600 text-white text-[10px] font-extrabold px-2 py-1 rounded shadow">
              -{discountPercent}% OFF
            </span>
          )}
          {product.featured && !product.badge && (
            <span className="bg-[#1F1F1F]/90 border border-[#D4AF37]/40 text-[#F0D77B] text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5 text-[#D4AF37]" />
              NEW DROP
            </span>
          )}
        </div>

        {/* Stock Status Badge */}
        <div className="absolute top-3 right-3 z-10">
          {isOutOfStock ? (
            <span className="px-2 py-1 rounded bg-black/80 border border-red-500/50 text-red-400 text-[10px] font-bold uppercase tracking-wider">
              ESGOTADO
            </span>
          ) : isLowStock ? (
            <span className="px-2 py-1 rounded bg-black/80 border border-amber-500/50 text-amber-300 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
              <AlertCircle className="w-2.5 h-2.5" />
              RESTAM {product.stock}
            </span>
          ) : null}
        </div>

        {/* Quick Actions Floating Hover Bar */}
        <div className="absolute inset-x-3 bottom-3 z-20 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
          <button
            onClick={() => onQuickView(product)}
            className="flex-1 py-2.5 rounded-lg bg-[#0B0B0B]/90 hover:bg-[#1F1F1F] text-[#E5E5E5] hover:text-[#D4AF37] border border-[#D4AF37]/30 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 backdrop-blur-md transition-colors"
            title="Ver Detalhes"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Detalhes</span>
          </button>

          {!isOutOfStock && (
            <button
              onClick={() => addToCart(product, selectedSize, 1)}
              className="p-2.5 rounded-lg bg-[#D4AF37] hover:bg-[#F0D77B] text-[#0B0B0B] font-extrabold shadow-lg transition-transform hover:scale-105 active:scale-95 flex items-center justify-center cursor-pointer"
              title="Adicionar ao Carrinho"
            >
              <ShoppingBag className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Product Information */}
      <div className="flex flex-col flex-1 justify-between gap-3">
        <div>
          {/* Category */}
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4AF37]/80">
            {product.category}
          </span>

          {/* Product Name */}
          <h3 
            onClick={() => onQuickView(product)}
            className="text-sm font-bold text-white uppercase tracking-wider hover:text-[#F0D77B] transition-colors line-clamp-1 mt-0.5 cursor-pointer"
            title={product.name}
          >
            {product.name}
          </h3>

          {/* Available Sizes Picker */}
          {product.sizes && product.sizes.length > 1 && (() => {
            const isFootwear =
              product.category.toLowerCase().includes('sneaker') ||
              product.category.toLowerCase().includes('tênis') ||
              product.category.toLowerCase().includes('tenis') ||
              product.category.toLowerCase().includes('calçado') ||
              product.category.toLowerCase().includes('calcado') ||
              product.category.toLowerCase().includes('slide') ||
              product.sizes.some((s) => ['32', '33', '34', '35', '39', '40', '41', '42', '43', '44', '45'].includes(s));

            return (
              <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                <span className="text-[10px] text-gray-500 uppercase font-bold mr-1">
                  {isFootwear ? 'Num:' : 'Tam:'}
                </span>
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedSize(sz);
                    }}
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border transition-all cursor-pointer ${
                      selectedSize === sz
                        ? 'bg-[#D4AF37] text-black border-[#D4AF37]'
                        : 'bg-[#1F1F1F] text-gray-400 border-[#2A2A2A] hover:border-[#D4AF37]/50'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            );
          })()}
        </div>

        {/* Pricing & Installments */}
        <div className="pt-2 border-t border-[#1F1F1F] flex items-end justify-between">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-[#D4AF37] font-black text-lg sm:text-xl italic font-['Montserrat',sans-serif]">
                R$ {finalPrice.toFixed(2).replace('.', ',')}
              </span>
              {hasDiscount && (
                <span className="text-xs text-gray-500 line-through">
                  R$ {product.price.toFixed(2).replace('.', ',')}
                </span>
              )}
            </div>
            <p className="text-[10px] text-gray-500 font-medium">
              ou <span className="text-gray-300 font-bold">12x de R$ {installmentValue.replace('.', ',')}</span>
            </p>
          </div>

          {/* Direct Buy Action */}
          {!isOutOfStock && (
            <button
              onClick={() => addToCart(product, selectedSize, 1)}
              className="text-xs font-black uppercase tracking-widest text-[#D4AF37] hover:text-[#F0D77B] transition-colors"
            >
              Comprar
            </button>
          )}
        </div>

      </div>

      {/* Immersive UI Bottom Accent Bar */}
      <div className="absolute inset-x-0 bottom-0 h-1 bg-[#D4AF37] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
    </motion.div>
  );
};
