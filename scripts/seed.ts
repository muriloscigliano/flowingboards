import { hash } from 'bcryptjs';

process.loadEnvFile?.();

import snapshot from '../src/data/catalog.generated';
import { moneyToCents } from '../src/lib/format';
import { getDb } from '../src/lib/db';
import { adminUsers, productVariants, products } from '../src/lib/schema';
import type { CatalogSnapshot, ProductCategory } from '../src/lib/types';

const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@flowingboards.com';
const adminPassword = process.env.ADMIN_PASSWORD ?? 'change-this-password';
const catalog = snapshot as CatalogSnapshot;

const main = async () => {
  const db = getDb();

  for (const product of catalog.products) {
    const variantPrices = product.variants.map((variant) => moneyToCents(variant.price));
    const variantCompareAtPrices = product.variants
      .map((variant) => variant.compareAtPrice)
      .filter((value): value is number => value !== null)
      .map(moneyToCents);

    const [savedProduct] = await db
      .insert(products)
      .values({
        slug: product.slug,
        name: product.name,
        category: product.category as ProductCategory,
        series: product.series,
        description: product.description,
        story: product.story,
        heroImage: product.heroImage,
        images: product.gallery,
        badges: product.badges,
        specs: product.specs,
        basePrice: Math.min(...variantPrices),
        compareAtPrice:
          variantCompareAtPrices.length > 0 ? Math.max(...variantCompareAtPrices) : null,
        featured: product.featured,
        active: product.active
      })
      .onConflictDoUpdate({
        target: products.slug,
        set: {
          name: product.name,
          category: product.category as ProductCategory,
          series: product.series,
          description: product.description,
          story: product.story,
          heroImage: product.heroImage,
          images: product.gallery,
          badges: product.badges,
          specs: product.specs,
          basePrice: Math.min(...variantPrices),
          compareAtPrice:
            variantCompareAtPrices.length > 0 ? Math.max(...variantCompareAtPrices) : null,
          featured: product.featured,
          active: product.active,
          updatedAt: new Date()
        }
      })
      .returning({ id: products.id });

    for (const variant of product.variants) {
      await db
        .insert(productVariants)
        .values({
          productId: savedProduct.id,
          sourceId: variant.sourceId ?? null,
          sourceSlug: variant.sourceSlug ?? null,
          sourceUrl: variant.sourceUrl ?? null,
          sku: variant.sku,
          title: variant.title,
          price: moneyToCents(variant.price),
          compareAtPrice:
            variant.compareAtPrice !== null ? moneyToCents(variant.compareAtPrice) : null,
          stock: variant.stock,
          inStock: variant.inStock,
          boardFormat: variant.boardFormat,
          setup: variant.setup,
          mountType: variant.mountType,
          artVariant: variant.artVariant,
          images: variant.images
        })
        .onConflictDoUpdate({
          target: productVariants.sku,
          set: {
            productId: savedProduct.id,
            sourceId: variant.sourceId ?? null,
            sourceSlug: variant.sourceSlug ?? null,
            sourceUrl: variant.sourceUrl ?? null,
            title: variant.title,
            price: moneyToCents(variant.price),
            compareAtPrice:
              variant.compareAtPrice !== null ? moneyToCents(variant.compareAtPrice) : null,
            stock: variant.stock,
            inStock: variant.inStock,
            boardFormat: variant.boardFormat,
            setup: variant.setup,
            mountType: variant.mountType,
            artVariant: variant.artVariant,
            images: variant.images,
            updatedAt: new Date()
          }
        });
    }
  }

  await db
    .insert(adminUsers)
    .values({
      email: adminEmail,
      passwordHash: await hash(adminPassword, 10)
    })
    .onConflictDoUpdate({
      target: adminUsers.email,
      set: {
        passwordHash: await hash(adminPassword, 10)
      }
    });

  console.log(
    `Seeded ${catalog.products.length} products and ensured admin user ${adminEmail} exists.`
  );
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
