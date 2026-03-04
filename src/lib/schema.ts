import { relations } from 'drizzle-orm';
import { boolean, integer, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import type { ProductCategory, ProductSpec } from './types';

export const products = pgTable('products', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  category: text('category').$type<ProductCategory>().notNull(),
  series: text('series').notNull(),
  description: text('description').notNull(),
  story: text('story').notNull(),
  heroImage: text('hero_image').notNull(),
  images: jsonb('images').$type<string[]>().notNull().default([]),
  badges: jsonb('badges').$type<string[]>().notNull().default([]),
  specs: jsonb('specs').$type<ProductSpec[]>().notNull().default([]),
  basePrice: integer('base_price').notNull(),
  compareAtPrice: integer('compare_at_price'),
  featured: boolean('featured').notNull().default(false),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
});

export const productVariants = pgTable('product_variants', {
  id: uuid('id').defaultRandom().primaryKey(),
  productId: uuid('product_id')
    .notNull()
    .references(() => products.id, { onDelete: 'cascade' }),
  sourceId: integer('source_id'),
  sourceSlug: text('source_slug'),
  sourceUrl: text('source_url'),
  sku: text('sku').notNull().unique(),
  title: text('title').notNull(),
  price: integer('price').notNull(),
  compareAtPrice: integer('compare_at_price'),
  stock: integer('stock').notNull().default(0),
  inStock: boolean('in_stock').notNull().default(true),
  boardFormat: text('board_format'),
  setup: text('setup'),
  mountType: text('mount_type'),
  artVariant: text('art_variant'),
  images: jsonb('images').$type<string[]>().notNull().default([]),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
});

export const orders = pgTable('orders', {
  id: uuid('id').defaultRandom().primaryKey(),
  stripeSessionId: text('stripe_session_id').unique(),
  stripePaymentStatus: text('stripe_payment_status'),
  status: text('status').notNull().default('pending'),
  currency: text('currency').notNull().default('brl'),
  subtotal: integer('subtotal').notNull().default(0),
  shipping: integer('shipping').notNull().default(0),
  total: integer('total').notNull().default(0),
  customerEmail: text('customer_email').notNull(),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone'),
  notes: text('notes'),
  shippingAddress: jsonb('shipping_address').$type<Record<string, string>>().notNull(),
  cartSnapshot: jsonb('cart_snapshot').$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
});

export const orderItems = pgTable('order_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  orderId: uuid('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  productId: uuid('product_id').references(() => products.id, { onDelete: 'set null' }),
  productVariantId: uuid('product_variant_id').references(() => productVariants.id, {
    onDelete: 'set null'
  }),
  slug: text('slug').notNull(),
  productName: text('product_name').notNull(),
  variantTitle: text('variant_title').notNull(),
  quantity: integer('quantity').notNull().default(1),
  unitPrice: integer('unit_price').notNull(),
  lineTotal: integer('line_total').notNull(),
  metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({})
});

export const adminUsers = pgTable('admin_users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').notNull().default('owner'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
});

export const productRelations = relations(products, ({ many }) => ({
  variants: many(productVariants)
}));

export const productVariantRelations = relations(productVariants, ({ one }) => ({
  product: one(products, {
    fields: [productVariants.productId],
    references: [products.id]
  })
}));

export const orderRelations = relations(orders, ({ many }) => ({
  items: many(orderItems)
}));

export const orderItemRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id]
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id]
  }),
  variant: one(productVariants, {
    fields: [orderItems.productVariantId],
    references: [productVariants.id]
  })
}));
