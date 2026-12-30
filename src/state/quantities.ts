/**
 * Rules for reading and limiting quantities, shared by the reducer, the
 * selectors, storage and the UI.
 */
import type { VariantQuantities } from '@/types/bundle';
import type { Product } from '@/types/catalog';

/** Variant key for products that have no color options. */
export const DEFAULT_VARIANT = 'default';

/** Upper limit for products that do not set their own. */
const DEFAULT_MAX_QUANTITY = 99;

/** The keys a product's quantities are stored under, in display order. */
export const variantIds = (product: Product) =>
  product.variants?.map((v) => v.id) ?? [DEFAULT_VARIANT];

/** The most of one variant a shopper can add. */
export const maxQuantity = (product: Product) => product.maxQuantity ?? DEFAULT_MAX_QUANTITY;

/** Limits a quantity to what the product allows. Required products never drop below 1. */
export function clampQuantity(product: Product, quantity: number) {
  const min = product.required ? 1 : 0;
  return Math.min(maxQuantity(product), Math.max(min, Math.trunc(quantity)));
}

/** The variant a card's stepper edits: the picked color, or the first one until a pick is made. */
export const resolveVariantId = (product: Product, pickedId?: string) =>
  pickedId ?? variantIds(product)[0] ?? DEFAULT_VARIANT;

/** The count for one variant; 0 if it was never added. */
export const getQuantity = (quantities: VariantQuantities | undefined, variantId: string) =>
  quantities?.[variantId] ?? 0;

/** The count across every color of a product. */
export const getTotalQuantity = (product: Product, quantities: VariantQuantities | undefined) =>
  variantIds(product).reduce((sum, id) => sum + getQuantity(quantities, id), 0);
