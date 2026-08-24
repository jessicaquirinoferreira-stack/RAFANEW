import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { Product } from '../../types';
import { ProductCard } from './ProductCard';
import { ProductDetailModal } from './ProductDetailModal';
import {
  Sparkles,
  SlidersHorizontal,
  Flame,
  Search,
  Check,
  PackageX
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const ProductShowcase: React.FC = () => {
  const { products, categories: storedCategories, selectedCategory, setSelectedCategory, searchQuery, setSearchQuery, settings } = useStore();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [sortBy, setSortBy] = useState<'featured' | 'priceAsc' | 'priceDesc' | 'newest'>('featured');

  // Extract categories dynamically from stored database categories + active products
  const displayCategories = useMemo(() => {
    const activeStored = storedCategories.filter((c) => c.active).map((c) => c.name);
    const activeProds = products.filter((p) => p.active);
    const prodCats = Array.from(new Set(activeProds.map((p) => p.category))).filter(Boolean);
    
    // Combine unique maintaining order
    const combined = Array.from(new Set([...activeStored, ...prodCats]));
    return ['Todos', ...combined];
  }, [storedCategories, products]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => p.active);

    // Filter by Category
    if (selectedCategory && selectedCategory !== 'Todos' && selectedCategory !== 'Categorias') {
      if (selectedCategory === 'Lançamentos') {
        list = list.filter((p) => p.badge?.toLowerCase().includes('lançamento') || p.featured);
      } else {
        list = list.filter((p) => p.category === selectedCategory);
      }
    }

    // Filter by Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.badge && p.badge.toLowerCase().includes(q))
      );
    }

    // Sorting
    return [...list].sort((a, b) => {
      // Featured priority first by default
      if (sortBy === 'featured') {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return 0;
      }
      const priceA = a.promoPrice ?? a.price;
      const priceB = b.promoPrice ?? b.price;

      if (sortBy === 'priceAsc') return priceA - priceB;
      if (sortBy === 'priceDesc') return priceB - priceA;
      return 0;
    });
  }, [products, selectedCategory, searchQuery, sortBy]);

  return (
    <section id="vitrine" className="py-20 bg-[#0B0B0B] text-[#E5E5E5] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#1F1F1F]">
          <div className="space-y-3">
            <div className="inline-block px-3 py-1 border border-[#D4AF37]/40 rounded-full w-max bg-[#D4AF37]/5">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#F0D77B] font-bold flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-[#D4AF37]" />
                {settings.showcaseBadge || 'VITRINE EXCLUSIVA'}
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black italic tracking-tight text-white uppercase leading-none">
              {settings.showcaseTitle ? (
                <>
                  {settings.showcaseTitle.split(' ')[0]} <span className="text-transparent" style={{ WebkitTextStroke: '1px #D4AF37' }}>{settings.showcaseTitle.split(' ').slice(1).join(' ')}</span>
                </>
              ) : (
                <>
                  Lançamentos <span className="text-transparent" style={{ WebkitTextStroke: '1px #D4AF37' }}>& Drops</span>
                </>
              )}
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 max-w-xl leading-relaxed">
              {settings.showcaseSubtitle || 'Streetwear de alta densidade confeccionado com padrão internacional e acabamento premium.'}
            </p>
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-3">
            <SlidersHorizontal className="w-4 h-4 text-[#D4AF37]" />
            <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Ordenar:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-[#141414] border border-[#262626] hover:border-[#D4AF37]/50 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37] cursor-pointer"
            >
              <option value="featured">Destaques Primeiro</option>
              <option value="priceAsc">Menor Preço</option>
              <option value="priceDesc">Maior Preço</option>
            </select>
          </div>
        </div>

        {/* Categories Chips Strip */}
        <div className="flex items-center gap-3 overflow-x-auto py-6 no-scrollbar">
          {displayCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-widest shrink-0 transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#D4AF37] text-[#0B0B0B] shadow-[0_0_15px_rgba(212,175,55,0.4)]'
                  : 'bg-[#141414] text-gray-400 border border-[#1F1F1F] hover:border-[#D4AF37]/40 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search feedback if filtering */}
        {searchQuery && (
          <div className="mb-6 flex items-center justify-between p-3 rounded-xl bg-[#141414] border border-[#D4AF37]/30">
            <span className="text-xs text-[#A3A3A3]">
              Exibindo resultados para: <strong className="text-[#F0D77B]">"{searchQuery}"</strong>
            </span>
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs text-[#D4AF37] hover:underline"
            >
              Limpar busca
            </button>
          </div>
        )}

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-24 text-center space-y-4 bg-[#141414]/40 rounded-3xl border border-[#1F1F1F]">
            <PackageX className="w-12 h-12 text-[#737373] mx-auto opacity-70" />
            <h3 className="text-lg font-bold text-white uppercase tracking-wider">
              Nenhum drop encontrado
            </h3>
            <p className="text-xs text-[#A3A3A3] max-w-sm mx-auto">
              Não encontramos itens nesta categoria ou com estes termos de busca no momento.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('Todos');
                setSearchQuery('');
              }}
              className="px-6 py-2.5 rounded-xl bg-[#D4AF37] text-black text-xs font-black uppercase tracking-wider"
            >
              Ver Todos os Drops
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={(p) => setSelectedProduct(p)}
              />
            ))}
          </div>
        )}

      </div>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </section>
  );
};
