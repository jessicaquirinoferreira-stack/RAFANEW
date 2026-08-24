import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { createOrder, incrementCouponUsage } from '../../firebase/dbService';
import confetti from 'canvas-confetti';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  Ticket,
  Truck,
  ArrowRight,
  ShieldCheck,
  Send,
  Loader2,
  CheckCircle2,
  CreditCard,
  QrCode
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const CartDrawer: React.FC = () => {
  const {
    items,
    removeFromCart,
    updateQuantity,
    clearCart,
    isCartOpen,
    setIsCartOpen,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    deliveryAddress,
    setDeliveryAddress,
    fetchAddressByCep,
    isLoadingCep,
    subtotal,
    discount,
    shippingFee,
    total,
    freeShippingThreshold
  } = useCart();

  const { coupons, settings } = useStore();
  const { showToast } = useToast();

  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'PIX' | 'Cartão de Crédito' | 'Boleto'>('PIX');
  const [orderNotes, setOrderNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  if (!isCartOpen) return null;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCodeInput.trim()) return;
    const ok = applyCoupon(couponCodeInput, coupons);
    if (ok) {
      setCouponCodeInput('');
    }
  };

  const handleCepChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setDeliveryAddress((prev) => ({ ...prev, cep: val }));
    const clean = val.replace(/\D/g, '');
    if (clean.length === 8) {
      await fetchAddressByCep(clean);
    }
  };

  const validateDeliveryForm = () => {
    if (!deliveryAddress.fullName.trim()) {
      showToast('Nome obrigatório', 'Por favor, informe seu nome completo.', 'error');
      return false;
    }
    if (!deliveryAddress.phone.trim() || deliveryAddress.phone.replace(/\D/g, '').length < 10) {
      showToast('Telefone obrigatório', 'Por favor, informe seu WhatsApp/telefone com DDD.', 'error');
      return false;
    }
    if (!deliveryAddress.cep.trim() || deliveryAddress.cep.replace(/\D/g, '').length !== 8) {
      showToast('CEP obrigatório', 'Por favor, informe um CEP válido com 8 dígitos.', 'error');
      return false;
    }
    if (!deliveryAddress.street.trim()) {
      showToast('Rua obrigatória', 'Por favor, informe o logradouro/rua.', 'error');
      return false;
    }
    if (!deliveryAddress.number.trim()) {
      showToast('Número obrigatório', 'Por favor, informe o número da residência.', 'error');
      return false;
    }
    if (!deliveryAddress.neighborhood.trim() || !deliveryAddress.city.trim() || !deliveryAddress.state.trim()) {
      showToast('Endereço incompleto', 'Preencha bairro, cidade e estado.', 'error');
      return false;
    }
    return true;
  };

  const handleFinalizeOrder = async () => {
    if (items.length === 0) return;
    if (!validateDeliveryForm()) {
      setIsCheckingOut(true);
      return;
    }

    setIsSubmitting(true);
    const orderNumber = `RD-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      // 1. Prepare Order Object for Firestore
      const newOrder = {
        orderNumber,
        customer: deliveryAddress,
        items: items.map((i) => ({
          productId: i.product.id,
          name: i.product.name,
          price: i.product.promoPrice ?? i.product.price,
          quantity: i.quantity,
          size: i.selectedSize,
          image: i.product.images?.[0] || ''
        })),
        subtotal,
        discount,
        couponCode: appliedCoupon?.code || '',
        shippingFee,
        total,
        paymentMethod,
        notes: orderNotes,
        status: 'pendente' as const
      };

      // 2. Save in Firestore in real-time
      await createOrder(newOrder);

      // 3. Increment coupon usage if used
      if (appliedCoupon && appliedCoupon.id && !appliedCoupon.id.startsWith('init-')) {
        await incrementCouponUsage(appliedCoupon.id);
      }

      // 4. Trigger celebration confetti
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#D4AF37', '#F0D77B', '#FFFFFF', '#C9A227']
        });
      } catch (err) {
        // ignore
      }

      // 5. Format professional WhatsApp message with complete order details
      const formattedItems = items
        .map(
          (i, idx) =>
            `${idx + 1}. *${i.product.name}*\n   • Tamanho/Numeração: *${i.selectedSize}*\n   • Quantidade: *${i.quantity}x*\n   • Preço: R$ ${((i.product.promoPrice ?? i.product.price) * i.quantity).toFixed(2).replace('.', ',')}`
        )
        .join('\n\n');

      const message =
        `*🦅 RAFA DROPS — PEDIDO #${orderNumber}*\n` +
        `_Dropping Quality — Streetwear Autêntico_\n\n` +
        `*👤 DADOS DO CLIENTE:*\n` +
        `• Nome: *${deliveryAddress.fullName}*\n` +
        `• WhatsApp: *${deliveryAddress.phone}*\n\n` +
        `*📍 ENDEREÇO DE ENTREGA:*\n` +
        `• CEP: ${deliveryAddress.cep}\n` +
        `• Endereço: ${deliveryAddress.street}, Nº ${deliveryAddress.number}\n` +
        (deliveryAddress.complement ? `• Complemento: ${deliveryAddress.complement}\n` : '') +
        `• Bairro: ${deliveryAddress.neighborhood}\n` +
        `• Cidade/UF: ${deliveryAddress.city} - ${deliveryAddress.state}\n\n` +
        `*🛍️ ITENS DO PEDIDO (${items.length}):*\n${formattedItems}\n\n` +
        `*💰 RESUMO FINANCEIRO:*\n` +
        `• Subtotal dos Produtos: R$ ${subtotal.toFixed(2).replace('.', ',')}\n` +
        (discount > 0 ? `• Cupom Aplicado (${appliedCoupon?.code}): -R$ ${discount.toFixed(2).replace('.', ',')}\n` : '') +
        `• Frete de Envio: ${shippingFee > 0 ? `R$ ${shippingFee.toFixed(2).replace('.', ',')}` : (deliveryAddress.cep ? 'R$ 25,00' : 'A combinar')}\n` +
        `• *VALOR TOTAL: R$ ${total.toFixed(2).replace('.', ',')}*\n\n` +
        `*💳 FORMA DE PAGAMENTO:* *${paymentMethod}*\n` +
        (orderNotes ? `*📝 Observações:* ${orderNotes}\n\n` : '\n') +
        `Olá! Acabei de gerar meu pedido pelo site e gostaria de confirmar o pagamento e envio.`;

      // 6. Target WhatsApp: +5548998329528
      const targetWhatsApp = '5548998329528';
      const waUrl = `https://wa.me/${targetWhatsApp}?text=${encodeURIComponent(message)}`;

      showToast('Pedido Gerado com Sucesso!', 'Enviando resumo para o WhatsApp Rafa Drops (+55 48 99832-9528)...', 'success');

      setTimeout(() => {
        const link = document.createElement('a');
        link.href = waUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        clearCart();
        setIsCartOpen(false);
        setIsCheckingOut(false);
      }, 700);
    } catch (err: any) {
      console.error('Order creation error:', err);
      showToast('Erro ao processar', 'Tente novamente ou chame no WhatsApp.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsCartOpen(false)}
          className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        />

        <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-screen max-w-md sm:max-w-lg bg-[#0F0F0F] border-l border-[#D4AF37]/30 text-[#E5E5E5] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="p-6 border-b border-[#1F1F1F] flex items-center justify-between bg-[#141414]">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-[#0B0B0B] border border-[#D4AF37]/40 text-[#D4AF37]">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-black tracking-wider uppercase text-white">
                    Sua Sacola Rafa Drops
                  </h2>
                  <p className="text-xs text-[#A3A3A3]">
                    {items.length} {items.length === 1 ? 'item selecionado' : 'itens selecionados'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsCartOpen(false)}
                className="p-2 rounded-xl bg-[#0B0B0B] text-[#A3A3A3] hover:text-white hover:border-[#D4AF37]/40 border border-transparent transition-all"
                title="Fechar Carrinho"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {items.length === 0 ? (
                <div className="py-16 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[#141414] border border-[#D4AF37]/30 flex items-center justify-center mx-auto text-[#D4AF37]">
                    <ShoppingBag className="w-8 h-8 opacity-60" />
                  </div>
                  <h3 className="text-lg font-bold text-white uppercase tracking-wider">
                    Sua sacola está vazia
                  </h3>
                  <p className="text-xs text-[#A3A3A3] max-w-xs mx-auto">
                    Explore nossos lançamentos exclusivos e adicione peças ao seu pedido.
                  </p>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="px-6 py-3 rounded-xl bg-[#D4AF37] text-black text-xs font-black uppercase tracking-widest hover:bg-[#F0D77B] transition-colors"
                  >
                    Ver Coleção
                  </button>
                </div>
              ) : (
                <>
                  {/* Cart Items List */}
                  <div className="space-y-3.5">
                    {items.map((item) => {
                      const itemPrice = item.product.promoPrice ?? item.product.price;
                      return (
                        <div
                          key={`${item.product.id}-${item.selectedSize}`}
                          className="flex gap-3.5 p-3.5 rounded-2xl bg-[#141414] border border-[#262626] relative"
                        >
                          <img
                            src={item.product.images?.[0] || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=300&q=80'}
                            alt={item.product.name}
                            className="w-20 h-24 rounded-xl object-cover bg-[#0B0B0B] shrink-0 border border-[#262626]"
                          />

                          <div className="flex-1 flex flex-col justify-between min-w-0">
                            <div>
                              <div className="flex justify-between items-start gap-2">
                                <h4 className="text-xs font-bold text-white uppercase tracking-wide truncate">
                                  {item.product.name}
                                </h4>
                                <button
                                  onClick={() => removeFromCart(item.product.id, item.selectedSize)}
                                  className="text-[#737373] hover:text-red-400 transition-colors p-1"
                                  title="Remover produto"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <span className="inline-block mt-0.5 px-2 py-0.5 rounded bg-[#1F1F1F] text-[10px] font-bold text-[#D4AF37] border border-[#D4AF37]/20">
                                Tam: {item.selectedSize}
                              </span>
                            </div>

                            <div className="flex items-center justify-between pt-2">
                              {/* Quantity Controls */}
                              <div className="flex items-center bg-[#0B0B0B] border border-[#262626] rounded-lg">
                                <button
                                  onClick={() => updateQuantity(item.product.id, item.selectedSize, item.quantity - 1)}
                                  className="p-1 text-[#A3A3A3] hover:text-white"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="px-2 text-xs font-bold text-white">
                                  {item.quantity}
                                </span>
                                <button
                                  onClick={() => updateQuantity(item.product.id, item.selectedSize, item.quantity + 1)}
                                  className="p-1 text-[#A3A3A3] hover:text-white"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              {/* Price */}
                              <div className="text-right">
                                <span className="text-xs font-black text-[#D4AF37]">
                                  R$ {(itemPrice * item.quantity).toFixed(2).replace('.', ',')}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Coupon Code Section */}
                  <div className="p-4 rounded-2xl bg-[#141414] border border-[#262626]">
                    <div className="flex items-center gap-2 mb-2">
                      <Ticket className="w-4 h-4 text-[#D4AF37]" />
                      <span className="text-xs font-bold uppercase tracking-wider text-white">
                        Cupom de Desconto
                      </span>
                    </div>

                    {appliedCoupon ? (
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#0B0B0B] border border-[#D4AF37]/50">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-[#F0D77B]">{appliedCoupon.code}</span>
                          <span className="text-[10px] text-[#A3A3A3]">
                            ({appliedCoupon.type === 'percentage' ? `${appliedCoupon.value}% OFF` : `R$ ${appliedCoupon.value} OFF`})
                          </span>
                        </div>
                        <button
                          onClick={removeCoupon}
                          className="text-xs text-red-400 hover:text-red-300 font-bold"
                        >
                          Remover
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleApplyCoupon} className="flex gap-2">
                        <input
                          type="text"
                          value={couponCodeInput}
                          onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
                          placeholder="Ex: RAFA10"
                          className="flex-1 bg-[#0B0B0B] border border-[#262626] rounded-xl px-3 py-2 text-xs text-white uppercase focus:outline-none focus:border-[#D4AF37]"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-[#1F1F1F] hover:bg-[#D4AF37] hover:text-black text-xs font-bold uppercase tracking-wider transition-all"
                        >
                          Aplicar
                        </button>
                      </form>
                    )}
                  </div>

                  {/* Mandatory Delivery Form */}
                  <div className="p-4 rounded-2xl bg-[#141414] border border-[#262626] space-y-3.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                        Endereço de Entrega (Obrigatório)
                      </h4>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <div>
                        <label className="text-[10px] font-bold text-[#A3A3A3] uppercase block mb-1">
                          Nome Completo *
                        </label>
                        <input
                          type="text"
                          required
                          value={deliveryAddress.fullName}
                          onChange={(e) => setDeliveryAddress({ ...deliveryAddress, fullName: e.target.value })}
                          placeholder="Seu nome e sobrenome"
                          className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-[#A3A3A3] uppercase block mb-1">
                          Telefone / WhatsApp com DDD *
                        </label>
                        <input
                          type="tel"
                          required
                          value={deliveryAddress.phone}
                          onChange={(e) => setDeliveryAddress({ ...deliveryAddress, phone: e.target.value })}
                          placeholder="(00) 00000-0000"
                          className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>

                      {/* CEP with auto-complete */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-[#A3A3A3] uppercase block mb-1 flex items-center justify-between">
                            <span>CEP *</span>
                            {isLoadingCep && <Loader2 className="w-3 h-3 text-[#D4AF37] animate-spin" />}
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={9}
                            value={deliveryAddress.cep}
                            onChange={handleCepChange}
                            placeholder="00000-000"
                            className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-[#A3A3A3] uppercase block mb-1">
                            Bairro *
                          </label>
                          <input
                            type="text"
                            required
                            value={deliveryAddress.neighborhood}
                            onChange={(e) => setDeliveryAddress({ ...deliveryAddress, neighborhood: e.target.value })}
                            placeholder="Seu bairro"
                            className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div className="col-span-2">
                          <label className="text-[10px] font-bold text-[#A3A3A3] uppercase block mb-1">
                            Logradouro / Rua *
                          </label>
                          <input
                            type="text"
                            required
                            value={deliveryAddress.street}
                            onChange={(e) => setDeliveryAddress({ ...deliveryAddress, street: e.target.value })}
                            placeholder="Rua, Avenida, Alameda..."
                            className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-[#A3A3A3] uppercase block mb-1">
                            Número *
                          </label>
                          <input
                            type="text"
                            required
                            value={deliveryAddress.number}
                            onChange={(e) => setDeliveryAddress({ ...deliveryAddress, number: e.target.value })}
                            placeholder="Nº"
                            className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-[#A3A3A3] uppercase block mb-1">
                            Cidade *
                          </label>
                          <input
                            type="text"
                            required
                            value={deliveryAddress.city}
                            onChange={(e) => setDeliveryAddress({ ...deliveryAddress, city: e.target.value })}
                            placeholder="Cidade"
                            className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-[#A3A3A3] uppercase block mb-1">
                            Estado (UF) *
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={2}
                            value={deliveryAddress.state}
                            onChange={(e) => setDeliveryAddress({ ...deliveryAddress, state: e.target.value.toUpperCase() })}
                            placeholder="SC, SP, RJ..."
                            className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-[#A3A3A3] uppercase block mb-1">
                          Complemento (Opcional)
                        </label>
                        <input
                          type="text"
                          value={deliveryAddress.complement || ''}
                          onChange={(e) => setDeliveryAddress({ ...deliveryAddress, complement: e.target.value })}
                          placeholder="Apto 102, Bloco B, Casa dos fundos..."
                          className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Payment Method Selector */}
                  <div className="p-4 rounded-2xl bg-[#141414] border border-[#262626] space-y-2.5">
                    <span className="text-xs font-black uppercase tracking-wider text-white">
                      Forma de Pagamento Preferida
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {(['PIX', 'Cartão de Crédito', 'Boleto'] as const).map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`py-2 px-2 rounded-xl text-[11px] font-bold tracking-wider flex flex-col items-center justify-center gap-1 border transition-all ${
                            paymentMethod === method
                              ? 'bg-[#D4AF37] text-black border-[#D4AF37] shadow-md shadow-[#D4AF37]/30'
                              : 'bg-[#0B0B0B] text-[#A3A3A3] border-[#262626] hover:border-[#D4AF37]/40'
                          }`}
                        >
                          {method === 'PIX' && <QrCode className="w-3.5 h-3.5" />}
                          {method === 'Cartão de Crédito' && <CreditCard className="w-3.5 h-3.5" />}
                          {method === 'Boleto' && <Ticket className="w-3.5 h-3.5" />}
                          <span>{method}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Notes Field */}
                  <div className="p-4 rounded-2xl bg-[#141414] border border-[#262626]">
                    <label className="text-[10px] font-bold text-[#A3A3A3] uppercase block mb-1">
                      Observações para o pedido (Opcional)
                    </label>
                    <textarea
                      rows={2}
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder="Ex: Deixar na portaria ou preferência de horário..."
                      className="w-full bg-[#0B0B0B] border border-[#262626] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </>
              )}

            </div>

            {/* Footer Summary & Checkout */}
            {items.length > 0 && (
              <div className="p-6 bg-[#141414] border-t border-[#1F1F1F] space-y-4">
                
                {/* Financial Summary */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#A3A3A3]">
                    <span>Subtotal</span>
                    <span>R$ {subtotal.toFixed(2).replace('.', ',')}</span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-[#F0D77B] font-bold">
                      <span>Desconto ({appliedCoupon?.code})</span>
                      <span>-R$ {discount.toFixed(2).replace('.', ',')}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-[#A3A3A3]">
                    <span>Frete (Envio)</span>
                    <span className="text-white font-medium">
                      {shippingFee > 0 ? `R$ ${shippingFee.toFixed(2).replace('.', ',')}` : (deliveryAddress.cep ? 'R$ 25,00' : 'A calcular')}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-[#262626] flex justify-between items-baseline text-white">
                    <span className="font-black uppercase tracking-wider text-sm">Total do Pedido</span>
                    <span className="text-xl font-black text-[#D4AF37] font-['Outfit',sans-serif]">
                      R$ {total.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                </div>

                {/* Finalize Button */}
                <button
                  onClick={handleFinalizeOrder}
                  disabled={isSubmitting}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F0D77B] to-[#C9A227] text-black font-black text-sm tracking-[0.2em] uppercase gold-glow-button flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
                  id="btn-checkout-whatsapp"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-black" />
                      <span>PROCESSANDO PEDIDO...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 text-black" />
                      <span>FINALIZAR PEDIDO NO WHATSAPP</span>
                    </>
                  )}
                </button>

                <p className="text-[10px] text-center text-[#737373]">
                  Ao finalizar, seu pedido será registrado e formatado automaticamente para o WhatsApp da loja: <strong className="text-[#E5E5E5]">(48) 99832-9528</strong>
                </p>
              </div>
            )}

          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};
