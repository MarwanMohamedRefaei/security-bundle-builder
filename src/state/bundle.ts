import type { BundleState, Catalog, Category, Product, Variant } from '../data/types';

/** Variant key for products that have no color options. */
export const DEFAULT_VARIANT = 'default';
const DEFAULT_MAX_QUANTITY = 99;

export type BundleAction =
  | { type: 'toggleStep'; stepId: string }
  | { type: 'openStep'; stepId: string }
  | { type: 'selectVariant'; productId: string; variantId: string }
  | { type: 'setQuantity'; productId: string; variantId: string; quantity: number };

export const variantIds = (product: Product) =>
  product.variants?.map((v) => v.id) ?? [DEFAULT_VARIANT];

export const maxQuantity = (product: Product) => product.maxQuantity ?? DEFAULT_MAX_QUANTITY;

export function clampQuantity(product: Product, quantity: number) {
  const min = product.required ? 1 : 0;
  return Math.min(maxQuantity(product), Math.max(min, Math.trunc(quantity)));
}

export const getQuantity = (state: BundleState, productId: string, variantId: string) =>
  state.quantities[productId]?.[variantId] ?? 0;

/** The variant the card's stepper is bound to. */
export const getActiveVariantId = (state: BundleState, product: Product) =>
  state.activeVariants[product.id] ?? variantIds(product)[0] ?? DEFAULT_VARIANT;

export const getProductQuantity = (state: BundleState, product: Product) =>
  variantIds(product).reduce((sum, id) => sum + getQuantity(state, product.id, id), 0);

export const createBundleReducer =
  (catalog: Catalog) =>
  (state: BundleState, action: BundleAction): BundleState => {
    switch (action.type) {
      case 'toggleStep':
        return { ...state, openStepId: state.openStepId === action.stepId ? null : action.stepId };
      case 'openStep':
        return { ...state, openStepId: action.stepId };
      case 'selectVariant':
        return {
          ...state,
          activeVariants: { ...state.activeVariants, [action.productId]: action.variantId },
        };
      case 'setQuantity': {
        const product = catalog.products.find((p) => p.id === action.productId);
        if (!product || !variantIds(product).includes(action.variantId)) return state;
        return {
          ...state,
          quantities: {
            ...state.quantities,
            [product.id]: {
              ...state.quantities[product.id],
              [action.variantId]: clampQuantity(product, action.quantity),
            },
          },
        };
      }
    }
  };

/** Number of distinct products chosen in a step; colors of one product count once. */
export const countSelected = (catalog: Catalog, state: BundleState, stepId: string) =>
  catalog.products.filter((p) => p.stepId === stepId && getProductQuantity(state, p) > 0).length;

export interface ReviewLine {
  key: string;
  product: Product;
  variantId: string;
  /** Set only when the color is needed to tell lines apart. */
  variantLabel?: string;
  image: string;
  quantity: number;
  total: number;
  compareAtTotal?: number;
}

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
    image: variant?.image ?? (isFirstVariant ? product.image : variant?.swatch) ?? product.image,
    quantity,
    total: (product.bundlePrice ?? product.price) * quantity,
    compareAtTotal: compareAt === undefined ? undefined : compareAt * quantity,
  };
}

/** One line per variant with a quantity above zero. */
export function getReviewLines(catalog: Catalog, state: BundleState): ReviewLine[] {
  return catalog.products.flatMap((product) => {
    const chosen = variantIds(product).filter((id) => getQuantity(state, product.id, id) > 0);
    return chosen.map((id) =>
      buildLine(
        product,
        product.variants?.find((v) => v.id === id),
        getQuantity(state, product.id, id),
        chosen.length > 1 || id !== variantIds(product)[0],
      ),
    );
  });
}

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
