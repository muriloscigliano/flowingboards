import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const SOURCE_URL = 'https://flowingboards.com/wp-json/wc/store/products?per_page=100';
const OUTPUT_FILE = resolve(process.cwd(), 'src/data/catalog.generated.ts');

const BOARD_SERIES = [
  {
    test: /(pandagaram|tandava|lotus|dkt|flame)/i,
    series: 'Dancing & Freestyle',
    story:
      'Built around bamboo flex, layered rebound, and room for flowing footwork.'
  },
  {
    test: /(safari|backdoor)/i,
    series: 'Cruiser / Surf',
    story:
      'Compact outlines and responsive turning for carving sessions, commuting, and quick city lines.'
  },
  {
    test: /(freerider|katana)/i,
    series: 'Freeride',
    story:
      'Progressive freeride shapes tuned for control, slide confidence, and repeatable response.'
  },
  {
    test: /(kamikaze|spacedust|downhill)/i,
    series: 'Downhill',
    story:
      'Speed-focused boards with planted platforms, aggressive grip, and race-day stability.'
  }
];

const FEATURED_BOARD_SLUGS = new Set([
  'pandagaram-48-2-0',
  'tandava-46-2-0',
  'lotus-50-2-0',
  'dkt-42'
]);

const KNOWN_ARTS = [
  'owlkeeper',
  'indonesia vibes',
  'black matte',
  'panda black',
  'black edition',
  'bambu'
];

const KNOWN_SETUPS = [
  ['setup pro master', 'Pro Master'],
  ['setup pro', 'Pro'],
  ['setup standard', 'Standard']
];

const KNOWN_MOUNTS = [
  ['drop through', 'Drop Through'],
  ['top mount', 'Top Mount'],
  ['drop ', 'Drop Through']
];

const escape = (value) =>
  JSON.stringify(value, null, 2)
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');

const decodeHtmlEntities = (value = '') =>
  value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number.parseInt(code, 10)))
    .replaceAll('&amp;', '&')
    .replaceAll('&nbsp;', ' ')
    .replaceAll('&quot;', '"')
    .replaceAll('&ldquo;', '"')
    .replaceAll('&rdquo;', '"')
    .replaceAll('&lsquo;', "'")
    .replaceAll('&rsquo;', "'")
    .replaceAll('&ordm;', 'o')
    .replaceAll('&ordf;', 'a');

