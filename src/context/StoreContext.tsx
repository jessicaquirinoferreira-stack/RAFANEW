import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, Banner, Coupon, StoreSettings, Order, POSSale, Category } from '../types';
import {
  subscribeToProducts,
  subscribeToBanners,
  subscribeToCoupons,
  subscribeToSettings,
  subscribeToOrders,
  subscribeToPOSSales,
  subscribeToCategories,
  ensureDatabaseSeeded,
  DEFAULT_SETTINGS,
  INITIAL_PRODUCTS,
  INITIAL_BANNERS,
  INITIAL_COUPONS,
  INITIAL_CATEGORIES
} from '../firebase/dbService';
import { subscribeToAuth } from '../firebase/authService';

interface StoreContextType {
  products: Product[];
  categories: Category[];
  banners: Banner[];
  coupons: Coupon[];
  settings: StoreSettings;
  orders: Order[];
  posSales: POSSale[];
  currentUser: any | null;
  isAdmin: boolean;
  isAdminAuthenticated: boolean;
  isLoading: boolean;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [posSales, setPosSales] = useState<POSSale[]>([]);
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Nav State
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('store'); // 'store' | 'admin'

  useEffect(() => {
    // 1. Seed initial data if needed
    const initApp = async () => {
      try {
        await ensureDatabaseSeeded();
      } catch (e) {
        console.warn('Initial setup check notice:', e);
      }
    };
    initApp();

    // 2. Auth listener
    const unsubAuth = subscribeToAuth((user) => {
      setCurrentUser(user);
    });

    // 3. Real-time Public Firestore Listeners
    const unsubCategories = subscribeToCategories((data) => {
      setCategories(data.length > 0 ? data : INITIAL_CATEGORIES.map((c, i) => ({ ...c, id: `init-cat-${i}` })));
    });

    const unsubProducts = subscribeToProducts((data) => {
      setProducts(data.length > 0 ? data : INITIAL_PRODUCTS.map((p, i) => ({ ...p, id: `init-${i}` })));
      setIsLoading(false);
    });

    const unsubBanners = subscribeToBanners((data) => {
      setBanners(data.length > 0 ? data : INITIAL_BANNERS.map((b, i) => ({ ...b, id: `banner-${i}` })));
    });

    const unsubCoupons = subscribeToCoupons((data) => {
      setCoupons(data.length > 0 ? data : INITIAL_COUPONS.map((c, i) => ({ ...c, id: `coupon-${i}` })));
    });

    const unsubSettings = subscribeToSettings((data) => {
      setSettings(data);
    });

    return () => {
      unsubAuth();
      unsubCategories();
      unsubProducts();
      unsubBanners();
      unsubCoupons();
      unsubSettings();
    };
  }, []);

  // 4. Admin-only subscriptions & actions (only active when logged in as admin)
  useEffect(() => {
    if (!currentUser) {
      setOrders([]);
      setPosSales([]);
      return;
    }

    // Ensure database is populated with initial catalog if newly connected
    ensureDatabaseSeeded().catch((err) => {
      console.warn('Seeding check on admin login:', err);
    });

    const unsubOrders = subscribeToOrders((data) => {
      setOrders(data);
    });

    const unsubPOS = subscribeToPOSSales((data) => {
      setPosSales(data);
    });

    return () => {
      unsubOrders();
      unsubPOS();
    };
  }, [currentUser]);

  const isAdmin = !!currentUser;

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        banners,
        coupons,
        settings,
        orders,
        posSales,
        currentUser,
        isAdmin,
        isAdminAuthenticated: isAdmin,
        isLoading,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,
        activeTab,
        setActiveTab
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
