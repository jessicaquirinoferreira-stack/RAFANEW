import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  increment
} from 'firebase/firestore';
import { db, auth } from './config';
import { Product, Banner, Coupon, StoreSettings, Order, POSSale, Category } from '../types';

export const INITIAL_CATEGORIES: Omit<Category, 'id'>[] = [
  {
    name: 'Camisetas Oversized',
    description: 'Modelagens boxy, algodão pesado 260g e estampa silk puff',
    type: 'clothing',
    order: 1,
    active: true
  },
  {
    name: 'Hoodies & Moletons',
    description: 'Heavyweight 450g felpado, ilhós reforçados e capuz duplo',
    type: 'clothing',
    order: 2,
    active: true
  },
  {
    name: 'Calças Cargo',
    description: 'Ripstop impermeável, 8 bolsos táticos e fivelas magnéticas',
    type: 'clothing',
    order: 3,
    active: true
  },
  {
    name: 'Shorts & Bermudas',
    description: 'Sarja e tactel de alta densidade com caimento streetwear',
    type: 'clothing',
    order: 4,
    active: true
  },
  {
    name: 'Jaquetas & Casacos',
    description: 'Corta-vento, puffer e bomber com forro microperfurado',
    type: 'clothing',
    order: 5,
    active: true
  },
  {
    name: 'Sneakers & Tênis',
    description: 'Sneakers exclusivos, couro nobuck e numeração do 32 ao 45',
    type: 'shoes',
    order: 6,
    active: true
  },
  {
    name: 'Acessórios & Bonés',
    description: 'Bonés strapback, shoulder bags e correntes em aço cirúrgico',
    type: 'accessories',
    order: 7,
    active: true
  }
];

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'Rafa Drops',
  slogan: 'Dropping Quality — Streetwear Autêntico & Alta Performance',
  email: 'contato@rafadrops.com',
  phone: '(48) 99832-9528',
  whatsapp: '48998329528',
  instagram: 'rafadrops_oficial',
  tiktok: 'rafadrops',
  facebook: 'rafadropsoficial',
  youtube: 'rafadrops',
  address: 'Florianópolis, SC - Brasil (Envios para todo o Brasil)',
  freeShippingThreshold: 999999,
  defaultWhatsappMessage: 'Olá Rafa Drops! Gostaria de finalizar meu pedido pelo WhatsApp:',
  bannerAnnouncement: '🔥 NOVO DROP EXCLUSIVO LIBERADO | DROPPING QUALITY — STREETWEAR AUTÊNTICO',

  // Hero Section
  heroBadgeText: 'NOVA COLEÇÃO • STREETWEAR EXCLUSIVO',
  heroDefaultSubtitle: 'Vista a exclusividade. Peças limitadas com corte estruturado, alta gramatura e design inovador.',
  heroCtaText: 'EXPLORAR VITRINE',

  // Showcase Section
  showcaseBadge: 'DROP EXCLUSIVO • VITRINE OFICIAL',
  showcaseTitle: 'COLEÇÃO COMPLETA',
  showcaseSubtitle: 'Selecione suas peças, confira os detalhes e tamanhos e finalize seu pedido diretamente pelo WhatsApp.',

  // About Section (Manifesto)
  aboutBadge: 'MANIFESTO DA MARCA',
  aboutTitle: 'Qualidade que não se discute.',
  aboutSubtitle: 'Se veste.',
  aboutStory: 'A Rafa Drops nasceu da busca incessante pela autenticidade e perfeição estrutural no streetwear. Confeccionamos peças pesadas com acabamento primoroso, unindo modelagens boxy contemporâneas a materiais nobres e aviamentos de alta resistência.',
  aboutImageUrl: 'https://i.postimg.cc/QdKNw0wR/Chat-GPT-Image-24-08-2026-14-33-12.png',
  aboutBadgeTag: 'Original Streetwear Culture',
  aboutPillar1Title: 'Heavyweight Cotton',
  aboutPillar1Desc: 'Gramaturas exclusivas de 260g a 450g felpado para caimento boxy impecável e alta durabilidade.',
  aboutPillar2Title: 'Aviamentos de Alta Resistência',
  aboutPillar2Desc: 'Costuras duplas reforçadas, zíperes YKK e detalhes em aço cirúrgico e cromo escovado.',
  aboutPillar3Title: 'Drops Limitados',
  aboutPillar3Desc: 'Tiragens numeradas sem reposições em massa para manter a autenticidade e a exclusividade.',
  aboutPillar4Title: 'Envio Seguro & Rastreio',
  aboutPillar4Desc: 'Embalagens personalizadas lacradas e código de rastreamento enviado diretamente no seu WhatsApp.',

  // Contact Section
  contactBadge: 'ATENDIMENTO DIRETO',
  contactTitle: 'FALE COM A NOSSA EQUIPE',
  contactSubtitle: 'Tire dúvidas sobre tamanhos, pedidos, envios e lançamentos com o nosso suporte especializado.',
  contactWorkingHours: 'Segunda a Sábado, das 09h às 20h',
  contactResponseTime: 'Resposta média em menos de 10 minutos',

  // Footer & Value Props
  benefit1Title: 'Envios Rastreados',
  benefit1Desc: 'Despacho ágil com código de rastreamento para todo o Brasil.',
  benefit2Title: 'Atendimento WhatsApp',
  benefit2Desc: 'Suporte humanizado e direto com a equipe Rafa Drops.',
  benefit3Title: 'Qualidade Garantida',
  benefit3Desc: 'Peças estruturadas com alta gramatura e matérias-primas selecionadas.',
  footerCopyright: '© 2026 Rafa Drops. Dropping Quality. Todos os direitos reservados.'
};