const stripHtml = (value = '') =>
  decodeHtmlEntities(value)
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/\[[^[\]]+\]/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const slugify = (value) =>
  decodeHtmlEntities(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .toLowerCase();

const unique = (items) => [...new Set(items.filter(Boolean))];

const moneyToNumber = (value) => {
  if (!value) return 0;
  const amount = Number.parseInt(String(value), 10);
  return Number.isNaN(amount) ? 0 : amount / 100;
};

const parseBoardBaseName = (name) => {
  let next = name;

  next = next.replace(/^shape\s+/i, '');
  next = next.replace(/^longboard\s+/i, '');
  next = next.replace(/\bsetup\s+(pro master|pro|standard)\b/gi, '');
  next = next.replace(/\b(drop through|top mount)\b/gi, '');
  next = next.replace(/\bcopy\b/gi, '');

  for (const art of KNOWN_ARTS) {
    next = next.replace(new RegExp(`\\b${art.replaceAll(' ', '\\s+')}\\b`, 'gi'), '');
  }

  next = next.replace(/\(\s*bambu\s*\)/gi, '');
  next = next.replace(/\s{2,}/g, ' ').trim();

  return next || name;
};

const classifyCategory = (raw) => {
  const names = (raw.categories ?? []).map((category) => decodeHtmlEntities(category.name));
  const haystack = `${raw.name} ${names.join(' ')}`.toLowerCase();

  if (names.some((name) => /rolamentos/i.test(name)) || /\brolamento\b/i.test(haystack)) {
    return 'bearings';
  }

  if (names.some((name) => /trucks/i.test(name)) || /\btruck\b/i.test(haystack)) {
    return 'trucks';
  }

  if (names.some((name) => /rodas/i.test(name)) || /\brodas?\b/i.test(haystack)) {
    return 'wheels';
  }

  if (names.some((name) => /t[êe]nis/i.test(name)) || /\bt[êe]nis\b/i.test(haystack)) {
    return 'footwear';
  }

  if (
    names.some((name) => /(longboards|boards|completos|freeride series|dancing)/i.test(name)) ||
    /(shape|longboard|setup|lotus|pandagaram|tandava|dkt|freerider|safari|backdoor|kamikaze|spacedust|katana|flame)/i.test(
      raw.name
    )
  ) {
    return 'boards';
  }

  return 'accessories';
};

const inferSeries = (rawName, category) => {
  if (category !== 'boards') {
    return 'Parts & Accessories';
  }

  for (const series of BOARD_SERIES) {
    if (series.test.test(rawName)) {
      return series.series;
    }
  }

  return 'Signature Collection';
};

const inferStory = (rawName, category) => {
  if (category !== 'boards') {
    return 'Shop-ready hardgoods, tools, and everyday essentials selected to keep the ride moving.';
  }

  for (const series of BOARD_SERIES) {
    if (series.test.test(rawName)) {
      return series.story;
    }
  }

  return 'Made in Brazil with a balance of resilient construction, ride feel, and everyday durability.';
};

const buildBoardVariant = (rawName) => {
  const lower = rawName.toLowerCase();
  const parts = [];

  const format = /^shape\s+/i.test(rawName) ? 'Shape Only' : /setup/i.test(lower) || /^longboard\s+/i.test(rawName) ? 'Complete' : 'Signature';

  if (format !== 'Signature') {
    parts.push(format);
  }

  for (const [needle, label] of KNOWN_SETUPS) {
    if (lower.includes(needle)) {
      parts.push(`Setup ${label}`);
      break;
    }
  }

  for (const [needle, label] of KNOWN_MOUNTS) {
    if (lower.includes(needle)) {
      parts.push(label);
      break;
    }
  }

  for (const art of KNOWN_ARTS) {
    if (lower.includes(art)) {
      parts.push(
        art
          .split(' ')
          .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
          .join(' ')
      );
      break;
    }
  }

  return unique(parts).join(' • ') || 'Signature Build';
};

const buildSpecs = (name, category, variants) => {
  const specs = [];
  const dimensionMatch = name.match(/(\d+(?:[.,]\d+)?)(?:\s?mm|\s?cm)?/i);

  if (category === 'boards' && dimensionMatch) {
    specs.push({
      label: 'Length',
      value: `${dimensionMatch[1].replace(',', '.')} in`
    });
  }

  if (category === 'boards') {
    const setupValues = unique(variants.map((variant) => variant.setup).filter(Boolean));
    const mountValues = unique(variants.map((variant) => variant.mountType).filter(Boolean));

    if (setupValues.length > 0) {
      specs.push({
        label: 'Build Options',
        value: setupValues.join(', ')
      });
    }

    if (mountValues.length > 0) {
      specs.push({
        label: 'Mount',
        value: mountValues.join(', ')
      });
    }
  } else if (dimensionMatch) {
    specs.push({
      label: 'Size',
      value: dimensionMatch[0].replace(/\s+/g, '')
    });
  }

  specs.push({
    label: 'Origin',
    value: 'Scraped from flowingboards.com'
  });

  return specs;
};

const normalizeSourceProduct = (raw) => {
  const name = decodeHtmlEntities(raw.name).replace(/\s+/g, ' ').trim();
  const category = classifyCategory(raw);
  const sourceImages = unique((raw.images ?? []).map((image) => image?.src).filter(Boolean));
  const baseName = category === 'boards' ? parseBoardBaseName(name) : name;
  const baseSlug = slugify(baseName);

  const lower = name.toLowerCase();
  let setup = null;

  for (const [needle, label] of KNOWN_SETUPS) {
    if (lower.includes(needle)) {
      setup = label;
      break;
    }
  }

  let mountType = null;

  for (const [needle, label] of KNOWN_MOUNTS) {
    if (lower.includes(needle)) {
      mountType = label;
      break;
    }
  }

  let artVariant = null;

  for (const art of KNOWN_ARTS) {
    if (lower.includes(art)) {
      artVariant = art
        .split(' ')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
      break;
    }
  }

  return {
    sourceId: raw.id,
    sourceSlug: raw.slug,
    sourceUrl: raw.permalink,
    name,
    category,
    groupSlug: category === 'boards' ? baseSlug : `${baseSlug}-${raw.id}`,
    groupName: baseName,
    series: inferSeries(name, category),
    story: inferStory(name, category),
    description:
      stripHtml(raw.short_description) ||
      `A curated ${category === 'boards' ? 'Flowing Boards deck' : 'hardgood'} from the current catalog.`,
    price: moneyToNumber(raw.prices?.price),
    compareAtPrice: moneyToNumber(raw.prices?.regular_price) || null,
    inStock: Boolean(raw.is_in_stock),
    stock: raw.is_in_stock ? Math.max(1, raw.low_stock_remaining ?? 1) : 0,
    images: sourceImages,
    boardFormat:
      category === 'boards'
        ? /^shape\s+/i.test(name)
          ? 'shape'
          : /setup/i.test(lower) || /^longboard\s+/i.test(name)
            ? 'complete'
            : 'signature'
        : null,
    setup,
    mountType,
    artVariant,
    variantTitle: buildBoardVariant(name)
  };
};

const response = await fetch(SOURCE_URL, {
  headers: {
    'user-agent': 'flowingboards-redesign-bot'
  }
});

if (!response.ok) {
  throw new Error(`Unable to fetch source catalog: ${response.status} ${response.statusText}`);
}

const rawProducts = await response.json();
const normalized = rawProducts.map(normalizeSourceProduct);
const grouped = new Map();

for (const item of normalized) {
  const existing = grouped.get(item.groupSlug);

  if (!existing) {
    grouped.set(item.groupSlug, {
      slug: item.groupSlug,
      name: item.groupName,
      category: item.category,
      series: item.series,
      featured: item.category === 'boards' && FEATURED_BOARD_SLUGS.has(item.groupSlug),
      active: true,
      description: item.description,
      story: item.story,
      heroImage: item.images[0] ?? null,
      gallery: [...item.images],
      badges:
        item.category === 'boards'
          ? unique([item.series, item.boardFormat === 'complete' ? 'Complete Builds' : 'Shape First'])
          : unique([item.series]),
      variants: [
        {
          id: `variant-${item.sourceId}`,
          sourceId: item.sourceId,
          sourceSlug: item.sourceSlug,
          sourceUrl: item.sourceUrl,
          sku: `FB-${item.sourceId}`,
          title: item.category === 'boards' ? item.variantTitle : 'In Stock',
          price: item.price,
          compareAtPrice: item.compareAtPrice,
          inStock: item.inStock,
          stock: item.stock,
          boardFormat: item.boardFormat,
          setup: item.setup,
          mountType: item.mountType,
          artVariant: item.artVariant,
          images: item.images
        }
      ]
    });

    continue;
  }

  existing.heroImage ??= item.images[0] ?? null;
  existing.description = existing.description.length >= item.description.length ? existing.description : item.description;
  existing.story = existing.story.length >= item.story.length ? existing.story : item.story;
  existing.gallery = unique([...existing.gallery, ...item.images]);
  existing.variants.push({
    id: `variant-${item.sourceId}`,
    sourceId: item.sourceId,
    sourceSlug: item.sourceSlug,
    sourceUrl: item.sourceUrl,
    sku: `FB-${item.sourceId}`,
    title: item.category === 'boards' ? item.variantTitle : 'In Stock',
    price: item.price,
    compareAtPrice: item.compareAtPrice,
    inStock: item.inStock,
    stock: item.stock,
    boardFormat: item.boardFormat,
    setup: item.setup,
    mountType: item.mountType,
    artVariant: item.artVariant,
    images: item.images
  });
}

const products = [...grouped.values()]
  .map((product) => ({
    ...product,
    heroImage: product.heroImage ?? product.gallery[0] ?? 'https://flowingboards.com/wp-content/uploads/2016/09/cropped-cropped-logo-flowingboards-2-1.png',
    gallery: unique(product.gallery),
    specs: buildSpecs(product.name, product.category, product.variants),
    variants: product.variants.sort((left, right) => left.price - right.price)
  }))
  .sort((left, right) => {
    if (left.category === right.category) {
      return left.name.localeCompare(right.name);
    }

    return left.category.localeCompare(right.category);
  });

const snapshot = {
  generatedAt: new Date().toISOString(),
  sourceUrl: SOURCE_URL,
  sourceCount: rawProducts.length,
  productCount: products.length,
  products
};

const source = `export const catalogSnapshot = ${escape(snapshot)};\n\nexport default catalogSnapshot;\n`;

mkdirSync(resolve(process.cwd(), 'src/data'), { recursive: true });
writeFileSync(OUTPUT_FILE, source, 'utf8');

console.log(`Wrote ${products.length} grouped products to ${OUTPUT_FILE}`);
