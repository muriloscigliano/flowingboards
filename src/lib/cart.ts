import { atom, computed } from 'nanostores';

import type { CartItem } from './types';

const STORAGE_KEY = 'flowingboards-cart';

export const cartItems = atom<CartItem[]>([]);
export const cartOpen = atom(false);

export const cartCount = computed(cartItems, (items) =>
  items.reduce((total, item) => total + item.quantity, 0)
);

export const cartTotal = computed(cartItems, (items) =>
  items.reduce((total, item) => total + item.price * item.quantity, 0)
);

let hydrated = false;

const persist = (items: readonly CartItem[]) => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

export const hydrateCart = () => {
  if (hydrated || typeof window === 'undefined') {
    return;
  }

  hydrated = true;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (raw) {
      cartItems.set(JSON.parse(raw) as CartItem[]);
    }
  } catch (error) {
    console.warn('Unable to restore cart from localStorage.', error);
  }

  cartItems.listen((value) => {
    persist(value);
  });
};

export const toggleCart = (next?: boolean) => {
  cartOpen.set(next ?? !cartOpen.get());
};

export const addCartItem = (item: Omit<CartItem, 'quantity'>, quantity = 1) => {
  const items = [...cartItems.get()];
  const existing = items.find((entry) => entry.variantId === item.variantId);

  if (existing) {
    existing.quantity += quantity;
  } else {
    items.push({
      ...item,
      quantity
    });
  }

  cartItems.set(items);
  cartOpen.set(true);
};

export const updateCartItemQuantity = (variantId: string, quantity: number) => {
  if (quantity <= 0) {
    removeCartItem(variantId);
    return;
  }

  cartItems.set(
    cartItems.get().map((item) =>
      item.variantId === variantId
        ? {
            ...item,
            quantity
          }
        : item
    )
  );
};

export const removeCartItem = (variantId: string) => {
  cartItems.set(cartItems.get().filter((item) => item.variantId !== variantId));
};

export const clearCart = () => {
  cartItems.set([]);
};
