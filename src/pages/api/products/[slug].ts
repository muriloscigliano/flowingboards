import type { APIRoute } from 'astro';

import { getCatalogProductBySlug } from '../../../lib/catalog';

export const GET: APIRoute = async ({ params }) => {
  const slug = params.slug;

  if (!slug) {
    return Response.json({ error: 'Missing slug.' }, { status: 400 });
  }

  const product = await getCatalogProductBySlug(slug);

  if (!product) {
    return Response.json({ error: 'Product not found.' }, { status: 404 });
  }

  return Response.json({ product });
};
