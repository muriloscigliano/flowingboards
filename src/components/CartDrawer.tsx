import { useEffect } from 'react';

import { useStore } from '@nanostores/react';

import {
  cartCount,
  cartItems,
  cartOpen,
  cartTotal,
  hydrateCart,
  removeCartItem,
  toggleCart,
  updateCartItemQuantity
} from '../lib/cart';
import { formatPrice } from '../lib/format';

export default function CartDrawer() {
  const items = useStore(cartItems);
  const isOpen = useStore(cartOpen);
  const count = useStore(cartCount);
  const total = useStore(cartTotal);

  useEffect(() => {
    hydrateCart();
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => toggleCart(true)}
        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white hover:border-[var(--color-accent)]"
      >
        <span className="text-xs uppercase tracking-[0.24em] text-[var(--color-muted)]">Cart</span>
        <span className="font-semibold">{count}</span>
      </button>

      {isOpen ? (
        <div className="fixed inset-0 z-[70]">
          <button
            type="button"
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => toggleCart(false)}
            aria-label="Close cart"
          />
          <aside className="panel-strong absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-white/10 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="eyebrow">Cart</p>
                <h2 className="mt-2 text-3xl font-bold">Ready to roll</h2>
              </div>
              <button
                type="button"
                onClick={() => toggleCart(false)}
                className="rounded-full border border-white/10 px-3 py-2 text-sm text-[var(--color-muted)] hover:text-white"
              >
                Close
              </button>
            </div>

            <div className="mt-8 flex-1 space-y-4 overflow-y-auto pr-1">
              {items.length === 0 ? (
                <div className="rounded-[1.3rem] border border-dashed border-white/12 bg-black/20 p-5 text-sm leading-7 text-[var(--color-muted)]">
                  Your cart is empty. Add a board or a set of parts and the drawer will track the
                  build here.
                </div>
              ) : null}

              {items.map((item) => (
                <article
                  key={item.variantId}
                  className="rounded-[1.3rem] border border-white/8 bg-black/20 p-4"
                >
                  <div className="flex gap-4">
                    <img
                      src={item.image}
                      alt={item.productName}
                      className="h-24 w-24 rounded-2xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs uppercase tracking-[0.22em] text-[var(--color-muted)]">
                        {item.category}
                      </p>
                      <h3 className="truncate pt-2 text-lg font-semibold">{item.productName}</h3>
                      <p className="pt-1 text-sm text-[var(--color-muted)]">{item.variantTitle}</p>
                      <div className="pt-3 text-sm font-semibold">{formatPrice(item.price)}</div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateCartItemQuantity(item.variantId, item.quantity - 1)}
                        className="rounded-full border border-white/10 px-3 py-1 text-sm"
                      >
                        -
                      </button>
                      <span className="min-w-8 text-center text-sm">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartItemQuantity(item.variantId, item.quantity + 1)}
                        className="rounded-full border border-white/10 px-3 py-1 text-sm"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeCartItem(item.variantId)}
                      className="text-sm text-[var(--color-muted)] hover:text-white"
                    >
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-6 rounded-[1.4rem] border border-white/10 bg-black/30 p-5">
              <div className="flex items-center justify-between text-sm text-[var(--color-muted)]">
                <span>Subtotal</span>
                <span>{formatPrice(total)}</span>
              </div>
              <a
                href="/checkout"
                onClick={() => toggleCart(false)}
                className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-[var(--color-accent)] px-5 py-3 font-semibold text-black"
              >
                Go to checkout
              </a>
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
