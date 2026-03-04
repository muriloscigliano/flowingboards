import { useEffect, useState } from 'react';

import { formatPrice } from '../lib/format';
import type { CatalogProduct, ProductCategory, ProductVariant, ProductSpec } from '../lib/types';

type AdminOrderItem = {
  id: string;
  productName: string;
  variantTitle: string;
  quantity: number;
  lineTotal: number;
};

type AdminOrder = {
  id: string;
  status: string;
  customerName: string;
  customerEmail: string;
  total: number;
  createdAt: string;
  items: AdminOrderItem[];
};

type Props = {
  authenticated: boolean;
  email: string | null;
  databaseConfigured: boolean;
};

type ProductFormState = {
  id: string | null;
  slug: string;
  name: string;
  category: ProductCategory;
  series: string;
  description: string;
  story: string;
  heroImage: string;
  galleryText: string;
  badgesText: string;
  specsText: string;
  featured: boolean;
  active: boolean;
};

type VariantFormState = {
  id: string | null;
  sku: string;
  title: string;
  price: string;
  compareAtPrice: string;
  stock: string;
  inStock: boolean;
  boardFormat: string;
  setup: string;
  mountType: string;
  artVariant: string;
  image: string;
};

const productCategories: ProductCategory[] = [
  'boards',
  'wheels',
  'trucks',
  'bearings',
  'accessories',
  'footwear'
];

const blankProduct: ProductFormState = {
  id: null,
  slug: '',
  name: '',
  category: 'boards',
  series: '',
  description: '',
  story: '',
  heroImage: '',
  galleryText: '',
  badgesText: '',
  specsText: '',
  featured: false,
  active: true
};

const blankVariant: VariantFormState = {
  id: null,
  sku: '',
  title: '',
  price: '',
  compareAtPrice: '',
  stock: '1',
  inStock: true,
  boardFormat: '',
  setup: '',
  mountType: '',
  artVariant: '',
  image: ''
};

const productToForm = (product: CatalogProduct): ProductFormState => ({
  id: product.id ?? null,
  slug: product.slug,
  name: product.name,
  category: product.category,
  series: product.series,
  description: product.description,
  story: product.story,
  heroImage: product.heroImage,
  galleryText: product.gallery.join('\n'),
  badgesText: product.badges.join(', '),
  specsText: product.specs.map((spec) => `${spec.label}: ${spec.value}`).join('\n'),
  featured: product.featured,
  active: product.active
});

const variantToForm = (variant: ProductVariant): VariantFormState => ({
  id: variant.id,
  sku: variant.sku,
  title: variant.title,
  price: String(variant.price),
  compareAtPrice: variant.compareAtPrice ? String(variant.compareAtPrice) : '',
  stock: String(variant.stock),
  inStock: variant.inStock,
  boardFormat: variant.boardFormat ?? '',
  setup: variant.setup ?? '',
  mountType: variant.mountType ?? '',
  artVariant: variant.artVariant ?? '',
  image: variant.images[0] ?? ''
});

const parseSpecs = (value: string): ProductSpec[] =>
  value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, ...rest] = line.split(':');
      return {
        label: label.trim(),
        value: rest.join(':').trim()
      };
    })
    .filter((spec) => spec.label && spec.value);

