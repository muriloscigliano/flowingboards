import { useEffect, useState } from 'react';

import { addCartItem, hydrateCart } from '../lib/cart';
import { formatInstallment, formatPixPrice, formatPrice, percentOff } from '../lib/format';
import type { ProductCategory, ProductVariant } from '../lib/types';

type Props = {
  productSlug: string;
  productName: string;
  category: ProductCategory;
  heroImage: string;
  variants: ProductVariant[];
};

export default function VariantSelector({
  productSlug,
  productName,
  category,
  heroImage,
  variants
}: Props) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    hydrateCart();
  }, []);

  const selected = variants[selectedIndex];
  const savings = percentOff(selected.compareAtPrice, selected.price);

  return (
    <div className="panel rounded-[1.75rem] p-6">
      <div className="space-y-4">
        <div>
          <p className="eyebrow">Build selector</p>
          <h2 className="mt-2 text-3xl font-bold">{productName}</h2>
        </div>

        <div className="flex flex-wrap gap-3">
          {variants.map((variant, index) => (
            <button
              key={variant.id}
              type="button"
              onClick={() => setSelectedIndex(index)}
              className={`rounded-full border px-4 py-2 text-sm ${
                selected.id === variant.id
                  ? 'border-[var(--color-accent)] bg-[rgba(217,166,82,0.12)] text-white'
                  : 'border-white/10 text-[var(--color-muted)] hover:text-white'
              }`}
            >
              {variant.title}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-[1.5rem] border border-white/8 bg-black/20 p-5">
        <div className="flex items-start justify-between gap-6">
          <div>
            <div className="flex items-center gap-3">
              <p className="text-4xl font-bold">{formatPrice(selected.price)}</p>
              {selected.compareAtPrice ? (
                <p className="text-lg text-[var(--color-muted)] line-through">
                  {formatPrice(selected.compareAtPrice)}
                </p>
              ) : null}
            </div>
            <p className="mt-2 text-sm text-[var(--color-muted)]">
              PIX from {formatPixPrice(selected.price)} · {formatInstallment(selected.price)}
            </p>
          </div>

          <div className="space-y-2 text-right">
            <div
              className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.24em] ${
                selected.inStock
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-rose-500/15 text-rose-300'
              }`}
            >
              {selected.inStock ? 'In stock' : 'Out of stock'}
            </div>
            {savings > 0 ? (
              <p className="text-xs uppercase tracking-[0.22em] text-[var(--color-accent)]">
                {savings}% off from list
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-6 grid gap-3 text-sm text-[var(--color-muted)] sm:grid-cols-2">
          <div className="rounded-2xl border border-white/8 p-4">
            <p className="text-xs uppercase tracking-[0.24em]">Format</p>
            <p className="pt-2 text-white">{selected.boardFormat ?? 'Signature'}</p>
          </div>
          <div className="rounded-2xl border border-white/8 p-4">
            <p className="text-xs uppercase tracking-[0.24em]">Setup</p>
            <p className="pt-2 text-white">{selected.setup ?? selected.mountType ?? 'Standard build'}</p>
          </div>
          <div className="rounded-2xl border border-white/8 p-4">
            <p className="text-xs uppercase tracking-[0.24em]">Mount</p>
            <p className="pt-2 text-white">{selected.mountType ?? 'Directional flex'}</p>
          </div>
          <div className="rounded-2xl border border-white/8 p-4">
            <p className="text-xs uppercase tracking-[0.24em]">Graphic</p>
            <p className="pt-2 text-white">{selected.artVariant ?? 'Natural finish'}</p>
          </div>
        </div>

        <button
          type="button"
          disabled={!selected.inStock}
          onClick={() => {
            addCartItem(
              {
                productSlug,
                productName,
                category,
                variantId: selected.id,
                variantTitle: selected.title,
                price: selected.price,
                compareAtPrice: selected.compareAtPrice,
                image: selected.images[0] ?? heroImage
              },
              1
            );
            setAdded(true);
            window.setTimeout(() => setAdded(false), 1600);
          }}
          className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-[var(--color-accent)] px-5 py-3 font-semibold text-black disabled:cursor-not-allowed disabled:opacity-40"
        >
          {!selected.inStock ? 'This build is currently unavailable' : added ? 'Added to cart' : 'Add to cart'}
        </button>
      </div>
    </div>
  );
}
