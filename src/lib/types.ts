export type ProductCategory =
  | 'boards'
  | 'wheels'
  | 'trucks'
  | 'bearings'
  | 'accessories'
  | 'footwear';

export type BoardFormat = 'shape' | 'complete' | 'signature' | null;

export type ProductSpec = {
  label: string;
  value: string;
};

export type ProductVariant = {
  id: string;
  sourceId?: number | null;
  sourceSlug?: string | null;
  sourceUrl?: string | null;
  sku: string;
  title: string;
  price: number;
  compareAtPrice: number | null;
  inStock: boolean;
  stock: number;
  boardFormat: BoardFormat;
  setup: string | null;
  mountType: string | null;
  artVariant: string | null;
  images: string[];
};

export type CatalogProduct = {
  id?: string;
  slug: string;
  name: string;
  category: ProductCategory;
  series: string;
  featured: boolean;
  active: boolean;
  description: string;
  story: string;
  heroImage: string;
  gallery: string[];
  badges: string[];
  specs: ProductSpec[];
  variants: ProductVariant[];
};

export type CatalogSnapshot = {
  generatedAt: string;
  sourceUrl: string;
  sourceCount: number;
  productCount: number;
  products: CatalogProduct[];
};

export type CartItem = {
  productSlug: string;
  productName: string;
  category: ProductCategory;
  variantId: string;
  variantTitle: string;
  price: number;
  compareAtPrice: number | null;
  quantity: number;
  image: string;
};

export type CheckoutAddress = {
  recipient: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

export type CheckoutCustomer = {
  name: string;
  email: string;
  phone?: string;
  notes?: string;
  shippingAddress: CheckoutAddress;
};

export type CheckoutPayload = {
  customer: CheckoutCustomer;
  items: CartItem[];
};
