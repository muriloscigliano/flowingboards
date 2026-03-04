import type { APIRoute } from 'astro';

import { eq } from 'drizzle-orm';

import { getVariantWithProduct } from '../../lib/catalog';
import { getDb, isDatabaseConfigured } from '../../lib/db';
import { moneyToCents } from '../../lib/format';
import { orderItems, orders } from '../../lib/schema';
import { getCheckoutPaymentMethods, getStripe, isStripeConfigured } from '../../lib/stripe';
import type { CheckoutPayload } from '../../lib/types';

export const POST: APIRoute = async ({ request }) => {
  if (!isStripeConfigured()) {
    return Response.json(
      { error: 'STRIPE_SECRET_KEY is required to create checkout sessions.' },
      { status: 503 }
    );
  }

  const payload = (await request.json()) as CheckoutPayload;

  if (!payload.customer?.name || !payload.customer?.email || payload.items.length === 0) {
    return Response.json({ error: 'Missing customer or cart data.' }, { status: 400 });
  }

  const resolvedItems = await Promise.all(
    payload.items.map(async (item) => {
      const resolved = await getVariantWithProduct(item.variantId);

      if (!resolved) {
        throw new Error(`Unable to resolve variant ${item.variantId}.`);
      }

      return {
        ...resolved,
        quantity: item.quantity
      };
    })
  );

  const subtotal = resolvedItems.reduce(
    (total, item) => total + moneyToCents(item.variant.price) * item.quantity,
    0
  );

  let orderId: string | null = null;

  if (isDatabaseConfigured()) {
    const db = getDb();
    const [order] = await db
      .insert(orders)
      .values({
        status: 'pending',
        currency: (process.env.STRIPE_CURRENCY ?? 'brl').toLowerCase(),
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

    const createdOrderId = order.id;
    orderId = createdOrderId;

    await db.insert(orderItems).values(
      resolvedItems.map((item) => ({
        orderId: createdOrderId,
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
  }

  const stripe = getStripe();
  const origin = new URL(request.url).origin;
  const successUrl = `${origin}/checkout?status=success&session_id={CHECKOUT_SESSION_ID}`;
  const cancelUrl = `${origin}/checkout?status=cancelled`;

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    locale: 'pt-BR',
    customer_email: payload.customer.email,
    payment_method_types: getCheckoutPaymentMethods(),
    success_url: successUrl,
    cancel_url: cancelUrl,
    phone_number_collection: { enabled: true },
    shipping_address_collection: {
      allowed_countries: ['BR']
    },
    billing_address_collection: 'required',
    metadata: {
      orderId: orderId ?? 'snapshot-only',
      customerName: payload.customer.name
    },
    line_items: resolvedItems.map((item) => ({
      quantity: item.quantity,
      price_data: {
        currency: (process.env.STRIPE_CURRENCY ?? 'brl').toLowerCase(),
        unit_amount: moneyToCents(item.variant.price),
        product_data: {
          name: item.product.name,
          description: item.variant.title,
          images: item.variant.images.slice(0, 1)
        }
      }
    }))
  });

  if (orderId && isDatabaseConfigured()) {
    const db = getDb();
    await db
      .update(orders)
      .set({
        stripeSessionId: session.id,
        updatedAt: new Date()
      })
      .where(eq(orders.id, orderId));
  }

  return Response.json({
    sessionId: session.id,
    url: session.url
  });
};
