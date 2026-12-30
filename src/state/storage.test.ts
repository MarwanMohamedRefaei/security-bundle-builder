import { beforeEach, expect, test, vi } from 'vitest';
import { catalog } from '@/data/catalog';
import { loadSystem, saveSystem } from './storage';

const KEY = 'bundle-builder:system';
const store = (value: unknown) => localStorage.setItem(KEY, JSON.stringify(value));

beforeEach(() => localStorage.clear());

test('restores what was saved', () => {
  const state = {
    ...catalog.initialState,
    openStepId: 'sensors',
    activeVariants: { 'cam-v4': 'black' },
  };
  expect(saveSystem(state)).toBe(true);
  expect(loadSystem(catalog)).toMatchObject(state);
});

test('returns null when nothing usable is saved', () => {
  expect(loadSystem(catalog)).toBeNull();
  localStorage.setItem(KEY, '{oops');
  expect(loadSystem(catalog)).toBeNull();
  store({ version: 0, state: catalog.initialState });
  expect(loadSystem(catalog)).toBeNull();
});

test('repairs values the catalog does not allow', () => {
  store({
    version: 1,
    state: {
      openStepId: 'gone',
      activeVariants: { 'cam-v4': 'pink' },
      quantities: { gone: { x: 3 }, 'cam-v4': { white: -4, grey: 500, black: 'a' } },
    },
  });
  const state = loadSystem(catalog);
  expect(state).toMatchObject({ openStepId: null, activeVariants: {} });
  expect(state?.quantities).not.toHaveProperty('gone');
  expect(state?.quantities['cam-v4']).toEqual({ white: 0, grey: 99, black: 0 });
  expect(state?.quantities['sense-hub']).toEqual({ default: 1 });
});

test('reports when the browser refuses to save', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Quota exceeded', 'QuotaExceededError');
  });
  expect(saveSystem(catalog.initialState)).toBe(false);
});
