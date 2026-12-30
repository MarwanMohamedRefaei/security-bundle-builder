/**
 * Types for the shopper's configuration: the only state the app stores.
 */

/** One product's counts: variantId -> quantity. */
export type VariantQuantities = Record<string, number>;

/** Every product's counts: productId -> variantId -> quantity. */
export type Quantities = Record<string, VariantQuantities>;

/** Everything needed to redraw the page, and exactly what "Save my system" persists. */
export interface BundleState {
  /** The expanded accordion step, or null when all are collapsed. */
  openStepId: string | null;
  /** Colors the shopper has picked. Products not listed fall back to their first variant. */
  activeVariants: Record<string, string>;
  /** Counts per color, so each color of a product is tracked on its own. */
  quantities: Quantities;
}
