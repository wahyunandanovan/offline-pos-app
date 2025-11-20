import { create } from "zustand";
import { CartItem, Product } from "../types";

interface CartState {
  items: CartItem[];
  discount: number;
  tax: number;
  addItem: (product: Product) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  updateDiscount: (productId: number, discount: number) => void;
  setGlobalDiscount: (discount: number) => void;
  setTax: (tax: number) => void;
  clearCart: () => void;
  getSubtotal: () => number;
  getTotal: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  discount: 0,
  tax: 0,

  addItem: (product) => {
    const items = get().items;
    const existingItem = items.find((item) => item.product_id === product.id);

    if (existingItem) {
      set({
        items: items.map((item) =>
          item.product_id === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                subtotal: (item.quantity + 1) * item.price - item.discount,
              }
            : item
        ),
      });
    } else {
      set({
        items: [
          ...items,
          {
            product_id: product.id,
            product_name: product.name,
            price: product.price,
            quantity: 1,
            discount: 0,
            subtotal: product.price,
          },
        ],
      });
    }
  },

  removeItem: (productId) => {
    set({ items: get().items.filter((item) => item.product_id !== productId) });
  },

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(productId);
      return;
    }

    set({
      items: get().items.map((item) =>
        item.product_id === productId
          ? {
              ...item,
              quantity,
              subtotal: quantity * item.price - item.discount,
            }
          : item
      ),
    });
  },

  updateDiscount: (productId, discount) => {
    set({
      items: get().items.map((item) =>
        item.product_id === productId
          ? {
              ...item,
              discount,
              subtotal: item.quantity * item.price - discount,
            }
          : item
      ),
    });
  },

  setGlobalDiscount: (discount) => {
    set({ discount });
  },

  setTax: (tax) => {
    set({ tax });
  },

  clearCart: () => {
    set({ items: [], discount: 0, tax: 0 });
  },

  getSubtotal: () => {
    return get().items.reduce((sum, item) => sum + item.subtotal, 0);
  },

  getTotal: () => {
    const subtotal = get().getSubtotal();
    const discount = get().discount;
    const tax = get().tax;
    return subtotal - discount + tax;
  },
}));
