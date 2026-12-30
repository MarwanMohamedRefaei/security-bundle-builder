import type { BundleState, Catalog } from '../data/types';
import { clampQuantity, variantIds } from './bundle';

const STORAGE_KEY = 'bundle-builder:system';
const VERSION = 1;

type Dict = Record<string, unknown>;
const asDict = (value: unknown): Dict =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Dict) : {};

/** Rebuilds a state from stored data, dropping anything the catalog no longer knows about. */
function sanitize(catalog: Catalog, raw: Dict): BundleState {
  const activeVariants: BundleState['activeVariants'] = {};
  const quantities: BundleState['quantities'] = {};
  const rawActive = asDict(raw.activeVariants);
  const rawQuantities = asDict(raw.quantities);

  for (const product of catalog.products) {
    const ids = variantIds(product);
    const active = rawActive[product.id];
    if (typeof active === 'string' && ids.includes(active)) activeVariants[product.id] = active;

    const stored = asDict(rawQuantities[product.id]);
    quantities[product.id] = Object.fromEntries(
      ids.map((id) => {
        const value = stored[id];
        return [id, clampQuantity(product, Number.isFinite(value) ? (value as number) : 0)];
      }),
    );
  }

  const openStepId = catalog.steps.find((s) => s.id === raw.openStepId)?.id ?? null;
  return { openStepId, activeVariants, quantities };
}

/** Returns false when the browser refuses to store data. */
export function saveSystem(state: BundleState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, state }));
    return true;
  } catch {
    return false;
  }
}

export function loadSystem(catalog: Catalog): BundleState | null {
  try {
    const saved = asDict(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'));
    if (saved.version !== VERSION || typeof saved.state !== 'object') return null;
    return sanitize(catalog, asDict(saved.state));
  } catch {
    return null;
  }
}
