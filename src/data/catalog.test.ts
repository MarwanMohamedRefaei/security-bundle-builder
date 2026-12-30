/**
 * Checks on catalog.json itself. TypeScript cannot verify ids or file paths in
 * JSON, and a typo in either would silently hide a product or break an image.
 */
import { existsSync } from 'node:fs';
import { expect, test } from 'vitest';
import { clampQuantity, variantIds } from '@/state/quantities';
import { catalog } from './catalog';

const { steps, categories, products, shipping, guarantee, initialState } = catalog;
const ids = (items: { id: string }[]) => items.map((item) => item.id);

test('ids are unique', () => {
  const lists = [steps, categories, products, ...products.map((p) => p.variants ?? [])];
  for (const list of lists) expect(new Set(ids(list)).size).toBe(list.length);
});

test.each(products)('$id is valid', (product) => {
  expect(ids(steps)).toContain(product.stepId);
  expect(ids(categories)).toContain(product.categoryId);

  const prices = [
    product.price,
    product.compareAtPrice,
    product.bundlePrice,
    product.bundleCompareAtPrice,
  ].filter((price) => price !== undefined);
  for (const price of prices) expect(Number.isInteger(price) && price >= 0).toBe(true);
  expect(product.compareAtPrice ?? Infinity).toBeGreaterThan(product.price);
});

test('every image exists', () => {
  const paths = [
    shipping.icon,
    guarantee.image,
    ...steps.map((step) => step.icon),
    ...products.flatMap((p) => [
      p.image,
      ...(p.variants ?? []).flatMap((v) => [v.swatch, v.image ?? v.swatch]),
    ]),
  ];
  expect(paths.filter((path) => !existsSync(`public${path}`))).toEqual([]);
});

test('the initial state is one a shopper could build', () => {
  expect(ids(steps)).toContain(initialState.openStepId);
  const variantsOf = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    return product ? variantIds(product) : [];
  };
  for (const [productId, variantId] of Object.entries(initialState.activeVariants))
    expect(variantsOf(productId)).toContain(variantId);
  for (const [productId, quantities] of Object.entries(initialState.quantities)) {
    const product = products.find((p) => p.id === productId);
    for (const [variantId, quantity] of Object.entries(quantities)) {
      expect(variantsOf(productId)).toContain(variantId);
      expect(product && clampQuantity(product, quantity)).toBe(quantity);
    }
  }
});
