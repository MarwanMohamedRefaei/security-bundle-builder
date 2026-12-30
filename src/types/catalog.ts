/**
 * Types describing `src/data/catalog.json`, which cannot hold comments itself.
 * All prices are integer cents, which avoids floating-point rounding in totals.
 */
import type { BundleState } from './bundle';

/** A color option. Each one has its own quantity. */
export interface Variant {
  id: string;
  label: string;
  /** Thumbnail shown on the color chip. */
  swatch: string;
  /** Full-size image for this color, when one exists. */
  image?: string;
}

/** Anything that can be added to the bundle, including plans. */
export interface Product {
  id: string;
  /** The accordion step whose cards include this product. */
  stepId: string;
  /** The review-panel heading this product is listed under. */
  categoryId: string;
  /** Plans are added or removed rather than counted. */
  kind?: 'plan';
  name: string;
  /** Part of the name shown in the brand color. */
  nameAccent?: string;
  description: string;
  learnMoreUrl: string;
  image: string;
  /** Discount label, e.g. "Save 22%". */
  badge?: string;
  /** Unit price shown on the product card. */
  price: number;
  /** Struck-through unit price shown on the product card. */
  compareAtPrice?: number;
  /** Unit price charged in the bundle, when it differs from the card price. */
  bundlePrice?: number;
  bundleCompareAtPrice?: number;
  /** Appended to prices, e.g. "/mo". */
  priceSuffix?: string;
  /** Omitted for products with no color options. */
  variants?: Variant[];
  /** Always in the bundle; its quantity cannot be changed. */
  required?: boolean;
  /** Tells the shopper why the quantity is fixed. */
  requiredReason?: string;
  /** Defaults to DEFAULT_MAX_QUANTITY in `state/quantities.ts`. */
  maxQuantity?: number;
  /** Per-card spacing from the design, in px. */
  layout?: { mediaGap?: number; bodyWidth?: number; stacked?: StackedLayout };
}

/** Image placement on the wide layout's vertical cards, in px at the design's full width. */
export interface StackedLayout {
  mediaHeight: number;
  imageSize: number;
  /** Moves the image off center, e.g. to clear the badge. */
  offsetX?: number;
  offsetY?: number;
  /** Uses the smaller of the design's two text sizes. */
  smallText?: boolean;
}

/** One section of the builder accordion. */
export interface Step {
  id: string;
  title: string;
  icon: string;
}

/** One heading in the review panel. */
export interface Category {
  id: string;
  title: string;
  /** Used on small screens. */
  titleCompact?: string;
}

/** The whole JSON file. Steps, categories and products render in array order. */
export interface Catalog {
  steps: Step[];
  categories: Category[];
  products: Product[];
  shipping: { label: string; icon: string; price: number; compareAtPrice?: number };
  /** Monthly instalment as a fraction of the total. */
  financing: { monthlyFactor: number };
  /** Satisfaction badge, with the text shown beside it on wide screens. */
  guarantee: { image: string; alt: string; title: string; text: string };
  /** The configuration shown to a shopper with nothing saved. */
  initialState: BundleState;
}
