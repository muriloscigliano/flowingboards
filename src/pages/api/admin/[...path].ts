import type { APIRoute } from 'astro';

import { asc, desc, eq, inArray } from 'drizzle-orm';

import { isAdminAuthenticated } from '../../../lib/auth';
import { getDb, isDatabaseConfigured } from '../../../lib/db';
import { centsToMoney, moneyToCents } from '../../../lib/format';
import { orderItems, orders, productVariants, products } from '../../../lib/schema';
import type { ProductCategory, ProductVariant } from '../../../lib/types';

const ensureAdmin = (isAuthenticated: boolean) => {
  if (!isAuthenticated) {
    return Response.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return Response.json(
      { error: 'DATABASE_URL is required for admin CRUD.' },
      { status: 503 }
    );
  }

  return null;
};

const mapProductsWithVariants = async () => {
  const db = getDb();
  const productRows = await db.select().from(products).orderBy(asc(products.name));

  if (productRows.length === 0) {
    return [];
  }

  const variantRows = await db
    .select()
    .from(productVariants)
    .where(inArray(productVariants.productId, productRows.map((row) => row.id)))
    .orderBy(asc(productVariants.title));

  const variantsByProduct = new Map<string, ProductVariant[]>();

  for (const variant of variantRows) {
    const list = variantsByProduct.get(variant.productId) ?? [];

    list.push({
      id: variant.id,
      sourceId: variant.sourceId,
      sourceSlug: variant.sourceSlug,
      sourceUrl: variant.sourceUrl,
      sku: variant.sku,
      title: variant.title,
      price: centsToMoney(variant.price) ?? 0,
      compareAtPrice: centsToMoney(variant.compareAtPrice),
      inStock: variant.inStock,
      stock: variant.stock,
      boardFormat: (variant.boardFormat as ProductVariant['boardFormat']) ?? null,
      setup: variant.setup,
      mountType: variant.mountType,
      artVariant: variant.artVariant,
      images: variant.images ?? []
    });

    variantsByProduct.set(variant.productId, list);
  }

  return productRows.map((product) => ({
    id: product.id,
    slug: product.slug,
    name: product.name,
    category: product.category,
    series: product.series,
    featured: product.featured,
    active: product.active,
    description: product.description,
    story: product.story,
    heroImage: product.heroImage,
    gallery: product.images ?? [],
    badges: product.badges ?? [],
    specs: product.specs ?? [],
    variants: variantsByProduct.get(product.id) ?? []
  }));
};

const mapOrders = async () => {
  const db = getDb();
  const orderRows = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(20);

  if (orderRows.length === 0) {
    return [];
  }

  const itemRows = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, orderRows.map((row) => row.id)));

  const itemsByOrder = new Map<string, typeof itemRows>();

  for (const item of itemRows) {
    const list = itemsByOrder.get(item.orderId) ?? [];
    list.push(item);
    itemsByOrder.set(item.orderId, list);
  }

  return orderRows.map((order) => ({
    id: order.id,
    status: order.status,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    total: centsToMoney(order.total) ?? 0,
    createdAt: order.createdAt.toISOString(),
    items: (itemsByOrder.get(order.id) ?? []).map((item) => ({
      id: item.id,
      productName: item.productName,
      variantTitle: item.variantTitle,
      quantity: item.quantity,
      lineTotal: centsToMoney(item.lineTotal) ?? 0
    }))
  }));
};

export const GET: APIRoute = async ({ params, cookies }) => {
  const denied = ensureAdmin(isAdminAuthenticated(cookies));

  if (denied) {
    return denied;
  }

  const [resource] = (params.path ?? '').split('/').filter(Boolean);

  if (resource === 'products') {
    return Response.json({
      products: await mapProductsWithVariants()
    });
  }

  if (resource === 'orders') {
    return Response.json({
      orders: await mapOrders()
    });
  }

  return Response.json({ error: 'Unknown admin resource.' }, { status: 404 });
};