export const INITIAL_PRODUCTS: Omit<Product, 'id'>[] = [
  {
    name: 'T-Shirt Oversized Eagle Chrome Shadow',
    description: 'Camiseta streetwear 100% algodão 260g fio 20.1 penteado. Estampa em silk puff cromado e bordado de alta definição com a icônica águia imperial Rafa Drops. Modelagem ultra boxy confortável.',
    price: 189.90,
    promoPrice: 159.90,
    category: 'Camisetas Oversized',
    stock: 18,
    active: true,
    featured: true,
    badge: 'DROP EXCLUSIVO',
    images: [
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=85'
    ],
    sizes: ['P', 'M', 'G', 'GG', 'XGG']
  },
  {
    name: 'Heavyweight Hoodie Obsidian Special Edition',
    description: 'Moletom canguru pesado 450g felpado. Capuz duplo estruturado com ilhós reforçado em aço escovado, detalhes em ribana canelada 2x1 e selo Rafa Drops bordado no peito.',
    price: 389.90,
    promoPrice: 349.90,
    category: 'Hoodies & Moletons',
    stock: 12,
    active: true,
    featured: true,
    badge: 'LANÇAMENTO',
    images: [
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=1000&q=85'
    ],
    sizes: ['P', 'M', 'G', 'GG']
  },
  {
    name: 'Calça Cargo Tactical Dropping Quality V2',
    description: 'Calça cargo confeccionada em ripstop impermeável de alta densidade. 8 bolsos funcionais com puxadores em cordura personalizada e fivelas magnéticas de alta resistência.',
    price: 299.90,
    promoPrice: null,
    category: 'Calças Cargo',
    stock: 9,
    active: true,
    featured: true,
    badge: 'DESTAQUE',
    images: [
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1517445312882-bc9910d016b7?auto=format&fit=crop&w=1000&q=85'
    ],
    sizes: ['38', '40', '42', '44', '46']
  },
  {
    name: 'Boné Strapback Rafa Drops Metallic Stealth',
    description: 'Boné 6 gomos estruturado em veludo cotelê importado e sarja premium. Logo frontal em metal escovado com acabamento fosco e fecho em fivela personalizada gravada a laser.',
    price: 159.90,
    promoPrice: 139.90,
    category: 'Acessórios & Bonés',
    stock: 24,
    active: true,
    featured: true,
    badge: 'HOT DROP',
    images: [
      'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1534215754734-18e55d13e346?auto=format&fit=crop&w=1000&q=85'
    ],
    sizes: ['Único (Ajustável)']
  },
  {
    name: 'Jacket Corta-Vento Stealth Tactical Edition',
    description: 'Jaqueta corta-vento desenvolvida com tecnologia repelente à água e forro respirável microperfurado. Zíperes selados YKK e detalhes refletivos de alta visibilidade no peitoral.',
    price: 429.90,
    promoPrice: 389.90,
    category: 'Jaquetas & Casacos',
    stock: 7,
    active: true,
    featured: true,
    badge: 'ÚLTIMAS PEÇAS',
    images: [
      'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=1000&q=85'
    ],
    sizes: ['P', 'M', 'G', 'GG']
  },
  {
    name: 'Corrente Cubana Aço Cirúrgico 316L Silver + Pingente Brasão',
    description: 'Corrente cubana 12mm em aço cirúrgico inoxidável 316L com acabamento polido anti-alérgico e alta durabilidade. Acompanha pingente circular brasão Rafa Drops Dropping Quality.',
    price: 249.90,
    promoPrice: 199.90,
    category: 'Acessórios & Bonés',
    stock: 15,
    active: true,
    featured: false,
    badge: 'ACESSÓRIOS',
    images: [
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1611591475878-a25b29ee6284?auto=format&fit=crop&w=1000&q=85'
    ],
    sizes: ['50cm', '60cm', '70cm']
  },
  {
    name: 'Sneaker High Street Stealth Star Limited',
    description: 'Tênis cano alto confeccionado em couro premium nobuck e painéis em camurça. Sola em borracha vulcanizada antiderrapante e detalhes de pesponto reforçado em fio de alta resistência.',
    price: 649.90,
    promoPrice: 579.90,
    category: 'Sneakers',
    stock: 5,
    active: true,
    featured: true,
    badge: 'EDIÇÃO LIMITADA',
    images: [
      'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1000&q=85'
    ],
    sizes: ['38', '39', '40', '41', '42', '43', '44']
  },
  {
    name: 'Shoulder Bag Tactical Obsidian Drops',
    description: 'Bolsa transversal compacta com 3 compartimentos acolchoados para celular, carteira e chaves. Alça regulável personalizada com logo Rafa Drops em jacquard reforçado.',
    price: 169.90,
    promoPrice: 149.90,
    category: 'Acessórios & Bonés',
    stock: 20,
    active: true,
    featured: false,
    badge: 'ESSENCIAL',
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=85'
    ],
    sizes: ['Tamanho Único']
  }
];

