import { useEffect, useState } from 'react';

import { addCartItem, hydrateCart } from '../lib/cart';
import type { ProductCategory } from '../lib/types';

type Props = {
  productSlug: string;
  productName: string;
  category: ProductCategory;
  variantId: string;
  variantTitle: string;
  price: number;
  compareAtPrice: number | null;
  image: string;
  disabled?: boolean;
};

export default function QuickAddButton(props: Props) {
  const [added, setAdded] = useState(false);

  useEffect(() => {
    hydrateCart();
  }, []);

  return (
    <button
      type="button"
      disabled={props.disabled}
      onClick={() => {
        addCartItem(
          {
            productSlug: props.productSlug,
            productName: props.productName,
            category: props.category,
            variantId: props.variantId,
            variantTitle: props.variantTitle,
            price: props.price,
            compareAtPrice: props.compareAtPrice,
            image: props.image
          },
          1
        );
        setAdded(true);
        window.setTimeout(() => setAdded(false), 1600);
      }}
      className="rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-white hover:border-[var(--color-accent)] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {props.disabled ? 'Out of stock' : added ? 'Added' : 'Quick add'}
    </button>
  );
}
