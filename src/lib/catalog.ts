import { asc, eq, inArray } from 'drizzle-orm';

import snapshotData from '../data/catalog.generated';
import { centsToMoney } from './format';
import { getDb, isDatabaseConfigured } from './db';
import { products, productVariants } from './schema';
import type { CatalogProduct, CatalogSnapshot, ProductCategory, ProductVariant } from './types';

const snapshot = snapshotData as CatalogSnapshot;

const filterProducts = (
  items: CatalogProduct[],
  {
    category,
    includeInactive = false
  }: {
    category?: ProductCategory;
    includeInactive?: boolean;
  } = {}
) =>
  items.filter((product) => {
    if (!includeInactive && !product.active) {
      return false;
    }

    if (category && product.category !== category) {
      return false;
    }

    return true;
  });

const mapDatabaseCatalog = async () => {
  const db = getDb();
  const productRows = await db
    .select()
    .from(products)
    .orderBy(asc(products.category), asc(products.featured), asc(products.name));

  if (productRows.length === 0) {
    return [];
  }

  const variantRows = await db
    .select()
    .from(productVariants)
    .where(inArray(productVariants.productId, productRows.map((row) => row.id)))
    .orderBy(asc(productVariants.price), asc(productVariants.title));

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

export const getCatalogProducts = async (options?: {
  category?: ProductCategory;
  includeInactive?: boolean;
}) => {
  if (isDatabaseConfigured()) {
    try {
      const databaseProducts = await mapDatabaseCatalog();

      if (databaseProducts.length > 0) {
        return filterProducts(databaseProducts, options);
      }
    } catch (error) {
      console.warn('Falling back to local catalog snapshot.', error);
    }
  }

  return filterProducts(snapshot.products, options);
};

export const getCatalogProductBySlug = async (slug: string) => {
  const catalog = await getCatalogProducts({ includeInactive: true });
  return catalog.find((product) => product.slug === slug) ?? null;
};

export const getFeaturedBoards = async () => {
  const boards = await getCatalogProducts({ category: 'boards' });
  return boards.filter((product) => product.featured).slice(0, 4);
};

export const getRelatedProducts = async (currentSlug: string, series?: string) => {
  const boards = await getCatalogProducts({ category: 'boards' });

  return boards
    .filter((product) => product.slug !== currentSlug)
    .filter((product) => !series || product.series === series)
    .slice(0, 3);
};

export const getVariantWithProduct = async (variantId: string) => {
  if (isDatabaseConfigured()) {
    try {
      const db = getDb();
      const [variant] = await db
        .select()
        .from(productVariants)
        .where(eq(productVariants.id, variantId))
        .limit(1);

      if (variant) {
        const [product] = await db
          .select()
          .from(products)
          .where(eq(products.id, variant.productId))
          .limit(1);

        if (product) {
          return {
            product: {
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
              variants: []
            },
            variant: {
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
            }
          };
        }
      }
    } catch (error) {
      console.warn('Database variant lookup failed, falling back to snapshot.', error);
    }
  }

  const catalog = await getCatalogProducts({ includeInactive: true });

  for (const product of catalog) {
    const variant = product.variants.find(
      (entry) => entry.id === variantId || entry.sku === variantId
    );

    if (variant) {
      return {
        product,
        variant
      };
    }
  }

  return null;
};