export const INITIAL_BANNERS: Omit<Banner, 'id'>[] = [
  {
    title: 'NOVA COLEÇÃO DROPPING QUALITY',
    subtitle: 'Streetwear autêntico e de alta performance. Peças limitadas com cortes estruturados e matérias-primas de alta durabilidade.',
    imageUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1800&q=90',
    ctaText: 'VER LANÇAMENTOS',
    ctaLink: '#vitrine',
    order: 1,
    active: true
  },
  {
    title: 'HEAVYWEIGHT HOODIES & JACKETS',
    subtitle: 'Estrutura reforçada 450g e aviamentos de alta densidade para o dia a dia e noites frias.',
    imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=90',
    ctaText: 'COMPRAR AGORA',
    ctaLink: '#vitrine',
    order: 2,
    active: true
  },
  {
    title: 'DROP EXCLUSIVO DE SNEAKERS & CARGOS',
    subtitle: 'Performance, ergonomia e o selo da águia imperial. Garanta o seu drop exclusivo.',
    imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1800&q=90',
    ctaText: 'EXPLORAR DROP',
    ctaLink: '#vitrine',
    order: 3,
    active: true
  }
];

export const INITIAL_COUPONS: Omit<Coupon, 'id'>[] = [
  {
    code: 'RAFA10',
    type: 'percentage',
    value: 10,
    minOrderValue: 100,
    maxUses: 100,
    usedCount: 14,
    validUntil: '2027-12-31',
    active: true
  },
  {
    code: 'DROPPINGQUALITY',
    type: 'percentage',
    value: 15,
    minOrderValue: 200,
    maxUses: 50,
    usedCount: 8,
    validUntil: '2027-12-31',
    active: true
  },
  {
    code: 'VIP10',
    type: 'fixed',
    value: 50,
    minOrderValue: 300,
    maxUses: 30,
    usedCount: 5,
    validUntil: '2027-12-31',
    active: true
  }
];

