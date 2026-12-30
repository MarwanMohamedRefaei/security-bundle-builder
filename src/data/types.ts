/** All prices are integer cents. */
export interface Variant {
  id: string;
  label: string;
  swatch: string;
  /** Full-size image for this color, when one exists. */
  image?: string;
}

export interface Product {
  id: string;
  stepId: string;
  categoryId: string;
  /** Plans are added or removed rather than counted. */
  kind?: 'plan';
  name: string;
  /** Part of the name shown in the brand color. */
  nameAccent?: string;
  description: string;
  learnMoreUrl: string;
  image: string;
  badge?: string;
  /** Unit price shown on the product card. */
  price: number;
  compareAtPrice?: number;
  /** Unit price charged in the bundle, when it differs from the card price. */
  bundlePrice?: number;
  bundleCompareAtPrice?: number;
  priceSuffix?: string;
  variants?: Variant[];
  /** Always in the bundle; its quantity cannot be changed. */
  required?: boolean;
  /** Tells the shopper why the quantity is fixed. */
  requiredReason?: string;
  maxQuantity?: number;
  /** Per-card spacing from the design, in px. */
  layout?: { mediaGap?: number; bodyWidth?: number };
}

export interface Step {
  id: string;
  title: string;
  icon: string;
}

export interface Category {
  id: string;
  title: string;
  /** Used on small screens. */
  titleCompact?: string;
}

/** productId -> variantId -> quantity */
export type Quantities = Record<string, Record<string, number>>;

export interface BundleState {
  openStepId: string | null;
  /** Colours the shopper has picked. Products not listed fall back to their first variant. */
  activeVariants: Record<string, string>;
  quantities: Quantities;
}

export interface Catalog {
  steps: Step[];
  categories: Category[];
  products: Product[];
  shipping: { label: string; icon: string; price: number; compareAtPrice?: number };
  /** Monthly instalment as a fraction of the total. */
  financing: { monthlyFactor: number };
  guarantee: { image: string; alt: string; title: string; text: string };
  initialState: BundleState;
}
