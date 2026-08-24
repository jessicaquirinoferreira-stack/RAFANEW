import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { Product, POSSale } from '../../types';
import { createPOSSale } from '../../firebase/dbService';
import {
  CreditCard,
  QrCode,
  DollarSign,
  Search,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  Receipt,
  Ticket,
  User,
  ShoppingBag,
  Sparkles,
  Printer
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CartSaleItem {
  product: Product;
  quantity: number;
  size: string;
}

export const AdminPOS: React.FC = () => {
  const { products, posSales, coupons } = useStore();
  const { showToast } = useToast();

  const [searchProduct, setSearchProduct] = useState('');
  const [cartItems, setCartItems] = useState<CartSaleItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [couponCode, setCouponCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<POSSale['paymentMethod']>('pix');
  const [notes, setNotes] = useState('');
  const [completedSale, setCompletedSale] = useState<POSSale | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Available products matching query
  const filteredProducts = useMemo(() => {
    if (!searchProduct.trim()) return products.filter((p) => p.active && p.stock > 0).slice(0, 12);
    const q = searchProduct.toLowerCase().trim();
    return products.filter(
      (p) =>
        p.active &&
        p.stock > 0 &&
        (p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
    );
  }, [products, searchProduct]);

  const handleAddToCart = (product: Product, size?: string) => {
    const chosenSize = size || (product.sizes?.[0] || 'Único');

    setCartItems((prev) => {
      const existing = prev.find(
        (i) => i.product.id === product.id && i.size === chosenSize
      );
      if (existing) {
        if (existing.quantity >= product.stock) {
          showToast('Estoque máximo', `Apenas ${product.stock} peças disponíveis.`, 'warning');
          return prev;
        }
        return prev.map((i) =>
          i.product.id === product.id && i.size === chosenSize
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }
      return [...prev, { product, quantity: 1, size: chosenSize }];
    });
  };

  const handleUpdateQuantity = (productId: string, size: string, quantity: number) => {
    if (quantity <= 0) {
      setCartItems((prev) => prev.filter((i) => !(i.product.id === productId && i.size === size)));
      return;
    }
    setCartItems((prev) =>
      prev.map((i) =>
        i.product.id === productId && i.size === size
          ? { ...i, quantity: Math.min(quantity, i.product.stock) }
          : i
      )
    );
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    const found = coupons.find(
      (c) => c.code.toUpperCase() === couponCode.trim().toUpperCase() && c.active
    );

    if (!found) {
      showToast('Cupom inválido', 'Não encontramos este cupom.', 'error');
      return;
    }

    if (found.type === 'percentage') {
      const sub = cartItems.reduce(
        (acc, i) => acc + (i.product.promoPrice ?? i.product.price) * i.quantity,
        0
      );
      const disc = (sub * found.value) / 100;
      setDiscountValue(disc);
    } else {
      setDiscountValue(found.value);
    }

    showToast('Cupom Aplicado no Caixa', `${found.code} ativado!`, 'success');
  };

  const subtotal = useMemo(() => {
    return cartItems.reduce(
      (acc, i) => acc + (i.product.promoPrice ?? i.product.price) * i.quantity,
      0
    );
  }, [cartItems]);

  const total = Math.max(0, subtotal - discountValue);

  const handleFinalizeSale = async () => {
    if (cartItems.length === 0) {
      showToast('Carrinho vazio', 'Adicione pelo menos um item à venda.', 'warning');
      return;
    }

    setIsProcessing(true);
    const saleNumber = `PDV-${Math.floor(10000 + Math.random() * 90000)}`;

    try {
      const newSale: Omit<POSSale, 'id'> = {
        saleNumber,
        items: cartItems.map((i) => ({
          productId: i.product.id,
          name: i.product.name,
          price: i.product.promoPrice ?? i.product.price,
          quantity: i.quantity,
          size: i.size
        })),
        subtotal,
        discount: discountValue,
        total,
        paymentMethod,
        customerName: customerName.trim() || 'Cliente Balcão',
        notes
      };

      await createPOSSale(newSale);

      setCompletedSale(newSale);
      showToast('Venda Finalizada!', `Estoque atualizado e venda #${saleNumber} registrada.`, 'success');
      
      // Reset form
      setCartItems([]);
      setDiscountValue(0);
      setCouponCode('');
      setCustomerName('');
      setNotes('');
    } catch (err: any) {
      console.error('POS Sale Error:', err);
      showToast('Erro ao processar venda', err.message, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black uppercase text-white tracking-wider flex items-center gap-2">
            <Receipt className="w-5 h-5 text-[#D4AF37]" />
            Ponto de Venda (PDV Rápido / Caixa)
          </h2>
          <p className="text-xs text-[#A3A3A3]">
            Registre vendas de balcão e eventos com baixa automática imediata no estoque
          </p>
        </div>
      </div>

      {/* POS Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Product Catalog & Fast Picker (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Search bar */}
          <div className="flex items-center bg-[#141414] border border-[#262626] rounded-xl px-4 py-3">
            <Search className="w-4 h-4 text-[#D4AF37] mr-2" />
            <input
              type="text"
              value={searchProduct}
              onChange={(e) => setSearchProduct(e.target.value)}
              placeholder="Pesquise peça pelo nome, código ou categoria..."
              className="bg-transparent text-xs text-white focus:outline-none w-full"
            />
          </div>

          {/* Product Grid for Fast Add */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 max-h-[600px] overflow-y-auto p-1">
            {filteredProducts.map((prod) => {
              const price = prod.promoPrice ?? prod.price;
              return (
                <div
                  key={prod.id}
                  onClick={() => handleAddToCart(prod)}
                  className="p-3 rounded-2xl bg-[#141414] border border-[#262626] hover:border-[#D4AF37]/60 cursor-pointer transition-all flex flex-col justify-between group shadow-md"
                >
                  <div className="relative aspect-square rounded-xl overflow-hidden bg-[#0B0B0B] mb-2">
                    <img
                      src={prod.images?.[0] || ''}
                      alt={prod.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/80 text-[#D4AF37] text-[9px] font-bold">
                      Estq: {prod.stock}
                    </span>
                  </div>

                  <div>
                    <h5 className="text-xs font-bold text-white truncate" title={prod.name}>
                      {prod.name}
                    </h5>
                    <span className="text-xs font-black text-[#D4AF37] font-['Outfit',sans-serif]">
                      R$ {price.toFixed(2).replace('.', ',')}
                    </span>
                  </div>

                  {/* Size quick click */}
                  {prod.sizes && prod.sizes.length > 1 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {prod.sizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddToCart(prod, sz);
                          }}
                          className="px-1.5 py-0.5 bg-[#0B0B0B] hover:bg-[#D4AF37] hover:text-black text-[9px] font-bold text-[#A3A3A3] rounded border border-[#262626]"
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Cashier Register & Summary (5 cols) */}
        <div className="lg:col-span-5 rounded-3xl bg-[#141414] border border-[#D4AF37]/30 p-6 flex flex-col justify-between shadow-2xl space-y-6">
          
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#262626] pb-3">
              <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-[#D4AF37]" />
                Itens da Venda
              </h3>
              <span className="text-xs text-[#D4AF37] font-bold">
                {cartItems.length} {cartItems.length === 1 ? 'item' : 'itens'}
              </span>
            </div>

            {/* Customer Identification */}
            <div>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nome do cliente (opcional)"
                className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            {/* Selected Items List */}
            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {cartItems.length === 0 ? (
                <div className="py-12 text-center text-xs text-[#737373]">
                  Nenhum produto adicionado. Clique nos itens ao lado para adicionar ao caixa.
                </div>
              ) : (
                cartItems.map((item) => {
                  const itemPrice = item.product.promoPrice ?? item.product.price;
                  return (
                    <div
                      key={`${item.product.id}-${item.size}`}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#0B0B0B] border border-[#262626] text-xs"
                    >
                      <div className="min-w-0 flex-1 pr-2">
                        <div className="font-bold text-white truncate">{item.product.name}</div>
                        <span className="text-[10px] text-[#A3A3A3]">
                          Tam: {item.size} • R$ {itemPrice.toFixed(2).replace('.', ',')}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center bg-[#141414] border border-[#262626] rounded-lg">
                          <button
                            onClick={() => handleUpdateQuantity(item.product.id, item.size, item.quantity - 1)}
                            className="px-1.5 py-0.5 text-[#A3A3A3] hover:text-white"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-1.5 font-bold text-white text-[11px]">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleUpdateQuantity(item.product.id, item.size, item.quantity + 1)}
                            className="px-1.5 py-0.5 text-[#A3A3A3] hover:text-white"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="font-black text-[#D4AF37] min-w-[60px] text-right">
                          R$ {(itemPrice * item.quantity).toFixed(2).replace('.', ',')}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Coupon & Discount in POS */}
            <div className="pt-2 border-t border-[#262626]">
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Cupom de Desconto"
                  className="flex-1 bg-[#0B0B0B] border border-[#262626] rounded-xl px-3 py-2 text-xs text-white uppercase focus:outline-none focus:border-[#D4AF37]"
                />
                <button
                  type="submit"
                  className="px-3 py-2 bg-[#1F1F1F] hover:bg-[#D4AF37] hover:text-black rounded-xl text-xs font-bold uppercase transition-all"
                >
                  Aplicar
                </button>
              </form>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#A3A3A3] block">
                Forma de Pagamento
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'pix', label: 'PIX', icon: QrCode },
                  { id: 'dinheiro', label: 'Dinheiro', icon: DollarSign },
                  { id: 'credito', label: 'Crédito', icon: CreditCard },
                  { id: 'debito', label: 'Débito', icon: CreditCard }
                ].map((m) => {
                  const Icon = m.icon;
                  const isSel = paymentMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id as any)}
                      className={`p-2 rounded-xl text-[10px] font-extrabold flex flex-col items-center gap-1 border transition-all ${
                        isSel
                          ? 'bg-[#D4AF37] text-black border-[#D4AF37]'
                          : 'bg-[#0B0B0B] text-[#A3A3A3] border-[#262626]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Bottom Totals & Register Button */}
          <div className="space-y-4 pt-4 border-t border-[#262626]">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#A3A3A3]">
                <span>Subtotal</span>
                <span>R$ {subtotal.toFixed(2).replace('.', ',')}</span>
              </div>
              {discountValue > 0 && (
                <div className="flex justify-between text-[#F0D77B] font-bold">
                  <span>Desconto</span>
                  <span>-R$ {discountValue.toFixed(2).replace('.', ',')}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-2 border-t border-[#262626]">
                <span className="font-black uppercase text-white">Total a Cobrar</span>
                <span className="text-2xl font-black text-[#D4AF37] font-['Outfit',sans-serif]">
                  R$ {total.toFixed(2).replace('.', ',')}
                </span>
              </div>
            </div>

            <button
              onClick={handleFinalizeSale}
              disabled={isProcessing || cartItems.length === 0}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F0D77B] to-[#C9A227] text-black font-black text-xs uppercase tracking-widest gold-glow-button flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              id="btn-pos-finalize"
            >
              <CheckCircle2 className="w-4 h-4 text-black" />
              <span>{isProcessing ? 'FINALIZANDO...' : 'FINALIZAR VENDA (BAIXAR ESTOQUE)'}</span>
            </button>
          </div>

        </div>

      </div>

      {/* POS Recent Sales History */}
      <div className="p-6 rounded-2xl bg-[#141414] border border-[#262626] space-y-4">
        <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
          <Receipt className="w-4 h-4 text-[#D4AF37]" />
          Histórico de Vendas no Caixa ({posSales.length})
        </h3>

        {posSales.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#737373]">
            Nenhuma venda presencial registrada ainda.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#E5E5E5]">
              <thead className="bg-[#0B0B0B] border-b border-[#262626] text-[#A3A3A3] uppercase text-[10px]">
                <tr>
                  <th className="py-3 px-4">Venda #</th>
                  <th className="py-3 px-4">Cliente</th>
                  <th className="py-3 px-4">Itens</th>
                  <th className="py-3 px-4">Pagamento</th>
                  <th className="py-3 px-4">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F1F1F]">
                {posSales.map((sale) => (
                  <tr key={sale.id || sale.saleNumber} className="hover:bg-[#1A1810]/40">
                    <td className="py-3 px-4 font-mono font-bold text-[#F0D77B]">
                      {sale.saleNumber}
                    </td>
                    <td className="py-3 px-4 text-white">
                      {sale.customerName || 'Cliente Balcão'}
                    </td>
                    <td className="py-3 px-4 text-[#A3A3A3]">
                      {sale.items?.length} itens ({sale.items?.map((i) => `${i.quantity}x ${i.name}`).join(', ')})
                    </td>
                    <td className="py-3 px-4 uppercase font-bold text-xs text-white">
                      {sale.paymentMethod}
                    </td>
                    <td className="py-3 px-4 font-black text-[#D4AF37]">
                      R$ {sale.total?.toFixed(2).replace('.', ',')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