export const POST: APIRoute = async ({ params, request, cookies }) => {
  const denied = ensureAdmin(isAdminAuthenticated(cookies));

  if (denied) {
    return denied;
  }

  const [resource] = (params.path ?? '').split('/').filter(Boolean);
  const db = getDb();
  const body = await request.json();

  if (resource === 'products') {
    const [product] = await db
      .insert(products)
      .values({
        slug: body.slug,
        name: body.name,
        category: body.category as ProductCategory,
        series: body.series,
        description: body.description,
        story: body.story,
        heroImage: body.heroImage,
        images: body.gallery ?? [],
        badges: body.badges ?? [],
        specs: body.specs ?? [],
        basePrice: 0,
        compareAtPrice: null,
        featured: Boolean(body.featured),
        active: Boolean(body.active)
      })
      .returning();

    return Response.json({ product });
  }

  if (resource === 'variants') {
    const [variant] = await db
      .insert(productVariants)
      .values({
        productId: body.productId,
        sku: body.sku,
        title: body.title,
        price: moneyToCents(Number(body.price)),
        compareAtPrice:
          body.compareAtPrice !== null && body.compareAtPrice !== undefined
            ? moneyToCents(Number(body.compareAtPrice))
            : null,
        stock: Number(body.stock ?? 0),
        inStock: Boolean(body.inStock),
        boardFormat: body.boardFormat,
        setup: body.setup,
        mountType: body.mountType,
        artVariant: body.artVariant,
        images: body.images ?? []
      })
      .returning();

    return Response.json({ variant });
  }

  return Response.json({ error: 'Unknown admin resource.' }, { status: 404 });
};

export const PATCH: APIRoute = async ({ params, request, cookies }) => {
  const denied = ensureAdmin(isAdminAuthenticated(cookies));

  if (denied) {
    return denied;
  }

  const [resource, id] = (params.path ?? '').split('/').filter(Boolean);

  if (!id) {
    return Response.json({ error: 'Missing resource id.' }, { status: 400 });
  }

  const db = getDb();
  const body = await request.json();

  if (resource === 'products') {
    const [product] = await db
      .update(products)
      .set({
        slug: body.slug,
        name: body.name,
        category: body.category as ProductCategory,
        series: body.series,
        description: body.description,
        story: body.story,
        heroImage: body.heroImage,
        images: body.gallery ?? [],
        badges: body.badges ?? [],
        specs: body.specs ?? [],
        featured: Boolean(body.featured),
        active: Boolean(body.active),
        updatedAt: new Date()
      })
      .where(eq(products.id, id))
      .returning();

    return Response.json({ product });
  }

  if (resource === 'variants') {
    const [variant] = await db
      .update(productVariants)
      .set({
        productId: body.productId,
        sku: body.sku,
        title: body.title,
        price: moneyToCents(Number(body.price)),
        compareAtPrice:
          body.compareAtPrice !== null && body.compareAtPrice !== undefined
            ? moneyToCents(Number(body.compareAtPrice))
            : null,
        stock: Number(body.stock ?? 0),
        inStock: Boolean(body.inStock),
        boardFormat: body.boardFormat,
        setup: body.setup,
        mountType: body.mountType,
        artVariant: body.artVariant,
        images: body.images ?? [],
        updatedAt: new Date()
      })
      .where(eq(productVariants.id, id))
      .returning();

    return Response.json({ variant });
  }

  return Response.json({ error: 'Unknown admin resource.' }, { status: 404 });
};

export const DELETE: APIRoute = async ({ params, cookies }) => {
  const denied = ensureAdmin(isAdminAuthenticated(cookies));

  if (denied) {
    return denied;
  }

  const [resource, id] = (params.path ?? '').split('/').filter(Boolean);

  if (!id) {
    return Response.json({ error: 'Missing resource id.' }, { status: 400 });
  }

  const db = getDb();

  if (resource === 'products') {
    await db.delete(products).where(eq(products.id, id));
    return Response.json({ ok: true });
  }

  if (resource === 'variants') {
    await db.delete(productVariants).where(eq(productVariants.id, id));
    return Response.json({ ok: true });
  }

  return Response.json({ error: 'Unknown admin resource.' }, { status: 404 });
};