function VariantEditor({
  variant,
  onSave,
  onDelete
}: {
  variant: ProductVariant;
  onSave: (payload: VariantFormState) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [form, setForm] = useState<VariantFormState>(() => variantToForm(variant));
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setForm(variantToForm(variant));
  }, [variant]);

  return (
    <div className="rounded-[1.4rem] border border-white/8 bg-black/20 p-4">
      <div className="grid gap-3 md:grid-cols-2">
        <input
          value={form.title}
          onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
          placeholder="Variant title"
          className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 outline-none"
        />
        <input
          value={form.sku}
          onChange={(event) => setForm((current) => ({ ...current, sku: event.target.value }))}
          placeholder="SKU"
          className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 outline-none"
        />
        <input
          value={form.price}
          onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
          placeholder="Price"
          className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 outline-none"
        />
        <input
          value={form.compareAtPrice}
          onChange={(event) =>
            setForm((current) => ({ ...current, compareAtPrice: event.target.value }))
          }
          placeholder="Compare at"
          className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 outline-none"
        />
        <input
          value={form.stock}
          onChange={(event) => setForm((current) => ({ ...current, stock: event.target.value }))}
          placeholder="Stock"
          className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 outline-none"
        />
        <input
          value={form.boardFormat}
          onChange={(event) =>
            setForm((current) => ({ ...current, boardFormat: event.target.value }))
          }
          placeholder="Board format"
          className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 outline-none"
        />
        <input
          value={form.setup}
          onChange={(event) => setForm((current) => ({ ...current, setup: event.target.value }))}
          placeholder="Setup"
          className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 outline-none"
        />
        <input
          value={form.mountType}
          onChange={(event) =>
            setForm((current) => ({ ...current, mountType: event.target.value }))
          }
          placeholder="Mount type"
          className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 outline-none"
        />
        <input
          value={form.artVariant}
          onChange={(event) =>
            setForm((current) => ({ ...current, artVariant: event.target.value }))
          }
          placeholder="Art variant"
          className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 outline-none"
        />
        <input
          value={form.image}
          onChange={(event) => setForm((current) => ({ ...current, image: event.target.value }))}
          placeholder="Primary image URL"
          className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 outline-none"
        />
      </div>

      <label className="mt-3 flex items-center gap-2 text-sm text-[var(--color-muted)]">
        <input
          type="checkbox"
          checked={form.inStock}
          onChange={(event) => setForm((current) => ({ ...current, inStock: event.target.checked }))}
        />
        Variant is in stock
      </label>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await onSave(form);
            setBusy(false);
          }}
          className="rounded-full bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-black disabled:opacity-60"
        >
          Save variant
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await onDelete(variant.id);
            setBusy(false);
          }}
          className="rounded-full border border-white/10 px-4 py-2 text-sm text-white disabled:opacity-60"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default function AdminPanel({ authenticated, email, databaseConfigured }: Props) {
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState<ProductFormState>(blankProduct);
  const [variantDraft, setVariantDraft] = useState<VariantFormState>(blankVariant);
  const [loginForm, setLoginForm] = useState({ email: email ?? '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const selectedProduct =
    products.find((product) => product.id === selectedProductId) ?? null;

  const loadData = async () => {
    if (!databaseConfigured) {
      return;
    }

    const [productsResponse, ordersResponse] = await Promise.all([
      fetch('/api/admin/products'),
      fetch('/api/admin/orders')
    ]);

    const productsData = await productsResponse.json();
    const ordersData = await ordersResponse.json();

    if (!productsResponse.ok) {
      throw new Error(productsData.error ?? 'Unable to load products.');
    }

    if (!ordersResponse.ok) {
      throw new Error(ordersData.error ?? 'Unable to load orders.');
    }

    setProducts(productsData.products);
    setOrders(ordersData.orders);

    if (!selectedProductId && productsData.products.length > 0) {
      setSelectedProductId(productsData.products[0].id);
      setProductForm(productToForm(productsData.products[0]));
    }
  };

  useEffect(() => {
    if (!authenticated || !databaseConfigured) {
      return;
    }

    loadData().catch((loadError) => {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load admin data.');
    });
  }, [authenticated, databaseConfigured]);

  useEffect(() => {
    if (selectedProduct) {
      setProductForm(productToForm(selectedProduct));
    } else if (!selectedProductId) {
      setProductForm(blankProduct);
    }
  }, [selectedProductId, selectedProduct]);

  const setBanner = (nextMessage: string | null, nextError: string | null = null) => {
    setMessage(nextMessage);
    setError(nextError);
  };

  const saveProduct = async () => {
    setBusy(true);
    setBanner(null, null);

    try {
      const payload = {
        slug: productForm.slug,
        name: productForm.name,
        category: productForm.category,
        series: productForm.series,
        description: productForm.description,
        story: productForm.story,
        heroImage: productForm.heroImage,
        gallery: productForm.galleryText.split('\n').map((entry) => entry.trim()).filter(Boolean),
        badges: productForm.badgesText.split(',').map((entry) => entry.trim()).filter(Boolean),
        specs: parseSpecs(productForm.specsText),
        featured: productForm.featured,
        active: productForm.active
      };

      const response = await fetch(
        productForm.id ? `/api/admin/products/${productForm.id}` : '/api/admin/products',
        {
          method: productForm.id ? 'PATCH' : 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(payload)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? 'Unable to save product.');
      }

      await loadData();
      setSelectedProductId(data.product.id);
      setBanner('Product saved.');
    } catch (saveError) {
      setBanner(null, saveError instanceof Error ? saveError.message : 'Unable to save product.');
    } finally {
      setBusy(false);
    }
  };

  const deleteProduct = async () => {
    if (!productForm.id) {
      return;
    }

    setBusy(true);
    setBanner(null, null);

    try {
      const response = await fetch(`/api/admin/products/${productForm.id}`, {
        method: 'DELETE'
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? 'Unable to delete product.');
      }

      await loadData();
      setSelectedProductId(null);
      setProductForm(blankProduct);
      setBanner('Product deleted.');
    } catch (deleteError) {
      setBanner(
        null,
        deleteError instanceof Error ? deleteError.message : 'Unable to delete product.'
      );
    } finally {
      setBusy(false);
    }
  };

  const saveVariant = async (payload: VariantFormState) => {
    if (!selectedProduct?.id) {
      return;
    }

    const response = await fetch(
      payload.id ? `/api/admin/variants/${payload.id}` : '/api/admin/variants',
      {
        method: payload.id ? 'PATCH' : 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          productId: selectedProduct.id,
          sku: payload.sku,
          title: payload.title,
          price: Number(payload.price),
          compareAtPrice: payload.compareAtPrice ? Number(payload.compareAtPrice) : null,
          stock: Number(payload.stock),
          inStock: payload.inStock,
          boardFormat: payload.boardFormat || null,
          setup: payload.setup || null,
          mountType: payload.mountType || null,
          artVariant: payload.artVariant || null,
          images: payload.image ? [payload.image] : []
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error ?? 'Unable to save variant.');
    }

    await loadData();
    setVariantDraft(blankVariant);
    setBanner('Variant saved.');
  };

  const deleteVariant = async (id: string) => {
    const response = await fetch(`/api/admin/variants/${id}`, {
      method: 'DELETE'
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error ?? 'Unable to delete variant.');
    }

    await loadData();
    setBanner('Variant deleted.');
  };

  if (!authenticated) {
    return (
      <section className="panel mx-auto max-w-xl rounded-[2rem] p-8">
        <p className="eyebrow">Protected route</p>
        <h1 className="mt-3 text-4xl font-bold">Admin login</h1>
        <p className="mt-4 text-sm leading-7 text-[var(--color-muted)]">
          Use the seeded admin user or your environment credentials to access product, variant, and
          order management.
        </p>

        {error ? (
          <div className="mt-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-100">
            {error}
          </div>
        ) : null}

        <div className="mt-6 space-y-4">
          <input
            value={loginForm.email}
            onChange={(event) =>
              setLoginForm((current) => ({ ...current, email: event.target.value }))
            }
            placeholder="Email"
            className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none"
          />
          <input
            type="password"
            value={loginForm.password}
            onChange={(event) =>
              setLoginForm((current) => ({ ...current, password: event.target.value }))
            }
            placeholder="Password"
            className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none"
          />
        </div>

        <button
          type="button"
          onClick={async () => {
            setBusy(true);
            setBanner(null, null);

            try {
              const response = await fetch('/api/admin/login', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify(loginForm)
              });
              const data = await response.json();

              if (!response.ok) {
                throw new Error(data.error ?? 'Unable to log in.');
              }

              window.location.reload();
            } catch (loginError) {
              setBanner(
                null,
                loginError instanceof Error ? loginError.message : 'Unable to log in.'
              );
            } finally {
              setBusy(false);
            }
          }}
          disabled={busy}
          className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-[var(--color-accent)] px-6 py-3 font-semibold text-black disabled:opacity-60"
        >
          {busy ? 'Checking credentials...' : 'Log in'}
        </button>
      </section>
    );
  }

  return (
    <section className="space-y-8">
      <div className="panel rounded-[1.8rem] p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="eyebrow">Control room</p>
            <h1 className="mt-2 text-4xl font-bold">Catalog and order management</h1>
            <p className="mt-3 text-sm leading-7 text-[var(--color-muted)]">
              Signed in as {email}. Public pages read from the live DB when it is configured and
              fall back to the generated snapshot otherwise.
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await fetch('/api/admin/logout', { method: 'POST' });
              window.location.reload();
            }}
            className="rounded-full border border-white/10 px-4 py-2 text-sm text-white"
          >
            Log out
          </button>
        </div>

        {!databaseConfigured ? (
          <div className="mt-6 rounded-[1.4rem] border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
            DATABASE_URL is not configured. The admin shell renders, but CRUD endpoints require
            Neon/Postgres.
          </div>
        ) : null}

        {message ? (
          <div className="mt-6 rounded-[1.4rem] border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
            {message}
          </div>
        ) : null}

        {error ? (
          <div className="mt-6 rounded-[1.4rem] border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-100">
            {error}
          </div>
        ) : null}
      </div>

      <div className="grid gap-8 xl:grid-cols-[0.35fr_0.65fr]">
        <aside className="panel rounded-[1.8rem] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow">Products</p>
              <h2 className="mt-2 text-2xl font-bold">{products.length} records</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedProductId(null);
                setProductForm(blankProduct);
              }}
              className="rounded-full border border-white/10 px-4 py-2 text-sm"
            >
              New
            </button>
          </div>

          <div className="mt-6 space-y-3">
            {products.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => setSelectedProductId(product.id ?? null)}
                className={`w-full rounded-[1.2rem] border px-4 py-4 text-left ${
                  selectedProductId === product.id
                    ? 'border-[var(--color-accent)] bg-[rgba(217,166,82,0.1)]'
                    : 'border-white/8 bg-black/20'
                }`}
              >
                <p className="text-xs uppercase tracking-[0.22em] text-[var(--color-muted)]">
                  {product.category}
                </p>
                <h3 className="pt-2 text-lg font-semibold">{product.name}</h3>
                <p className="pt-1 text-sm text-[var(--color-muted)]">{product.series}</p>
              </button>
            ))}
          </div>
        </aside>

        <div className="space-y-8">
          <section className="panel rounded-[1.8rem] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="eyebrow">Editor</p>
                <h2 className="mt-2 text-3xl font-bold">
                  {productForm.id ? 'Update product' : 'Create product'}
                </h2>
              </div>
              {productForm.id ? (
                <button
                  type="button"
                  onClick={deleteProduct}
                  disabled={busy}
                  className="rounded-full border border-white/10 px-4 py-2 text-sm"
                >
                  Delete
                </button>
              ) : null}
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <input
                value={productForm.name}
                onChange={(event) =>
                  setProductForm((current) => ({ ...current, name: event.target.value }))
                }
                placeholder="Product name"
                className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none"
              />
              <input
                value={productForm.slug}
                onChange={(event) =>
                  setProductForm((current) => ({ ...current, slug: event.target.value }))
                }
                placeholder="Slug"
                className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none"
              />
              <select
                value={productForm.category}
                onChange={(event) =>
                  setProductForm((current) => ({
                    ...current,
                    category: event.target.value as ProductCategory
                  }))
                }
                className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none"
              >
                {productCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <input
                value={productForm.series}
                onChange={(event) =>
                  setProductForm((current) => ({ ...current, series: event.target.value }))
                }
                placeholder="Series"
                className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none"
              />
              <input
                value={productForm.heroImage}
                onChange={(event) =>
                  setProductForm((current) => ({ ...current, heroImage: event.target.value }))
                }
                placeholder="Hero image URL"
                className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 outline-none md:col-span-2"
              />
              <textarea
                value={productForm.description}
                onChange={(event) =>
                  setProductForm((current) => ({ ...current, description: event.target.value }))
                }
                placeholder="Description"
                className="min-h-32 rounded-[1.4rem] border border-white/10 bg-black/20 px-4 py-3 outline-none md:col-span-2"
              />
              <textarea
                value={productForm.story}
                onChange={(event) =>
                  setProductForm((current) => ({ ...current, story: event.target.value }))
                }
                placeholder="Story"
                className="min-h-32 rounded-[1.4rem] border border-white/10 bg-black/20 px-4 py-3 outline-none md:col-span-2"
              />
              <textarea
                value={productForm.galleryText}
                onChange={(event) =>
                  setProductForm((current) => ({ ...current, galleryText: event.target.value }))
                }
                placeholder="Gallery image URLs, one per line"
                className="min-h-32 rounded-[1.4rem] border border-white/10 bg-black/20 px-4 py-3 outline-none"
              />
              <textarea
                value={productForm.badgesText}
                onChange={(event) =>
                  setProductForm((current) => ({ ...current, badgesText: event.target.value }))
                }
                placeholder="Badges, comma-separated"
                className="min-h-32 rounded-[1.4rem] border border-white/10 bg-black/20 px-4 py-3 outline-none"
              />
              <textarea
                value={productForm.specsText}
                onChange={(event) =>
                  setProductForm((current) => ({ ...current, specsText: event.target.value }))
                }
                placeholder="Specs. One per line: Label: Value"
                className="min-h-32 rounded-[1.4rem] border border-white/10 bg-black/20 px-4 py-3 outline-none md:col-span-2"
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-4 text-sm text-[var(--color-muted)]">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={productForm.featured}
                  onChange={(event) =>
                    setProductForm((current) => ({ ...current, featured: event.target.checked }))
                  }
                />
                Featured
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={productForm.active}
                  onChange={(event) =>
                    setProductForm((current) => ({ ...current, active: event.target.checked }))
                  }
                />
                Active
              </label>
            </div>

            <button
              type="button"
              onClick={saveProduct}
              disabled={busy || !databaseConfigured}
              className="mt-6 inline-flex rounded-full bg-[var(--color-accent)] px-5 py-3 font-semibold text-black disabled:opacity-60"
            >
              {busy ? 'Saving...' : 'Save product'}
            </button>
          </section>

          {selectedProduct ? (
            <section className="panel rounded-[1.8rem] p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="eyebrow">Variants</p>
                  <h2 className="mt-2 text-3xl font-bold">{selectedProduct.name}</h2>
                </div>
                <p className="text-sm text-[var(--color-muted)]">
                  {selectedProduct.variants.length} variants
                </p>
              </div>

              <div className="mt-6 space-y-4">
                {selectedProduct.variants.map((variant) => (
                  <VariantEditor
                    key={variant.id}
                    variant={variant}
                    onSave={saveVariant}
                    onDelete={deleteVariant}
                  />
                ))}
              </div>

              <div className="mt-8 rounded-[1.5rem] border border-dashed border-white/10 p-5">
                <p className="eyebrow">New variant</p>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <input
                    value={variantDraft.title}
                    onChange={(event) =>
                      setVariantDraft((current) => ({ ...current, title: event.target.value }))
                    }
                    placeholder="Variant title"
                    className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 outline-none"
                  />
                  <input
                    value={variantDraft.sku}
                    onChange={(event) =>
                      setVariantDraft((current) => ({ ...current, sku: event.target.value }))
                    }
                    placeholder="SKU"
                    className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 outline-none"
                  />
                  <input
                    value={variantDraft.price}
                    onChange={(event) =>
                      setVariantDraft((current) => ({ ...current, price: event.target.value }))
                    }
                    placeholder="Price"
                    className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 outline-none"
                  />
                  <input
                    value={variantDraft.compareAtPrice}
                    onChange={(event) =>
                      setVariantDraft((current) => ({
                        ...current,
                        compareAtPrice: event.target.value
                      }))
                    }
                    placeholder="Compare at"
                    className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 outline-none"
                  />
                  <input
                    value={variantDraft.stock}
                    onChange={(event) =>
                      setVariantDraft((current) => ({ ...current, stock: event.target.value }))
                    }
                    placeholder="Stock"
                    className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 outline-none"
                  />
                  <input
                    value={variantDraft.boardFormat}
                    onChange={(event) =>
                      setVariantDraft((current) => ({
                        ...current,
                        boardFormat: event.target.value
                      }))
                    }
                    placeholder="Board format"
                    className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 outline-none"
                  />
                  <input
                    value={variantDraft.setup}
                    onChange={(event) =>
                      setVariantDraft((current) => ({ ...current, setup: event.target.value }))
                    }
                    placeholder="Setup"
                    className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 outline-none"
                  />
                  <input
                    value={variantDraft.mountType}
                    onChange={(event) =>
                      setVariantDraft((current) => ({
                        ...current,
                        mountType: event.target.value
                      }))
                    }
                    placeholder="Mount type"
                    className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 outline-none"
                  />
                  <input
                    value={variantDraft.artVariant}
                    onChange={(event) =>
                      setVariantDraft((current) => ({
                        ...current,
                        artVariant: event.target.value
                      }))
                    }
                    placeholder="Art variant"
                    className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 outline-none"
                  />
                  <input
                    value={variantDraft.image}
                    onChange={(event) =>
                      setVariantDraft((current) => ({ ...current, image: event.target.value }))
                    }
                    placeholder="Primary image URL"
                    className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 outline-none"
                  />
                </div>

                <label className="mt-4 flex items-center gap-2 text-sm text-[var(--color-muted)]">
                  <input
                    type="checkbox"
                    checked={variantDraft.inStock}
                    onChange={(event) =>
                      setVariantDraft((current) => ({ ...current, inStock: event.target.checked }))
                    }
                  />
                  Variant is in stock
                </label>

                <button
                  type="button"
                  disabled={!databaseConfigured}
                  onClick={async () => {
                    await saveVariant(variantDraft);
                  }}
                  className="mt-4 rounded-full bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-black disabled:opacity-60"
                >
                  Add variant
                </button>
              </div>
            </section>
          ) : null}

          <section className="panel rounded-[1.8rem] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="eyebrow">Orders</p>
                <h2 className="mt-2 text-3xl font-bold">{orders.length} recent orders</h2>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {orders.length === 0 ? (
                <div className="rounded-[1.4rem] border border-dashed border-white/10 p-5 text-sm text-[var(--color-muted)]">
                  No orders yet.
                </div>
              ) : null}

              {orders.map((order) => (
                <article key={order.id} className="rounded-[1.4rem] border border-white/8 bg-black/20 p-5">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-[0.22em] text-[var(--color-muted)]">
                        {order.status}
                      </p>
                      <h3 className="pt-2 text-xl font-semibold">{order.customerName}</h3>
                      <p className="pt-1 text-sm text-[var(--color-muted)]">{order.customerEmail}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold">{formatPrice(order.total)}</p>
                      <p className="text-sm text-[var(--color-muted)]">
                        {new Date(order.createdAt).toLocaleString('pt-BR')}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 text-sm text-[var(--color-muted)]">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-4">
                        <span>
                          {item.quantity}x {item.productName} · {item.variantTitle}
                        </span>
                        <span>{formatPrice(item.lineTotal)}</span>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
