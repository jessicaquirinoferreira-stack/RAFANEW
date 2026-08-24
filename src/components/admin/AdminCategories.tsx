import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { Category, Product } from '../../types';
import {
  addCategory,
  updateCategory,
  deleteCategory,
  updateProduct
} from '../../firebase/dbService';
import {
  FolderPlus,
  Edit,
  Trash2,
  Search,
  CheckCircle,
  XCircle,
  Layers,
  Sparkles,
  Plus,
  Eye,
  EyeOff,
  MoveUp,
  Tag,
  Footprints,
  Shirt,
  Glasses,
  Check,
  AlertTriangle,
  ArrowUpDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const AdminCategories: React.FC = () => {
  const { categories, products } = useStore();
  const { showToast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);
  const [originalName, setOriginalName] = useState<string>('');
  const [updateLinkedProducts, setUpdateLinkedProducts] = useState(true);
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>('all');
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const initialFormState: Partial<Category> = {
    name: '',
    description: '',
    type: 'clothing',
    order: (categories.length + 1) || 1,
    active: true
  };

  const handleOpenAdd = () => {
    setEditingCategory(initialFormState);
    setOriginalName('');
    setIsEditing(true);
  };

  const handleOpenEdit = (cat: Category) => {
    setEditingCategory({ ...cat });
    setOriginalName(cat.name);
    setIsEditing(true);
  };

  // Count products associated with each category
  const productCountByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    products.forEach((p) => {
      if (p.category) {
        counts[p.category] = (counts[p.category] || 0) + 1;
      }
    });
    return counts;
  }, [products]);

  // Filtered categories
  const filteredCategories = useMemo(() => {
    return categories.filter((cat) => {
      const matchSearch =
        cat.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
        (cat.description && cat.description.toLowerCase().includes(searchFilter.toLowerCase()));
      
      const matchType = selectedTypeFilter === 'all' || cat.type === selectedTypeFilter;
      return matchSearch && matchType;
    });
  }, [categories, searchFilter, selectedTypeFilter]);

  // Statistics
  const stats = useMemo(() => {
    const total = categories.length;
    const clothing = categories.filter((c) => c.type === 'clothing').length;
    const shoes = categories.filter((c) => c.type === 'shoes').length;
    const accessories = categories.filter((c) => c.type === 'accessories').length;
    return { total, clothing, shoes, accessories };
  }, [categories]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory?.name?.trim()) {
      showToast('Atenção', 'Informe o nome da categoria.', 'warning');
      return;
    }

    setIsSaving(true);
    try {
      const cleanData: Omit<Category, 'id'> = {
        name: editingCategory.name.trim(),
        description: editingCategory.description?.trim() || '',
        type: editingCategory.type || 'clothing',
        order: Number(editingCategory.order) || 1,
        active: editingCategory.active ?? true
      };

      if (editingCategory.id && !editingCategory.id.startsWith('init-cat-')) {
        // Update existing category
        await updateCategory(editingCategory.id, cleanData);

        // If name changed and user chose to update linked products
        if (originalName && originalName !== cleanData.name && updateLinkedProducts) {
          const linked = products.filter((p) => p.category === originalName);
          for (const prod of linked) {
            if (prod.id && !prod.id.startsWith('init-')) {
              await updateProduct(prod.id, { category: cleanData.name });
            }
          }
          showToast(
            'Categoria e Produtos Atualizados',
            `Categoria renomeada e ${linked.length} produtos foram sincronizados.`,
            'success'
          );
        } else {
          showToast('Categoria Atualizada', 'As alterações foram salvas com sucesso.', 'success');
        }
      } else {
        // Add new category
        await addCategory(cleanData);
        showToast('Categoria Criada', `Categoria "${cleanData.name}" adicionada ao catálogo.`, 'success');
      }

      setIsEditing(false);
      setEditingCategory(null);
    } catch (error: any) {
      showToast('Erro ao Salvar', error.message || 'Ocorreu um erro no Firestore.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (cat: Category) => {
    try {
      if (cat.id.startsWith('init-cat-')) {
        // Add to db if it was purely an initial mock
        await addCategory({
          name: cat.name,
          description: cat.description || '',
          type: cat.type || 'clothing',
          order: cat.order || 1,
          active: !cat.active
        });
      } else {
        await updateCategory(cat.id, { active: !cat.active });
      }
      showToast('Status Atualizado', `Categoria ${!cat.active ? 'ativada' : 'desativada'} na vitrine.`, 'info');
    } catch (error: any) {
      showToast('Erro ao atualizar', error.message, 'error');
    }
  };

  const handleDelete = async (cat: Category) => {
    const count = productCountByCategory[cat.name] || 0;
    const confirmMsg = count > 0
      ? `A categoria "${cat.name}" possui ${count} produto(s) vinculado(s). Deseja realmente excluí-la? Os produtos continuarão no sistema, mas sem categoria ativa.`
      : `Deseja realmente excluir a categoria "${cat.name}"?`;

    if (!confirm(confirmMsg)) return;

    setIsDeleting(cat.id);
    try {
      if (!cat.id.startsWith('init-cat-')) {
        await deleteCategory(cat.id);
      }
      showToast('Categoria Excluída', `A categoria "${cat.name}" foi removida do sistema.`, 'success');
    } catch (error: any) {
      showToast('Erro ao excluir', error.message, 'error');
    } finally {
      setIsDeleting(null);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1F1F1F]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Tag className="w-5 h-5 text-[#D4AF37]" />
            <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white font-['Montserrat',sans-serif]">
              Categorias & Departamentos
            </h1>
          </div>
          <p className="text-xs text-[#A3A3A3]">
            Crie, edite, defina o tipo de grade de tamanho e organize os filtros da loja.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F0D77B] text-black text-xs font-black uppercase tracking-wider hover:opacity-95 shadow-lg shadow-[#D4AF37]/20 transition-all cursor-pointer"
          id="btn-add-category"
        >
          <Plus className="w-4 h-4" />
          <span>+ Nova Categoria</span>
        </button>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-[#141414] border border-[#262626]">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#A3A3A3] block mb-1">
            Total de Categorias
          </span>
          <span className="text-2xl font-black text-white font-mono">{stats.total}</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#141414] border border-[#262626]">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#D4AF37] flex items-center gap-1.5 mb-1">
            <Shirt className="w-3 h-3" />
            Vestuário & Roupas
          </span>
          <span className="text-2xl font-black text-white font-mono">{stats.clothing}</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#141414] border border-[#262626]">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#F0D77B] flex items-center gap-1.5 mb-1">
            <Footprints className="w-3 h-3" />
            Calçados & Tênis (32-45)
          </span>
          <span className="text-2xl font-black text-white font-mono">{stats.shoes}</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#141414] border border-[#262626]">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#A3A3A3] flex items-center gap-1.5 mb-1">
            <Glasses className="w-3 h-3" />
            Acessórios & Joias
          </span>
          <span className="text-2xl font-black text-white font-mono">{stats.accessories}</span>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-[#111111] p-3 rounded-2xl border border-[#1F1F1F]">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Buscar por nome ou descrição..."
            className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-[#737373] focus:outline-none focus:border-[#D4AF37]"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'all', label: 'Todas' },
            { id: 'clothing', label: '👕 Roupas' },
            { id: 'shoes', label: '👟 Calçados' },
            { id: 'accessories', label: '🧢 Acessórios' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedTypeFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedTypeFilter === tab.id
                  ? 'bg-[#D4AF37] text-black shadow-sm font-black'
                  : 'bg-[#161616] text-[#A3A3A3] hover:text-white border border-[#262626]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Categories Grid Table */}
      <div className="space-y-3">
        {filteredCategories.length === 0 ? (
          <div className="text-center py-16 bg-[#111111] border border-[#1F1F1F] rounded-2xl">
            <Layers className="w-10 h-10 text-[#737373] mx-auto mb-2 opacity-50" />
            <p className="text-sm text-gray-400 font-bold">Nenhuma categoria encontrada.</p>
            <p className="text-xs text-gray-600 mt-1">Clique em "+ Nova Categoria" para criar a primeira.</p>
          </div>
        ) : (
          filteredCategories.map((cat, idx) => {
            const count = productCountByCategory[cat.name] || 0;
            const isShoes = cat.type === 'shoes' || cat.name.toLowerCase().includes('sneaker') || cat.name.toLowerCase().includes('tênis');
            const isAccessory = cat.type === 'accessories';

            return (
              <div
                key={cat.id || idx}
                className={`p-4 rounded-2xl bg-[#141414] border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  cat.active
                    ? 'border-[#262626] hover:border-[#D4AF37]/40'
                    : 'border-red-950/30 bg-[#121010] opacity-75'
                }`}
              >
                <div className="flex items-start sm:items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#1C1C1C] border border-[#2A2A2A] flex items-center justify-center shrink-0 text-base">
                    {isShoes ? '👟' : isAccessory ? '🧢' : '👕'}
                  </div>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-black text-white">{cat.name}</h3>
                      
                      {/* Type Badge */}
                      <span
                        className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md border ${
                          isShoes
                            ? 'bg-[#D4AF37]/15 text-[#F0D77B] border-[#D4AF37]/30'
                            : isAccessory
                            ? 'bg-purple-950/40 text-purple-300 border-purple-800/40'
                            : 'bg-blue-950/40 text-blue-300 border-blue-800/40'
                        }`}
                      >
                        {isShoes ? '👟 Grade Tênis (32 ao 45)' : isAccessory ? '🧢 Acessórios' : '👕 Grade Roupas'}
                      </span>

                      {/* Active Status Badge */}
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-md ${
                          cat.active ? 'bg-green-950/50 text-green-400 border border-green-800/40' : 'bg-red-950/50 text-red-400 border border-red-800/40'
                        }`}
                      >
                        {cat.active ? 'Ativa na Vitrine' : 'Oculta'}
                      </span>
                    </div>

                    {cat.description && (
                      <p className="text-xs text-[#A3A3A3] mt-1 line-clamp-1">{cat.description}</p>
                    )}

                    <div className="flex items-center gap-3 mt-1.5 text-[11px] text-[#737373]">
                      <span>
                        <strong className="text-gray-300 font-mono">{count}</strong> produto(s) cadastrado(s)
                      </span>
                      <span>•</span>
                      <span>Ordem de exibição: <strong className="text-[#D4AF37] font-mono">#{cat.order || idx + 1}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(cat)}
                    className={`p-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      cat.active
                        ? 'bg-[#1C1C1C] hover:bg-[#262626] text-gray-300 border-[#2E2E2E]'
                        : 'bg-green-950/40 hover:bg-green-900/60 text-green-300 border-green-800/40'
                    }`}
                    title={cat.active ? 'Desativar Categoria' : 'Ativar Categoria'}
                  >
                    {cat.active ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenEdit(cat)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1C1C1C] hover:bg-[#D4AF37] hover:text-black text-xs font-bold text-[#E5E5E5] border border-[#2E2E2E] transition-all cursor-pointer"
                    title="Editar Categoria"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Editar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(cat)}
                    disabled={isDeleting === cat.id}
                    className="p-2 rounded-xl bg-red-950/30 hover:bg-red-900/60 text-red-400 border border-red-900/40 transition-all cursor-pointer"
                    title="Excluir Categoria"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal de Criação / Edição de Categoria */}
      <AnimatePresence>
        {isEditing && editingCategory && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#141414] border border-[#262626] rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl"
            >
              {/* Modal Topbar */}
              <div className="px-6 py-4 border-b border-[#262626] flex items-center justify-between bg-[#191919]">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#D4AF37]" />
                  <h2 className="text-base font-black uppercase text-white font-['Montserrat',sans-serif]">
                    {editingCategory.id ? 'Editar Categoria' : 'Nova Categoria'}
                  </h2>
                </div>
                <button
                  onClick={() => setIsEditing(false)}
                  className="text-gray-400 hover:text-white p-1 rounded-lg bg-[#0B0B0B]"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Form */}
              <form onSubmit={handleSave} className="p-6 space-y-4">
                {/* Nome */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                    Nome da Categoria *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCategory.name || ''}
                    onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                    placeholder="Ex: Camisetas Oversized, Sneakers & Tênis, Calças Cargo..."
                    className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                {/* Tipo de Categoria (determina grade de tamanhos padrão) */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1.5">
                    Tipo de Grade / Departamento *
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'clothing', label: '👕 Roupa', desc: 'PP ao G2 / 38 ao 50' },
                      { id: 'shoes', label: '👟 Calçado', desc: 'Números 32 ao 45' },
                      { id: 'accessories', label: '🧢 Acessório', desc: 'Único / Ajustável' }
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setEditingCategory({ ...editingCategory, type: t.id as any })}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          editingCategory.type === t.id
                            ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-white shadow-md'
                            : 'bg-[#0B0B0B] border-[#262626] text-[#A3A3A3] hover:text-white'
                        }`}
                      >
                        <span className="text-xs font-black block">{t.label}</span>
                        <span className="text-[9px] text-gray-400 block mt-0.5">{t.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Descrição */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                    Descrição ou Slogan da Categoria
                  </label>
                  <input
                    type="text"
                    value={editingCategory.description || ''}
                    onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                    placeholder="Ex: Modelagens boxy, tecido pesado 260g e silk puff..."
                    className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                {/* Ordem de Exibição & Ativo */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                      Ordem de Exibição
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={editingCategory.order || 1}
                      onChange={(e) => setEditingCategory({ ...editingCategory, order: parseInt(e.target.value) || 1 })}
                      className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block mb-1">
                      Status na Vitrine
                    </label>
                    <select
                      value={editingCategory.active ? 'true' : 'false'}
                      onChange={(e) => setEditingCategory({ ...editingCategory, active: e.target.value === 'true' })}
                      className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="true">✅ Ativa e Visível</option>
                      <option value="false">❌ Inativa / Oculta</option>
                    </select>
                  </div>
                </div>

                {/* If Editing and Name changed, offer automatic product sync */}
                {editingCategory.id && originalName && originalName !== editingCategory.name && (
                  <div className="p-3 bg-[#1A1810] border border-[#D4AF37]/30 rounded-xl space-y-1">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={updateLinkedProducts}
                        onChange={(e) => setUpdateLinkedProducts(e.target.checked)}
                        className="w-4 h-4 accent-[#D4AF37]"
                      />
                      <span className="text-xs font-bold text-[#F0D77B]">
                        Sincronizar produtos vinculados
                      </span>
                    </label>
                    <p className="text-[11px] text-[#A3A3A3] pl-6">
                      Atualizar automaticamente todos os produtos cadastrados com o nome antigo "<strong>{originalName}</strong>" para "<strong>{editingCategory.name}</strong>".
                    </p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#262626]">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2.5 rounded-xl bg-[#0B0B0B] text-xs font-bold text-[#A3A3A3] hover:text-white border border-[#262626]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F0D77B] text-black text-xs font-black uppercase tracking-wider hover:opacity-95 shadow-lg shadow-[#D4AF37]/20 transition-all cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>{isSaving ? 'Salvando...' : 'Salvar Categoria'}</span>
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
