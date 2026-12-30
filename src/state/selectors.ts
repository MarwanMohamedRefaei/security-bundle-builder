/**
 * Values derived from the state for display. Nothing here is stored, so counts,
 * review lines and totals always agree with the quantities.
 */
import type { BundleState } from '@/types/bundle';
import type { Catalog, Category, Product, Variant } from '@/types/catalog';
import { DEFAULT_VARIANT, getQuantity, getTotalQuantity, variantIds } from './quantities';

/** Number of distinct products chosen in a step; colors of one product count once. */
export const countSelected = (catalog: Catalog, state: BundleState, stepId: string) =>
  catalog.products.filter(
    (p) => p.stepId === stepId && getTotalQuantity(p, state.quantities[p.id]) > 0,
  ).length;

/** One row in the review panel. */
export interface ReviewLine {
  /** Unique per product and variant; used as the React key. */
  key: string;
  product: Product;
  variantId: string;
  /** Set only when the color is needed to tell lines apart. */
  variantLabel?: string;
  image: string;
  quantity: number;
  /** Line totals in cents: bundle unit price times quantity. */
  total: number;
  compareAtTotal?: number;
}

/** Prices use the bundle price where one is set, as the design does for the Pan v3. */
function buildLine(
  product: Product,
  variant: Variant | undefined,
  quantity: number,
  showLabel: boolean,
): ReviewLine {
  const variantId = variant?.id ?? DEFAULT_VARIANT;
  const isFirstVariant = variant === product.variants?.[0];
  const compareAt = product.bundleCompareAtPrice ?? product.compareAtPrice;
  return {
    key: `${product.id}:${variantId}`,
    product,
    variantId,
    variantLabel: showLabel ? variant?.label : undefined,
    // Prefer a full-size photo of the color; fall back to its swatch.
    image: variant?.image ?? (isFirstVariant ? product.image : variant?.swatch) ?? product.image,
    quantity,
    total: (product.bundlePrice ?? product.price) * quantity,
    compareAtTotal: compareAt === undefined ? undefined : compareAt * quantity,
  };
}

/** One line per variant with a quantity above zero. */
export function getReviewLines(catalog: Catalog, state: BundleState): ReviewLine[] {
  return catalog.products.flatMap((product) => {
    const quantities = state.quantities[product.id];
    const chosen = variantIds(product).filter((id) => getQuantity(quantities, id) > 0);
    return chosen.map((id) =>
      buildLine(
        product,
        product.variants?.find((v) => v.id === id),
        getQuantity(quantities, id),
        chosen.length > 1 || id !== variantIds(product)[0],
      ),
    );
  });
}

/** Lines under their category headings, leaving out empty categories. */
export function getReviewGroups(
  catalog: Catalog,
  lines: ReviewLine[],
): { category: Category; lines: ReviewLine[] }[] {
  return catalog.categories
    .map((category) => ({
      category,
      lines: lines.filter((line) => line.product.categoryId === category.id),
    }))
    .filter((group) => group.lines.length > 0);
}

/**
 * The design's totals include the first month of the plan and leave the waived
 * shipping fee out of the struck-through price, so both are done here too.
 *
 * All amounts are in cents.
 */
export function getTotals(catalog: Catalog, lines: ReviewLine[]) {
  const total = lines.reduce((sum, l) => sum + l.total, catalog.shipping.price);
  const compareAtTotal = lines.reduce(
    (sum, l) => sum + (l.compareAtTotal ?? l.total),
    catalog.shipping.price,
  );
  return {
    total,
    compareAtTotal,
    savings: compareAtTotal - total,
    monthly: Math.round(total * catalog.financing.monthlyFactor),
  };
}
