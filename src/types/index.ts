export interface Category {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  type?: 'clothing' | 'shoes' | 'accessories' | 'general';
  order?: number;
  active: boolean;
  createdAt?: any;
  updatedAt?: any;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  promoPrice?: number | null;
  category: string;
  stock: number;
  active: boolean;
  featured: boolean;
  images: string[];
  sizes: string[];
  badge?: string; // 'LANÇAMENTO' | 'DESTAQUE' | 'DROP EXCLUSIVO' | 'ÚLTIMAS PEÇAS'
  createdAt?: any;
  updatedAt?: any;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  ctaText: string;
  ctaLink: string;
  order: number;
  active: boolean;
  createdAt?: any;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number; // e.g. 10 for 10% or 50 for R$50
  minOrderValue?: number;
  minPurchase?: number;
  maxUses?: number | null;
  usedCount: number;
  validUntil?: string | null; // YYYY-MM-DD
  expiresAt?: string | null;
  active: boolean;
  createdAt?: any;
}

export interface StoreSettings {
  storeName: string;
  slogan: string;
  email: string;
  phone: string;
  whatsapp: string; // 48998329528
  instagram: string;
  tiktok: string;
  facebook: string;
  youtube: string;
  address: string;
  freeShippingThreshold: number;
  defaultWhatsappMessage: string;
  bannerAnnouncement?: string;

  // Hero & Topbar Customization
  heroBadgeText?: string;
  heroDefaultSubtitle?: string;
  heroCtaText?: string;

  // Showcase Section
  showcaseBadge?: string;
  showcaseTitle?: string;
  showcaseSubtitle?: string;

  // About Section (Manifesto)
  aboutBadge?: string;
  aboutTitle?: string;
  aboutSubtitle?: string;
  aboutStory?: string;
  aboutImageUrl?: string;
  aboutBadgeTag?: string;
  aboutPillar1Title?: string;
  aboutPillar1Desc?: string;
  aboutPillar2Title?: string;
  aboutPillar2Desc?: string;
  aboutPillar3Title?: string;
  aboutPillar3Desc?: string;
  aboutPillar4Title?: string;
  aboutPillar4Desc?: string;

  // Contact Section
  contactBadge?: string;
  contactTitle?: string;
  contactSubtitle?: string;
  contactWorkingHours?: string;
  contactResponseTime?: string;

  // Footer & Value Props
  benefit1Title?: string;
  benefit1Desc?: string;
  benefit2Title?: string;
  benefit2Desc?: string;
  benefit3Title?: string;
  benefit3Desc?: string;
  footerCopyright?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
}

export interface CustomerAddress {
  fullName: string;
  phone: string;
  cep: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
}

export interface Order {
  id?: string;
  orderNumber: string;
  customer: CustomerAddress;
  items: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    size: string;
    image: string;
  }[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  shippingFee: number;
  total: number;
  paymentMethod: string;
  notes?: string;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled' | 'pendente' | 'pago' | 'em_separacao' | 'enviado' | 'entregue' | 'cancelado';
  createdAt?: any;
}

export interface POSSale {
  id?: string;
  saleNumber: string;
  items: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    size?: string;
  }[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: 'pix' | 'dinheiro' | 'credito' | 'debito';
  customerName?: string;
  notes?: string;
  createdAt?: any;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}
