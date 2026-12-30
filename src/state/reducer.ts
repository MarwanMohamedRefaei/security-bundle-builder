/**
 * State transitions for the bundle. Cards and review lines dispatch the same
 * actions, which is what keeps their steppers in sync.
 */
import type { BundleState } from '@/types/bundle';
import type { Catalog } from '@/types/catalog';
import { clampQuantity, variantIds } from './quantities';

/** Everything a shopper can do to the bundle. */
export type BundleAction =
  /** Expands a step, or collapses it if it is already open. */
  | { type: 'toggleStep'; stepId: string }
  /** Expands a step, collapsing any other. Used by the Next buttons. */
  | { type: 'openStep'; stepId: string }
  /** Points the card's stepper at another color. Changes no quantities. */
  | { type: 'selectVariant'; productId: string; variantId: string }
  /** Sets the count of one variant. */
  | { type: 'setQuantity'; productId: string; variantId: string; quantity: number };

/**
 * Creates the reducer for a catalog. `setQuantity` ignores unknown products or
 * variants and clamps the rest, so callers can pass `quantity + 1` unchecked.
 */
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
