import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Product, CartItem, Coupon, CustomerAddress } from '../types';
import { useToast } from './ToastContext';

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, selectedSize?: string, quantity?: number) => void;
  removeFromCart: (productId: string, selectedSize: string) => void;
  updateQuantity: (productId: string, selectedSize: string, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string, availableCoupons: Coupon[]) => boolean;
  removeCoupon: () => void;
  deliveryAddress: CustomerAddress;
  setDeliveryAddress: React.Dispatch<React.SetStateAction<CustomerAddress>>;
  fetchAddressByCep: (cep: string) => Promise<boolean>;
  isLoadingCep: boolean;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  totalItemsCount: number;
  freeShippingThreshold: number;
  setFreeShippingThreshold: (val: number) => void;
}

const defaultAddress: CustomerAddress = {
  fullName: '',
  phone: '',
  cep: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  state: ''
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useToast();
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('rafa_drops_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(() => {
    try {
      const saved = localStorage.getItem('rafa_drops_coupon');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [deliveryAddress, setDeliveryAddress] = useState<CustomerAddress>(() => {
    try {
      const saved = localStorage.getItem('rafa_drops_address');
      return saved ? JSON.parse(saved) : defaultAddress;
    } catch {
      return defaultAddress;
    }
  });

  const [isLoadingCep, setIsLoadingCep] = useState(false);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(299.00);

  // Save cart to local storage
  useEffect(() => {
    try {
      localStorage.setItem('rafa_drops_cart', JSON.stringify(items));
    } catch (e) {
      console.warn('Could not save cart:', e);
    }
  }, [items]);

  // Save address to local storage
  useEffect(() => {
    try {
      localStorage.setItem('rafa_drops_address', JSON.stringify(deliveryAddress));
    } catch (e) {
      console.warn('Could not save address:', e);
    }
  }, [deliveryAddress]);

  // Save coupon to local storage
  useEffect(() => {
    try {
      if (appliedCoupon) {
        localStorage.setItem('rafa_drops_coupon', JSON.stringify(appliedCoupon));
      } else {
        localStorage.removeItem('rafa_drops_coupon');
      }
    } catch (e) {
      console.warn('Could not save coupon:', e);
    }
  }, [appliedCoupon]);

  const addToCart = (product: Product, selectedSize?: string, quantity = 1) => {
    const sizeToUse = selectedSize || (product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'Único');

    if (product.stock <= 0) {
      showToast('Produto Esgotado', `${product.name} não possui estoque no momento.`, 'warning');
      return;
    }

    const existingIndex = items.findIndex(
      (item) => item.product.id === product.id && item.selectedSize === sizeToUse
    );

    if (existingIndex > -1) {
      const currentQty = items[existingIndex].quantity;
      const newQty = Math.min(currentQty + quantity, product.stock);

      if (newQty === currentQty && currentQty >= product.stock) {
        showToast('Limite de estoque atingido', `Apenas ${product.stock} unidades disponíveis.`, 'warning');
        return;
      }

      const updated = [...items];
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: newQty
      };
      setItems(updated);
      showToast('Quantidade atualizada no carrinho', `${product.name} (${sizeToUse}) x${newQty}`, 'success');
    } else {
      setItems([...items, { product, quantity, selectedSize: sizeToUse }]);
      showToast('Adicionado ao carrinho!', `${product.name} (${sizeToUse}) adicionado.`, 'success');
    }

    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string, selectedSize: string) => {
    setItems((prev) => prev.filter((item) => !(item.product.id === productId && item.selectedSize === selectedSize)));
    showToast('Item removido', 'O item foi removido do seu carrinho.', 'info');
  };

  const updateQuantity = (productId: string, selectedSize: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, selectedSize);
      return;
    }

    const existing = items.find(
      (item) => item.product.id === productId && item.selectedSize === selectedSize
    );

    if (!existing) return;

    const clampedQty = Math.min(quantity, existing.product.stock);
    if (quantity > existing.product.stock) {
      showToast('Estoque máximo atingido', `Máximo de ${existing.product.stock} peças disponíveis.`, 'warning');
    }

    setItems((prev) =>
      prev.map((item) => {
        if (item.product.id === productId && item.selectedSize === selectedSize) {
          return { ...item, quantity: clampedQty };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
  };

  // ViaCEP integration
  const fetchAddressByCep = async (cepRaw: string): Promise<boolean> => {
    const cleanCep = cepRaw.replace(/\D/g, '');
    if (cleanCep.length !== 8) {
      showToast('CEP Inválido', 'Digite um CEP com 8 dígitos.', 'error');
      return false;
    }

    setIsLoadingCep(true);
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const data = await response.json();

      if (data.erro) {
        showToast('CEP não encontrado', 'Verifique o número informado.', 'error');
        return false;
      }

      setDeliveryAddress((prev) => ({
        ...prev,
        cep: cleanCep.replace(/(\d{5})(\d{3})/, '$1-$2'),
        street: data.logradouro || '',
        neighborhood: data.bairro || '',
        city: data.localidade || '',
        state: data.uf || ''
      }));

      showToast('Endereço carregado!', `${data.localidade} - ${data.uf}`, 'success');
      return true;
    } catch (err) {
      showToast('Erro ao buscar CEP', 'Preencha os campos manualmente.', 'warning');
      return false;
    } finally {
      setIsLoadingCep(false);
    }
  };

  const applyCoupon = (code: string, availableCoupons: Coupon[]): boolean => {
    const formattedCode = code.trim().toUpperCase();
    const found = availableCoupons.find(
      (c) => c.code.toUpperCase() === formattedCode && c.active
    );

    if (!found) {
      showToast('Cupom inválido', 'O cupom digitado não existe ou expirou.', 'error');
      return false;
    }

    if (found.maxUses && found.usedCount >= found.maxUses) {
      showToast('Cupom esgotado', 'Este cupom atingiu o limite máximo de utilizações.', 'warning');
      return false;
    }

    if (found.validUntil) {
      const expiry = new Date(found.validUntil);
      const today = new Date();
      if (today > expiry) {
        showToast('Cupom expirado', 'Este cupom já expirou.', 'warning');
        return false;
      }
    }

    setAppliedCoupon(found);
    showToast(
      'Cupom Aplicado!',
      found.type === 'percentage'
        ? `Desconto de ${found.value}% concedido!`
        : `Desconto de R$ ${found.value.toFixed(2)} concedido!`,
      'success'
    );
    return true;
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showToast('Cupom removido', 'O cupom de desconto foi retirado.', 'info');
  };

  // Calculations
  const subtotal = useMemo(() => {
    return items.reduce((acc, item) => {
      const price = item.product.promoPrice ?? item.product.price;
      return acc + price * item.quantity;
    }, 0);
  }, [items]);

  const discount = useMemo(() => {
    if (!appliedCoupon || subtotal === 0) return 0;
    if (appliedCoupon.minOrderValue && subtotal < appliedCoupon.minOrderValue) return 0;

    if (appliedCoupon.type === 'percentage') {
      return (subtotal * appliedCoupon.value) / 100;
    }
    return Math.min(appliedCoupon.value, subtotal);
  }, [appliedCoupon, subtotal]);

  const shippingFee = useMemo(() => {
    if (items.length === 0) return 0;
    if (subtotal >= freeShippingThreshold) return 0;
    // Standard flat shipping fee if below threshold
    return deliveryAddress.cep ? 25.00 : 0;
  }, [items.length, subtotal, freeShippingThreshold, deliveryAddress.cep]);

  const total = useMemo(() => {
    return Math.max(0, subtotal - discount + shippingFee);
  }, [subtotal, discount, shippingFee]);

  const totalItemsCount = useMemo(() => {
    return items.reduce((acc, item) => acc + item.quantity, 0);
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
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
        totalItemsCount,
        freeShippingThreshold,
        setFreeShippingThreshold
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
