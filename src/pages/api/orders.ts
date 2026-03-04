import type { APIRoute } from 'astro';

import { getVariantWithProduct } from '../../lib/catalog';
import { getDb, isDatabaseConfigured } from '../../lib/db';
import { moneyToCents } from '../../lib/format';
import { orderItems, orders } from '../../lib/schema';
import type { CheckoutPayload } from '../../lib/types';

export const POST: APIRoute = async ({ request }) => {
  if (!isDatabaseConfigured()) {
    return Response.json(
      { error: 'DATABASE_URL is required to create orders.' },
      { status: 503 }
    );
  }

  const payload = (await request.json()) as CheckoutPayload;

  if (!payload.customer?.email || !payload.customer?.name || payload.items.length === 0) {
    return Response.json({ error: 'Missing customer or cart data.' }, { status: 400 });
  }

  const db = getDb();
  const resolvedItems = await Promise.all(
    payload.items.map(async (item) => {
      const resolved = await getVariantWithProduct(item.variantId);

      if (!resolved) {
        throw new Error(`Unable to resolve variant ${item.variantId}.`);
      }

      return {
        product: resolved.product,
        variant: resolved.variant,
        quantity: item.quantity
      };
    })
  );

  const subtotal = resolvedItems.reduce(
    (total, item) => total + moneyToCents(item.variant.price) * item.quantity,
    0
  );

  const [order] = await db
    .insert(orders)
    .values({
      status: 'draft',
      currency: 'brl',
      subtotal,
      shipping: 0,
      total: subtotal,
      customerEmail: payload.customer.email,
      customerName: payload.customer.name,
      customerPhone: payload.customer.phone ?? null,
      notes: payload.customer.notes ?? null,
      shippingAddress: payload.customer.shippingAddress,
      cartSnapshot: payload
    })
    .returning({ id: orders.id });

  await db.insert(orderItems).values(
    resolvedItems.map((item) => ({
      orderId: order.id,
      productId: item.product.id ?? null,
      productVariantId: item.variant.id,
      slug: item.product.slug,
      productName: item.product.name,
      variantTitle: item.variant.title,
      quantity: item.quantity,
      unitPrice: moneyToCents(item.variant.price),
      lineTotal: moneyToCents(item.variant.price) * item.quantity,
      metadata: {
        sourceUrl: item.variant.sourceUrl
      }
    }))
  );

  return Response.json({ orderId: order.id });
};
