import { expect, test } from 'vitest';
import type { Product } from '@/types/catalog';
import { clampQuantity, getTotalQuantity, resolveVariantId } from './quantities';

const product: Product = {
  id: 'cam',
  stepId: 'cameras',
  categoryId: 'cameras',
  name: 'Cam',
  description: '',
  learnMoreUrl: '',
  image: '',
  price: 1000,
  variants: [
    { id: 'red', label: 'Red', swatch: '' },
    { id: 'blue', label: 'Blue', swatch: '' },
  ],
};

test.each([
  ['below zero', product, -1, 0],
  ['in range', product, 5, 5],
  ['fractional', product, 2.7, 2],
  ['above the default limit', product, 1000, 99],
  ['above its own limit', { ...product, maxQuantity: 3 }, 4, 3],
  ['a required product at zero', { ...product, required: true }, 0, 1],
])('clamps a quantity %s', (_, item, quantity, expected) => {
  expect(clampQuantity(item, quantity)).toBe(expected);
});

test('uses the picked color, or the first one before a pick', () => {
  expect(resolveVariantId(product, 'blue')).toBe('blue');
  expect(resolveVariantId(product)).toBe('red');
  expect(resolveVariantId({ ...product, variants: undefined })).toBe('default');
});

test('adds up every color of a product', () => {
  expect(getTotalQuantity(product, { red: 2, blue: 3 })).toBe(5);
  expect(getTotalQuantity(product, undefined)).toBe(0);
});
