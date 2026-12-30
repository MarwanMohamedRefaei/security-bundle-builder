import { expect, test } from 'vitest';
import { catalog } from '@/data/catalog';
import type { BundleState, Quantities } from '@/types/bundle';
import { countSelected, getReviewGroups, getReviewLines, getTotals } from './selectors';

const stateWith = (quantities: Quantities): BundleState => ({
  openStepId: null,
  activeVariants: {},
  quantities,
});
const linesFor = (quantities: Quantities) => getReviewLines(catalog, stateWith(quantities));

test('matches the totals in the design', () => {
  expect(getTotals(catalog, getReviewLines(catalog, catalog.initialState))).toEqual({
    total: 18789,
    compareAtTotal: 23881,
    savings: 5092,
    monthly: 1919,
  });
});

test('an empty bundle costs nothing', () => {
  const totals = getTotals(catalog, linesFor({}));
  expect(totals).toEqual({ total: 0, compareAtTotal: 0, savings: 0, monthly: 0 });
});

test('charges the bundle price where there is one', () => {
  const [line] = linesFor({ 'cam-pan-v3': { white: 3 } });
  expect(line).toMatchObject({ total: 3 * 2399, compareAtTotal: 3 * 2899 });
});

test('names the color only when it is needed', () => {
  const labels = (quantities: Quantities) => linesFor(quantities).map((l) => l.variantLabel);
  expect(labels({ 'cam-v4': { white: 1 } })).toEqual([undefined]);
  expect(labels({ 'cam-v4': { white: 0, black: 1 } })).toEqual(['Black']);
  expect(labels({ 'cam-v4': { white: 1, black: 1 } })).toEqual(['White', 'Black']);
});

test('counts distinct products, not units or colors', () => {
  const state = stateWith({ 'cam-v4': { white: 2, black: 1 }, 'cam-pan-v3': { white: 0 } });
  expect(countSelected(catalog, state, 'cameras')).toBe(1);
});

test('groups lines in category order and leaves out empty categories', () => {
  const lines = linesFor({ 'cam-unlimited': { default: 1 }, 'cam-v4': { white: 1 } });
  const ids = getReviewGroups(catalog, lines).map((group) => group.category.id);
  expect(ids).toEqual(['cameras', 'plan']);
});
