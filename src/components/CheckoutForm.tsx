import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';

import { useStore } from '@nanostores/react';

import { cartItems, cartTotal, clearCart, hydrateCart, updateCartItemQuantity } from '../lib/cart';
import { formatPrice } from '../lib/format';

type Props = {
  status?: string | null;
};

const defaultForm = {
  name: '',
  email: '',
  phone: '',
  notes: '',
  shippingAddress: {
    recipient: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'BR'
  }
};

export default function CheckoutForm({ status }: Props) {
  const items = useStore(cartItems);
  const total = useStore(cartTotal);
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    hydrateCart();
  }, []);

  useEffect(() => {
    if (status === 'success') {
      clearCart();
    }
  }, [status]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          customer: form,
          items
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? 'Checkout failed.');
      }

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Checkout failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const banner =
    status === 'success'
      ? {
          tone: 'emerald',
          text: 'Order created. Stripe confirmed the session and the cart has been cleared.'
        }
      : status === 'cancelled'
        ? {
            tone: 'amber',
            text: 'Checkout was cancelled. Your items are still here.'
          }
        : null;

  return (
    <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="panel rounded-[1.75rem] p-6">
        <p className="eyebrow">Cart summary</p>
        <h2 className="mt-2 text-3xl font-bold">Final review</h2>

        <div className="mt-6 space-y-4">
          {items.length === 0 ? (
            <div className="rounded-[1.4rem] border border-dashed border-white/10 p-5 text-sm leading-7 text-[var(--color-muted)]">
              No items in the cart yet. Add a board from the landing page or a parts bundle from the
              catalog.
            </div>
          ) : null}

          {items.map((item) => (
            <div
              key={item.variantId}
              className="rounded-[1.4rem] border border-white/8 bg-black/20 p-4"
            >
              <div className="flex gap-4">
                <img
                  src={item.image}
                  alt={item.productName}
                  className="h-20 w-20 rounded-2xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-lg font-semibold">{item.productName}</h3>
                  <p className="pt-1 text-sm text-[var(--color-muted)]">{item.variantTitle}</p>
                  <p className="pt-2 text-sm font-semibold">{formatPrice(item.price)}</p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2">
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
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-[1.4rem] border border-white/10 bg-black/30 p-5">
          <div className="flex items-center justify-between text-sm text-[var(--color-muted)]">
            <span>Subtotal</span>
            <span>{formatPrice(total)}</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <p className="mt-3 text-xs uppercase tracking-[0.2em] text-[var(--color-accent)]">
            Stripe checkout with card + PIX
          </p>
        </div>
      </aside>

      <form onSubmit={onSubmit} className="panel rounded-[1.75rem] p-6">
        <div className="space-y-3">
          <p className="eyebrow">Customer details</p>
          <h2 className="text-3xl font-bold">Shipping and payment</h2>
        </div>

        {banner ? (
          <div
            className={`mt-6 rounded-[1.3rem] border p-4 text-sm ${
              banner.tone === 'emerald'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                : 'border-amber-500/30 bg-amber-500/10 text-amber-100'
            }`}
          >
            {banner.text}
          </div>
        ) : null}

        {error ? (
          <div className="mt-6 rounded-[1.3rem] border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-100">
            {error}
          </div>
        ) : null}

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <input
            required
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            placeholder="Full name"
            className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none"
          />
          <input
            required
            type="email"
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
            placeholder="Email"
            className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none"
          />
          <input
            value={form.phone}
            onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
            placeholder="Phone"
            className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none"
          />
          <input
            required
            value={form.shippingAddress.recipient}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                shippingAddress: {
                  ...current.shippingAddress,
                  recipient: event.target.value
                }
              }))
            }
            placeholder="Recipient"
            className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none"
          />
          <input
            required
            value={form.shippingAddress.line1}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                shippingAddress: {
                  ...current.shippingAddress,
                  line1: event.target.value
                }
              }))
            }
            placeholder="Address line 1"
            className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none sm:col-span-2"
          />
          <input
            value={form.shippingAddress.line2}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                shippingAddress: {
                  ...current.shippingAddress,
                  line2: event.target.value
                }
              }))
            }
            placeholder="Address line 2"
            className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none sm:col-span-2"
          />
          <input
            required
            value={form.shippingAddress.city}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                shippingAddress: {
                  ...current.shippingAddress,
                  city: event.target.value
                }
              }))
            }
            placeholder="City"
            className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none"
          />
          <input
            required
            value={form.shippingAddress.state}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                shippingAddress: {
                  ...current.shippingAddress,
                  state: event.target.value
                }
              }))
            }
            placeholder="State"
            className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none"
          />
          <input
            required
            value={form.shippingAddress.postalCode}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                shippingAddress: {
                  ...current.shippingAddress,
                  postalCode: event.target.value
                }
              }))
            }
            placeholder="Postal code"
            className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none"
          />
          <textarea
            value={form.notes}
            onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
            placeholder="Order notes"
            className="min-h-32 rounded-[1.4rem] border border-white/10 bg-black/20 px-4 py-3 outline-none sm:col-span-2"
          />
        </div>

        <button
          type="submit"
          disabled={items.length === 0 || submitting}
          className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-[var(--color-accent)] px-6 py-3 font-semibold text-black disabled:cursor-not-allowed disabled:opacity-40"
        >
          {submitting ? 'Opening Stripe...' : 'Continue to Stripe Checkout'}
        </button>
      </form>
    </div>
  );
}
