import type { APIRoute } from 'astro';

import { getCatalogProducts } from '../../lib/catalog';
import type { ProductCategory } from '../../lib/types';

export const GET: APIRoute = async ({ url }) => {
  const category = url.searchParams.get('category') as ProductCategory | null;
  const featured = url.searchParams.get('featured') === 'true';

  const products = await getCatalogProducts({
    category: category ?? undefined
  });

  return Response.json({
    products: featured ? products.filter((product) => product.featured) : products
  });
};
