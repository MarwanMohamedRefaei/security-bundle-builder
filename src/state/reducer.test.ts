import { expect, test } from 'vitest';
import { catalog } from '@/data/catalog';
import { createBundleReducer } from './reducer';

const reduce = createBundleReducer(catalog);
const initial = catalog.initialState;

test('changes one color without touching the others', () => {
  const next = reduce(initial, {
    type: 'setQuantity',
    productId: 'cam-v4',
    variantId: 'black',
    quantity: 2,
  });
  expect(next.quantities['cam-v4']).toEqual({ white: 1, black: 2 });
  expect(initial.quantities['cam-v4']).toEqual({ white: 1 });
});

test('picking a color changes no quantities', () => {
  const next = reduce(initial, {
    type: 'selectVariant',
    productId: 'cam-v4',
    variantId: 'black',
  });
  expect(next.activeVariants['cam-v4']).toBe('black');
  expect(next.quantities).toBe(initial.quantities);
});

test('ignores unknown products and colors', () => {
  const set = { type: 'setQuantity', quantity: 1 } as const;
  expect(reduce(initial, { ...set, productId: 'nope', variantId: 'white' })).toBe(initial);
  expect(reduce(initial, { ...set, productId: 'cam-v4', variantId: 'pink' })).toBe(initial);
});

test('opens one step at a time and collapses the open one', () => {
  const plan = reduce(initial, { type: 'toggleStep', stepId: 'plan' });
  expect(plan.openStepId).toBe('plan');
  expect(reduce(plan, { type: 'toggleStep', stepId: 'plan' }).openStepId).toBeNull();
  expect(reduce(plan, { type: 'openStep', stepId: 'plan' }).openStepId).toBe('plan');
});