// Seed initial database if collections are empty
export async function ensureDatabaseSeeded(): Promise<void> {
  try {
    const categoriesSnap = await getDocs(collection(db, 'categories'));
    if (categoriesSnap.empty) {
      console.log('Seeding initial categories...');
      for (const cat of INITIAL_CATEGORIES) {
        await addDoc(collection(db, 'categories'), {
          ...cat,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
    }

    const productsSnap = await getDocs(collection(db, 'products'));
    if (productsSnap.empty) {
      console.log('Seeding initial products...');
      for (const prod of INITIAL_PRODUCTS) {
        await addDoc(collection(db, 'products'), {
          ...prod,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
    }

    const bannersSnap = await getDocs(collection(db, 'banners'));
    if (bannersSnap.empty) {
      console.log('Seeding initial banners...');
      for (const banner of INITIAL_BANNERS) {
        await addDoc(collection(db, 'banners'), {
          ...banner,
          createdAt: serverTimestamp()
        });
      }
    }

    const couponsSnap = await getDocs(collection(db, 'coupons'));
    if (couponsSnap.empty) {
      console.log('Seeding initial coupons...');
      for (const coupon of INITIAL_COUPONS) {
        await addDoc(collection(db, 'coupons'), {
          ...coupon,
          createdAt: serverTimestamp()
        });
      }
    }

    const settingsDoc = await getDoc(doc(db, 'settings', 'general'));
    if (!settingsDoc.exists()) {
      console.log('Seeding initial settings...');
      await setDoc(doc(db, 'settings', 'general'), DEFAULT_SETTINGS);
    }
  } catch (error) {
    console.warn('Database auto-seed notice (permissions or initial load):', error);
  }
}

export async function seedInitialDatabaseData(): Promise<void> {
  for (const cat of INITIAL_CATEGORIES) {
    await addDoc(collection(db, 'categories'), {
      ...cat,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  }
  for (const prod of INITIAL_PRODUCTS) {
    await addDoc(collection(db, 'products'), {
      ...prod,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  }
  for (const banner of INITIAL_BANNERS) {
    await addDoc(collection(db, 'banners'), {
      ...banner,
      createdAt: serverTimestamp()
    });
  }
  for (const coupon of INITIAL_COUPONS) {
    await addDoc(collection(db, 'coupons'), {
      ...coupon,
      createdAt: serverTimestamp()
    });
  }
  await setDoc(doc(db, 'settings', 'general'), DEFAULT_SETTINGS, { merge: true });
}

// ----------------- CATEGORIES -----------------
export function subscribeToCategories(callback: (categories: Category[]) => void) {
  const q = query(collection(db, 'categories'));
  return onSnapshot(q, (snapshot) => {
    const categories: Category[] = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Category)).sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
    
    // If empty snapshot in first load before seed, callback initial
    if (categories.length === 0) {
      callback(INITIAL_CATEGORIES.map((c, idx) => ({ ...c, id: `init-cat-${idx}` })));
    } else {
      callback(categories);
    }
  }, (error) => {
    console.error('Error fetching categories:', error);
    callback(INITIAL_CATEGORIES.map((c, idx) => ({ ...c, id: `init-cat-${idx}` })));
  });
}

export async function addCategory(category: Omit<Category, 'id'>) {
  return await addDoc(collection(db, 'categories'), {
    ...category,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
}

export async function updateCategory(id: string, updates: Partial<Category>) {
  const docRef = doc(db, 'categories', id);
  return await updateDoc(docRef, {
    ...updates,
    updatedAt: serverTimestamp()
  });
}

export async function deleteCategory(id: string) {
  return await deleteDoc(doc(db, 'categories', id));
}

// ----------------- PRODUCTS -----------------
export function subscribeToProducts(callback: (products: Product[]) => void) {
  const q = query(collection(db, 'products'));
  return onSnapshot(q, (snapshot) => {
    const products: Product[] = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Product));
    callback(products);
  }, (error) => {
    console.error('Error fetching products:', error);
    // Fallback to initial products if offline/rule issue
    callback(INITIAL_PRODUCTS.map((p, idx) => ({ ...p, id: `init-${idx}` })));
  });
}

export async function addProduct(product: Omit<Product, 'id'>) {
  return await addDoc(collection(db, 'products'), {
    ...product,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
}

export async function updateProduct(id: string, updates: Partial<Product>) {
  const docRef = doc(db, 'products', id);
  return await updateDoc(docRef, {
    ...updates,
    updatedAt: serverTimestamp()
  });
}

export async function deleteProduct(id: string) {
  return await deleteDoc(doc(db, 'products', id));
}

// ----------------- BANNERS -----------------
export function subscribeToBanners(callback: (banners: Banner[]) => void) {
  const q = query(collection(db, 'banners'));
  return onSnapshot(q, (snapshot) => {
    const banners: Banner[] = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Banner)).sort((a, b) => (a.order || 0) - (b.order || 0));
    callback(banners);
  }, (error) => {
    console.error('Error fetching banners:', error);
    callback(INITIAL_BANNERS.map((b, idx) => ({ ...b, id: `banner-${idx}` })));
  });
}

export async function addBanner(banner: Omit<Banner, 'id'>) {
  return await addDoc(collection(db, 'banners'), {
    ...banner,
    createdAt: serverTimestamp()
  });
}

export async function updateBanner(id: string, updates: Partial<Banner>) {
  return await updateDoc(doc(db, 'banners', id), updates);
}

export async function deleteBanner(id: string) {
  return await deleteDoc(doc(db, 'banners', id));
}

// ----------------- COUPONS -----------------
export function subscribeToCoupons(callback: (coupons: Coupon[]) => void) {
  const q = query(collection(db, 'coupons'));
  return onSnapshot(q, (snapshot) => {
    const coupons: Coupon[] = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Coupon));
    callback(coupons);
  }, (error) => {
    console.error('Error fetching coupons:', error);
    callback(INITIAL_COUPONS.map((c, idx) => ({ ...c, id: `coupon-${idx}` })));
  });
}

export async function addCoupon(coupon: Omit<Coupon, 'id'>) {
  return await addDoc(collection(db, 'coupons'), {
    ...coupon,
    code: coupon.code.toUpperCase().trim(),
    usedCount: 0,
    createdAt: serverTimestamp()
  });
}

export async function updateCoupon(id: string, updates: Partial<Coupon>) {
  return await updateDoc(doc(db, 'coupons', id), updates);
}

export async function deleteCoupon(id: string) {
  return await deleteDoc(doc(db, 'coupons', id));
}

export async function incrementCouponUsage(id: string) {
  return await updateDoc(doc(db, 'coupons', id), {
    usedCount: increment(1)
  });
}

// ----------------- SETTINGS -----------------
export function subscribeToSettings(callback: (settings: StoreSettings) => void) {
  return onSnapshot(doc(db, 'settings', 'general'), (docSnap) => {
    if (docSnap.exists()) {
      callback(docSnap.data() as StoreSettings);
    } else {
      callback(DEFAULT_SETTINGS);
    }
  }, (error) => {
    console.error('Error fetching settings:', error);
    callback(DEFAULT_SETTINGS);
  });
}

export async function updateStoreSettings(settings: Partial<StoreSettings>) {
  return await setDoc(doc(db, 'settings', 'general'), settings, { merge: true });
}

// ----------------- ORDERS -----------------
export function subscribeToOrders(callback: (orders: Order[]) => void) {
  const q = query(collection(db, 'orders'));
  return onSnapshot(q, (snapshot) => {
    const orders: Order[] = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Order)).sort((a, b) => {
      const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : (a.createdAt?.seconds ? a.createdAt.seconds * 1000 : 0);
      const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : (b.createdAt?.seconds ? b.createdAt.seconds * 1000 : 0);
      return timeB - timeA;
    });
    callback(orders);
  }, (error) => {
    console.warn('Orders subscription notice:', error.message || error);
    callback([]);
  });
}

export async function createOrder(order: Omit<Order, 'id'>) {
  const docRef = await addDoc(collection(db, 'orders'), {
    ...order,
    createdAt: serverTimestamp()
  });

  // Automatically adjust product stocks
  for (const item of order.items) {
    try {
      if (item.productId && !item.productId.startsWith('init-')) {
        await updateDoc(doc(db, 'products', item.productId), {
          stock: increment(-item.quantity)
        });
      }
    } catch (e) {
      console.warn('Stock decrement notice:', e);
    }
  }

  return docRef;
}

export async function updateOrderStatus(orderId: string, status: Order['status']) {
  return await updateDoc(doc(db, 'orders', orderId), { status });
}

export async function deleteOrder(orderId: string) {
  return await deleteDoc(doc(db, 'orders', orderId));
}

// ----------------- POS (PONTO DE VENDA) -----------------
export function subscribeToPOSSales(callback: (sales: POSSale[]) => void) {
  if (!auth.currentUser) {
    callback([]);
    return () => {};
  }
  const q = query(collection(db, 'pos_sales'));
  return onSnapshot(q, (snapshot) => {
    const sales: POSSale[] = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as POSSale));
    callback(sales);
  }, (error) => {
    console.warn('POS sales subscription notice (admin only):', error.message || error);
    callback([]);
  });
}

export async function createPOSSale(sale: Omit<POSSale, 'id'>) {
  const docRef = await addDoc(collection(db, 'pos_sales'), {
    ...sale,
    createdAt: serverTimestamp()
  });

  // Automatically decrement stock in real time
  for (const item of sale.items) {
    try {
      if (item.productId && !item.productId.startsWith('init-')) {
        await updateDoc(doc(db, 'products', item.productId), {
          stock: increment(-item.quantity)
        });
      }
    } catch (e) {
      console.warn('POS stock decrement notice:', e);
    }
  }

  return docRef;
}
