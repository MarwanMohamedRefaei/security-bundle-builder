/**
 * Types for the shopper's configuration: the only state the app stores.
 */

/** productId -> variantId -> quantity */
export type Quantities = Record<string, Record<string, number>>;

/** Everything needed to redraw the page, and exactly what "Save my system" persists. */
export interface BundleState {
  /** The expanded accordion step, or null when all are collapsed. */
  openStepId: string | null;
  /** Colours the shopper has picked. Products not listed fall back to their first variant. */
  activeVariants: Record<string, string>;
  /** Counts per color, so each color of a product is tracked on its own. */
  quantities: Quantities;
}
