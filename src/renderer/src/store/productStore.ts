import { create } from "zustand";
import { posApi } from "../services/posApi";
import { Product } from "../types";

interface ProductState {
  products: Product[];
  loading: boolean;
  error: string | null;
  fetchProducts: () => Promise<void>;
  searchProducts: (query: string) => Promise<Product[]>;
  createProduct: (product: Partial<Product>) => Promise<void>;
  updateProduct: (id: number, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: number) => Promise<void>;
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  loading: false,
  error: null,

  fetchProducts: async () => {
    set({ loading: true, error: null });
    try {
      const products = await posApi.getProducts();
      set({ products, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  searchProducts: async (query) => {
    try {
      return await posApi.searchProducts(query);
    } catch (error: any) {
      set({ error: error.message });
      return [];
    }
  },

  createProduct: async (product) => {
    try {
      await posApi.createProduct(product);
      await get().fetchProducts();
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  updateProduct: async (id, product) => {
    try {
      await posApi.updateProduct(id, product);
      await get().fetchProducts();
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  deleteProduct: async (id) => {
    try {
      await posApi.deleteProduct(id);
      await get().fetchProducts();
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },
}));
