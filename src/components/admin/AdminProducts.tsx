import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { Product } from '../../types';
import { addProduct, updateProduct, deleteProduct } from '../../firebase/dbService';
import {
  Plus,
  Edit2,
  Trash2,
  Image as ImageIcon,
  Sparkles,
  Eye,
  EyeOff,
  Check,
  X,
  Upload,
  AlertTriangle,
  Layers,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Predefined size lists
export const CLOTHING_SIZES_LETTER = ['PP', 'P', 'M', 'G', 'GG', 'XG', 'XGG', 'G1', 'G2'];
export const CLOTHING_SIZES_NUMBER = ['36', '38', '40', '42', '44', '46', '48', '50'];
export const SNEAKER_SIZES = ['32', '33', '34', '35', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45'];
export const ACCESSORY_SIZES = ['Único', 'Ajustável', '50cm', '60cm', '70cm', 'P', 'M', 'G'];

export const AdminProducts: React.FC = () => {
  const { products, categories } = useStore();
  const { showToast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [sizeTypeTab, setSizeTypeTab] = useState<'clothing' | 'shoes' | 'accessories'>('clothing');
  const [customSizeInput, setCustomSizeInput] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const initialFormState: Partial<Product> = {
    name: '',
    description: '',
    price: 0,
    promoPrice: null,
    category: 'Camisetas Oversized',
    stock: 10,
    active: true,
    featured: false,
    badge: 'DROP EXCLUSIVO',
    images: [],
    sizes: ['P', 'M', 'G', 'GG']
  };

  const detectSizeType = (category: string, sizes?: string[]): 'clothing' | 'shoes' | 'accessories' => {
    const cat = (category || '').toLowerCase();
    if (cat.includes('sneaker') || cat.includes('tênis') || cat.includes('tenis') || cat.includes('calçado') || cat.includes('calcado') || cat.includes('slide')) {
      return 'shoes';
    }
    if (cat.includes('acessório') || cat.includes('acessorio') || cat.includes('boné') || cat.includes('bone') || cat.includes('bolsa') || cat.includes('joia') || cat.includes('corrente')) {
      return 'accessories';
    }
    // Check if current sizes are numbers between 32 and 45
    if (sizes && sizes.length > 0 && sizes.some((s) => ['32', '33', '34', '35', '39', '41', '43', '45'].includes(s))) {
      return 'shoes';
    }
    return 'clothing';
  };

  const handleOpenAdd = () => {
    setEditingProduct(initialFormState);
    setSizeTypeTab('clothing');
    setCustomSizeInput('');
    setIsEditing(true);
    setNewImageUrl('');
  };

  const handleOpenEdit = (product: Product) => {
    const detectedType = detectSizeType(product.category, product.sizes);
    setEditingProduct({ ...product });
    setSizeTypeTab(detectedType);
    setCustomSizeInput('');
    setIsEditing(true);
    setNewImageUrl('');
  };

  const handleCategoryChange = (newCategory: string) => {
    const detected = detectSizeType(newCategory);
    setSizeTypeTab(detected);
    
    // Auto preset sensible sizes if user hasn't customized or if changing category family
    setEditingProduct((prev) => {
      let updatedSizes = prev?.sizes || [];
      if (detected === 'shoes') {
        const isAlreadyShoeSizes = updatedSizes.some((s) => SNEAKER_SIZES.includes(s));
        if (!isAlreadyShoeSizes) {
          updatedSizes = ['37', '38', '39', '40', '41', '42', '43'];
        }
      } else if (detected === 'clothing') {
        const isShoeSizes = updatedSizes.every((s) => SNEAKER_SIZES.includes(s));
        if (isShoeSizes || updatedSizes.length === 0) {
          updatedSizes = newCategory.toLowerCase().includes('calça') || newCategory.toLowerCase().includes('short')
            ? ['38', '40', '42', '44', '46']
            : ['P', 'M', 'G', 'GG'];
        }
      } else if (detected === 'accessories') {
        if (updatedSizes.length === 0 || updatedSizes.includes('P') || updatedSizes.includes('38')) {
          updatedSizes = ['Único'];
        }
      }
      return {
        ...prev,
        category: newCategory,
        sizes: updatedSizes
      };
    });
  };

  const handleAddCustomSize = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const val = customSizeInput.trim().toUpperCase();
    if (!val) return;
    setEditingProduct((prev) => {
      const current = prev?.sizes || [];
      if (current.includes(val)) return prev;
      return { ...prev, sizes: [...current, val] };
    });
    setCustomSizeInput('');
  };

  const handleSelectPresetSizes = (preset: string[]) => {
    setEditingProduct((prev) => ({
      ...prev,
      sizes: [...preset]
    }));
  };

  const handleClearSizes = () => {
    setEditingProduct((prev) => ({
      ...prev,
      sizes: []
    }));
  };

  const handleAddImageUrl = () => {
    if (!newImageUrl.trim()) return;
    setEditingProduct((prev) => ({
      ...prev,
      images: [...(prev?.images || []), newImageUrl.trim()]
    }));
    setNewImageUrl('');
  };

  const handleRemoveImage = (index: number) => {
    setEditingProduct((prev) => ({
      ...prev,
      images: (prev?.images || []).filter((_, i) => i !== index)
    }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setEditingProduct((prev) => ({
            ...prev,
            images: [...(prev?.images || []), event.target!.result as string]
          }));
        }
      };
      reader.readAsDataURL(file);
    });
    setIsUploading(false);
  };

  const handleSizeToggle = (size: string) => {
    setEditingProduct((prev) => {
      const currentSizes = prev?.sizes || [];
      if (currentSizes.includes(size)) {
        return { ...prev, sizes: currentSizes.filter((s) => s !== size) };
      } else {
        return { ...prev, sizes: [...currentSizes, size] };
      }
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name || !editingProduct.price) {
      showToast('Campos obrigatórios', 'Informe pelo menos o nome e o preço.', 'error');
      return;
    }

    try {
      const prodData = {
        name: editingProduct.name,
        description: editingProduct.description || '',
        price: Number(editingProduct.price),
        promoPrice: editingProduct.promoPrice ? Number(editingProduct.promoPrice) : null,
        category: editingProduct.category || 'Camisetas Oversized',
        stock: Number(editingProduct.stock ?? 0),
        active: editingProduct.active ?? true,
        featured: editingProduct.featured ?? false,
        badge: editingProduct.badge || '',
        images: editingProduct.images && editingProduct.images.length > 0
          ? editingProduct.images
          : ['https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=85'],
        sizes: editingProduct.sizes && editingProduct.sizes.length > 0
          ? editingProduct.sizes
          : ['P', 'M', 'G', 'GG']
      };

      if (editingProduct.id && !editingProduct.id.startsWith('init-')) {
        await updateProduct(editingProduct.id, prodData);
        showToast('Drop Atualizado!', `${prodData.name} foi atualizado com sucesso.`, 'success');
      } else {
        await addProduct(prodData);
        showToast('Drop Criado!', `${prodData.name} adicionado à vitrine pública.`, 'success');
      }

      setIsEditing(false);
      setEditingProduct(null);
    } catch (err: any) {
      console.error('Error saving product:', err);
      showToast('Erro ao salvar', err.message || 'Falha ao salvar produto.', 'error');
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (confirm(`Tem certeza que deseja excluir "${name}"?`)) {
      try {
        if (!id.startsWith('init-')) {
          await deleteProduct(id);
        }
        showToast('Produto Removido', `"${name}" foi deletado.`, 'info');
      } catch (err: any) {
        showToast('Erro ao deletar', err.message, 'error');
      }
    }
  };

  const handleToggleActive = async (product: Product) => {
    try {
      if (!product.id.startsWith('init-')) {
        await updateProduct(product.id, { active: !product.active });
      }
      showToast('Status alterado', `Produto ${!product.active ? 'ativado' : 'desativado'} na loja.`, 'info');
    } catch (err: any) {
      showToast('Erro', err.message, 'error');
    }
  };

  const handleToggleFeatured = async (product: Product) => {
    try {
      if (!product.id.startsWith('init-')) {
        await updateProduct(product.id, { featured: !product.featured });
      }
      showToast('Destaque alterado', `Produto ${!product.featured ? 'destacado' : 'removido dos destaques'}.`, 'info');
    } catch (err: any) {
      showToast('Erro', err.message, 'error');
    }
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      p.category.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black uppercase text-white tracking-wider flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#D4AF37]" />
            Gerenciar Vitrine & Estoque
          </h2>
          <p className="text-xs text-[#A3A3A3]">
            {products.length} drops cadastrados no catálogo em tempo real
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F0D77B] to-[#C9A227] text-black font-black text-xs tracking-widest uppercase gold-glow-button flex items-center justify-center gap-2 cursor-pointer"
          id="btn-add-product"
        >
          <Plus className="w-4 h-4 text-black" />
          <span>ADICIONAR NOVO DROP</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center bg-[#141414] border border-[#262626] rounded-xl px-4 py-2.5 max-w-md">
        <Search className="w-4 h-4 text-[#D4AF37] mr-2" />
        <input
          type="text"
          value={searchFilter}
          onChange={(e) => setSearchFilter(e.target.value)}
          placeholder="Filtrar por nome ou categoria..."
          className="bg-transparent text-xs text-white focus:outline-none w-full"
        />
      </div>

      {/* Products Table */}
      <div className="rounded-2xl bg-[#141414] border border-[#262626] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#E5E5E5]">
            <thead className="bg-[#0B0B0B] border-b border-[#262626] text-[#A3A3A3] uppercase tracking-wider font-bold text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Drop / Imagem</th>
                <th className="py-3.5 px-4">Categoria</th>
                <th className="py-3.5 px-4">Preço</th>
                <th className="py-3.5 px-4">Estoque</th>
                <th className="py-3.5 px-4">Destaque</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]">
              {filtered.map((product) => {
                const finalPrice = product.promoPrice ?? product.price;
                return (
                  <tr key={product.id} className="hover:bg-[#1A1810]/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.images?.[0] || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=100&q=80'}
                          alt={product.name}
                          className="w-12 h-14 rounded-lg object-cover bg-[#0B0B0B] border border-[#262626]"
                        />
                        <div>
                          <h4 className="font-bold text-white max-w-[220px] truncate">
                            {product.name}
                          </h4>
                          {product.badge && (
                            <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-[#D4AF37]/20 text-[#F0D77B] text-[9px] font-extrabold uppercase">
                              {product.badge}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 text-[#A3A3A3]">
                      {product.category}
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-black text-[#D4AF37]">
                        R$ {finalPrice.toFixed(2).replace('.', ',')}
                      </div>
                      {product.promoPrice && (
                        <span className="text-[10px] text-[#737373] line-through">
                          R$ {product.price.toFixed(2).replace('.', ',')}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                          product.stock <= 0
                            ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                            : product.stock <= 5
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        }`}
                      >
                        {product.stock} unids
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleToggleFeatured(product)}
                        className={`p-1.5 rounded-lg border transition-all ${
                          product.featured
                            ? 'bg-[#D4AF37] text-black border-[#D4AF37]'
                            : 'bg-[#0B0B0B] text-[#737373] border-[#262626] hover:text-[#D4AF37]'
                        }`}
                        title={product.featured ? 'Remover destaque' : 'Destacar na vitrine'}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                      </button>
                    </td>

                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleToggleActive(product)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition-all flex items-center gap-1 ${
                          product.active
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                        }`}
                      >
                        {product.active ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        {product.active ? 'Ativo' : 'Oculto'}
                      </button>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(product)}
                          className="p-2 rounded-lg bg-[#0B0B0B] text-[#E5E5E5] hover:text-[#D4AF37] border border-[#262626] hover:border-[#D4AF37]/40 transition-colors"
                          title="Editar Produto"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product.id, product.name)}
                          className="p-2 rounded-lg bg-[#0B0B0B] text-[#737373] hover:text-red-400 border border-[#262626] hover:border-red-500/40 transition-colors"
                          title="Excluir Produto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit / Add Modal */}
      <AnimatePresence>
        {isEditing && editingProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-[#141414] border border-[#D4AF37]/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-[#E5E5E5] max-h-[90vh] overflow-y-auto my-auto"
            >
              <button
                onClick={() => setIsEditing(false)}
                className="absolute top-4 right-4 p-2 text-[#737373] hover:text-white rounded-full bg-[#0B0B0B] border border-[#262626]"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="text-lg font-black uppercase tracking-wider text-white mb-6 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#D4AF37]" />
                {editingProduct.id ? 'Editar Drop' : 'Cadastrar Novo Drop'}
              </h3>

              <form onSubmit={handleSaveProduct} className="space-y-4">
                
                {/* Name */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                    Nome do Produto *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    placeholder="Ex: T-Shirt Oversized Eagle Chrome Shadow"
                    className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                {/* Category & Badge */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                      Categoria do Drop *
                    </label>
                    <select
                      value={editingProduct.category || (categories[0]?.name ?? 'Camisetas Oversized')}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                      className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                    >
                      {categories.length > 0 ? (
                        <>
                          {categories.filter((c) => c.type === 'clothing' || !c.type).length > 0 && (
                            <optgroup label="👕 Roupas & Streetwear">
                              {categories
                                .filter((c) => c.type === 'clothing' || !c.type)
                                .map((c) => (
                                  <option key={c.id} value={c.name}>
                                    {c.name}
                                  </option>
                                ))}
                            </optgroup>
                          )}

                          {categories.filter((c) => c.type === 'shoes').length > 0 && (
                            <optgroup label="👟 Calçados & Sneakers (32 ao 45)">
                              {categories
                                .filter((c) => c.type === 'shoes')
                                .map((c) => (
                                  <option key={c.id} value={c.name}>
                                    {c.name}
                                  </option>
                                ))}
                            </optgroup>
                          )}

                          {categories.filter((c) => c.type === 'accessories').length > 0 && (
                            <optgroup label="🧢 Acessórios & Joalheria">
                              {categories
                                .filter((c) => c.type === 'accessories')
                                .map((c) => (
                                  <option key={c.id} value={c.name}>
                                    {c.name}
                                  </option>
                                ))}
                            </optgroup>
                          )}
                        </>
                      ) : (
                        <>
                          <option value="Camisetas Oversized">Camisetas Oversized</option>
                          <option value="Hoodies & Moletons">Hoodies & Moletons</option>
                          <option value="Calças Cargo">Calças Cargo</option>
                          <option value="Sneakers">Sneakers</option>
                          <option value="Acessórios & Bonés">Acessórios & Bonés</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                      Badge de Destaque
                    </label>
                    <input
                      type="text"
                      value={editingProduct.badge || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, badge: e.target.value })}
                      placeholder="Ex: LANÇAMENTO, DROP EXCLUSIVO, ESGOTANDO..."
                      className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                {/* Pricing & Stock */}
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                      Preço Normal (R$) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={editingProduct.price ?? ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                      Preço Promo (Opcional)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={editingProduct.promoPrice ?? ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, promoPrice: e.target.value ? parseFloat(e.target.value) : null })}
                      placeholder="Deixe vazio se não houver"
                      className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                      Estoque Disponível *
                    </label>
                    <input
                      type="number"
                      required
                      value={editingProduct.stock ?? 0}
                      onChange={(e) => setEditingProduct({ ...editingProduct, stock: parseInt(e.target.value, 10) || 0 })}
                      className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                    Descrição Detalhada
                  </label>
                  <textarea
                    rows={3}
                    value={editingProduct.description || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                    placeholder="Gramatura, aviamentos reforçados, bordados, caimento, numeração..."
                    className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                {/* Comprehensive Grade de Tamanhos / Numerações (Roupas vs Tênis 32-45) */}
                <div className="p-4 rounded-2xl bg-[#0B0B0B] border border-[#262626] space-y-3.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#1F1F1F]">
                    <div>
                      <label className="text-xs font-black uppercase tracking-wider text-[#F0D77B] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                        Grade de Tamanhos & Numeração
                      </label>
                      <span className="text-[10px] text-[#A3A3A3]">
                        {sizeTypeTab === 'shoes'
                          ? 'Modo Calçado selecionado: Numeração do 32 ao 45'
                          : sizeTypeTab === 'clothing'
                          ? 'Modo Roupa selecionado: Letras (PP ao G2) e Numérico'
                          : 'Modo Acessórios selecionado'}
                      </span>
                    </div>

                    {/* Mode Segmented Controls */}
                    <div className="flex items-center bg-[#141414] p-1 rounded-xl border border-[#262626]">
                      <button
                        type="button"
                        onClick={() => setSizeTypeTab('clothing')}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                          sizeTypeTab === 'clothing'
                            ? 'bg-[#D4AF37] text-black shadow-md'
                            : 'text-[#A3A3A3] hover:text-white'
                        }`}
                      >
                        👕 Roupa
                      </button>
                      <button
                        type="button"
                        onClick={() => setSizeTypeTab('shoes')}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                          sizeTypeTab === 'shoes'
                            ? 'bg-[#D4AF37] text-black shadow-md'
                            : 'text-[#A3A3A3] hover:text-white'
                        }`}
                      >
                        👟 Tênis (32 a 45)
                      </button>
                      <button
                        type="button"
                        onClick={() => setSizeTypeTab('accessories')}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                          sizeTypeTab === 'accessories'
                            ? 'bg-[#D4AF37] text-black shadow-md'
                            : 'text-[#A3A3A3] hover:text-white'
                        }`}
                      >
                        🧢 Acessório
                      </button>
                    </div>
                  </div>

                  {/* 👟 Tênis / Calçados Selector (32 ao 45) */}
                  {sizeTypeTab === 'shoes' && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#D4AF37]">
                          Numerações de Tênis Disponíveis (BR):
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                          <button
                            type="button"
                            onClick={() => handleSelectPresetSizes(SNEAKER_SIZES)}
                            className="px-2 py-0.5 rounded bg-[#1F1F1F] hover:bg-[#D4AF37] hover:text-black text-gray-300 font-bold transition-all"
                          >
                            Todos (32 ao 45)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSelectPresetSizes(['38', '39', '40', '41', '42', '43', '44'])}
                            className="px-2 py-0.5 rounded bg-[#1F1F1F] hover:bg-[#D4AF37] hover:text-black text-gray-300 font-bold transition-all"
                          >
                            Adulto (38-44)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSelectPresetSizes(['33', '34', '35', '36', '37', '38'])}
                            className="px-2 py-0.5 rounded bg-[#1F1F1F] hover:bg-[#D4AF37] hover:text-black text-gray-300 font-bold transition-all"
                          >
                            Juvenil/Fem (33-38)
                          </button>
                          <button
                            type="button"
                            onClick={handleClearSizes}
                            className="px-2 py-0.5 rounded bg-red-950/40 hover:bg-red-600 text-red-300 hover:text-white font-bold transition-all"
                          >
                            Limpar
                          </button>
                        </div>
                      </div>

                      {/* Numbers Grid from 32 to 45 */}
                      <div className="grid grid-cols-7 sm:grid-cols-14 gap-1.5">
                        {SNEAKER_SIZES.map((sz) => {
                          const isSel = (editingProduct.sizes || []).includes(sz);
                          return (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => handleSizeToggle(sz)}
                              className={`py-2 rounded-xl text-xs font-black transition-all flex flex-col items-center justify-center cursor-pointer border ${
                                isSel
                                  ? 'bg-[#D4AF37] text-black border-[#D4AF37] shadow-lg shadow-[#D4AF37]/30 scale-105 font-mono'
                                  : 'bg-[#141414] text-[#A3A3A3] border-[#262626] hover:border-[#D4AF37]/50 hover:text-white font-mono'
                              }`}
                            >
                              <span>{sz}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 👕 Roupa / Vestuário Selector */}
                  {sizeTypeTab === 'clothing' && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#D4AF37]">
                          Tamanhos por Letra (Camisetas / Hoodies / Casacos):
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                          <button
                            type="button"
                            onClick={() => handleSelectPresetSizes(['P', 'M', 'G', 'GG'])}
                            className="px-2 py-0.5 rounded bg-[#1F1F1F] hover:bg-[#D4AF37] hover:text-black text-gray-300 font-bold transition-all"
                          >
                            Padrão (P ao GG)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSelectPresetSizes(['PP', 'P', 'M', 'G', 'GG', 'XG', 'XGG'])}
                            className="px-2 py-0.5 rounded bg-[#1F1F1F] hover:bg-[#D4AF37] hover:text-black text-gray-300 font-bold transition-all"
                          >
                            PP ao XGG
                          </button>
                          <button
                            type="button"
                            onClick={handleClearSizes}
                            className="px-2 py-0.5 rounded bg-red-950/40 hover:bg-red-600 text-red-300 hover:text-white font-bold transition-all"
                          >
                            Limpar
                          </button>
                        </div>
                      </div>

                      {/* Letters */}
                      <div className="flex flex-wrap gap-1.5">
                        {CLOTHING_SIZES_LETTER.map((sz) => {
                          const isSel = (editingProduct.sizes || []).includes(sz);
                          return (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => handleSizeToggle(sz)}
                              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                                isSel
                                  ? 'bg-[#D4AF37] text-black border-[#D4AF37] shadow-lg shadow-[#D4AF37]/30 scale-105'
                                  : 'bg-[#141414] text-[#A3A3A3] border-[#262626] hover:border-[#D4AF37]/50 hover:text-white'
                              }`}
                            >
                              {sz}
                            </button>
                          );
                        })}
                      </div>

                      {/* Numbers for Pants / Shorts */}
                      <div className="pt-2 border-t border-[#1F1F1F]">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#A3A3A3] block mb-1.5">
                          Tamanhos Numéricos (Calças / Shorts / Bermudas):
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {CLOTHING_SIZES_NUMBER.map((sz) => {
                            const isSel = (editingProduct.sizes || []).includes(sz);
                            return (
                              <button
                                key={sz}
                                type="button"
                                onClick={() => handleSizeToggle(sz)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border font-mono ${
                                  isSel
                                    ? 'bg-[#D4AF37] text-black border-[#D4AF37] shadow-md shadow-[#D4AF37]/30'
                                    : 'bg-[#141414] text-[#A3A3A3] border-[#262626] hover:border-[#D4AF37]/50 hover:text-white'
                                }`}
                              >
                                {sz}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 🧢 Acessórios Selector */}
                  {sizeTypeTab === 'accessories' && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#D4AF37] block">
                        Opções para Bonés, Bags e Joalheria:
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {ACCESSORY_SIZES.map((sz) => {
                          const isSel = (editingProduct.sizes || []).includes(sz);
                          return (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => handleSizeToggle(sz)}
                              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                                isSel
                                  ? 'bg-[#D4AF37] text-black border-[#D4AF37] shadow-md shadow-[#D4AF37]/30'
                                  : 'bg-[#141414] text-[#A3A3A3] border-[#262626] hover:border-[#D4AF37]/50 hover:text-white'
                              }`}
                            >
                              {sz}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Selected Sizes Summary & Custom Add */}
                  <div className="pt-3 border-t border-[#1F1F1F] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] uppercase font-bold text-[#A3A3A3]">Grade Selecionada:</span>
                      {(editingProduct.sizes || []).length > 0 ? (
                        (editingProduct.sizes || []).map((s) => (
                          <span
                            key={s}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#1F1F1F] border border-[#D4AF37]/40 text-[#F0D77B] text-[11px] font-bold"
                          >
                            {s}
                            <button
                              type="button"
                              onClick={() => handleSizeToggle(s)}
                              className="text-gray-400 hover:text-red-400 cursor-pointer"
                            >
                              &times;
                            </button>
                          </span>
                        ))
                      ) : (
                        <span className="text-[11px] text-red-400 font-semibold italic">
                          Nenhum tamanho selecionado.
                        </span>
                      )}
                    </div>

                    {/* Custom Size Adder */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <input
                        type="text"
                        value={customSizeInput}
                        onChange={(e) => setCustomSizeInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddCustomSize();
                          }
                        }}
                        placeholder="Outro (ex: 48, G3)..."
                        className="bg-[#141414] border border-[#262626] rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#D4AF37] w-32"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddCustomSize()}
                        className="px-2.5 py-1.5 rounded-xl bg-[#1F1F1F] hover:bg-[#D4AF37] hover:text-black text-xs font-bold transition-all cursor-pointer"
                      >
                        + Adicionar
                      </button>
                    </div>
                  </div>
                </div>

                {/* Multi-Photo Manager */}
                <div className="space-y-2 pt-2 border-t border-[#262626]">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block">
                    Galeria de Fotos do Produto
                  </label>

                  {/* Add URL */}
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      placeholder="Cole a URL da imagem (ou faça upload abaixo)..."
                      className="flex-1 bg-[#0B0B0B] border border-[#262626] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="px-4 py-2 rounded-xl bg-[#1F1F1F] hover:bg-[#D4AF37] hover:text-black text-xs font-bold transition-all"
                    >
                      Adicionar URL
                    </button>
                  </div>

                  {/* File Upload Input */}
                  <div className="relative">
                    <label className="flex items-center justify-center gap-2 p-3 rounded-xl bg-[#0B0B0B] border border-dashed border-[#D4AF37]/30 hover:border-[#D4AF37] text-xs text-[#A3A3A3] hover:text-white cursor-pointer transition-colors">
                      <Upload className="w-4 h-4 text-[#D4AF37]" />
                      <span>Fazer upload de fotos locais (múltiplos arquivos)</span>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Preview list */}
                  {editingProduct.images && editingProduct.images.length > 0 && (
                    <div className="flex flex-wrap gap-2.5 pt-2">
                      {editingProduct.images.map((img, idx) => (
                        <div key={idx} className="relative w-16 h-20 rounded-xl overflow-hidden border border-[#262626] group">
                          <img src={img} alt="Preview" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            className="absolute top-1 right-1 p-1 bg-red-600/90 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Toggles */}
                <div className="flex items-center gap-6 pt-2">
                  <label className="flex items-center gap-2 text-xs font-bold text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.active ?? true}
                      onChange={(e) => setEditingProduct({ ...editingProduct, active: e.target.checked })}
                      className="accent-[#D4AF37] w-4 h-4"
                    />
                    <span>Produto Ativo na Loja</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs font-bold text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.featured ?? false}
                      onChange={(e) => setEditingProduct({ ...editingProduct, featured: e.target.checked })}
                      className="accent-[#D4AF37] w-4 h-4"
                    />
                    <span>Destacar no Topo da Vitrine</span>
                  </label>
                </div>

                {/* Submit */}
                <div className="pt-4 border-t border-[#262626] flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-5 py-3 rounded-xl bg-[#0B0B0B] text-[#A3A3A3] hover:text-white text-xs font-bold uppercase tracking-wider"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F0D77B] text-black font-black text-xs uppercase tracking-wider gold-glow-button"
                  >
                    Salvar Produto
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
