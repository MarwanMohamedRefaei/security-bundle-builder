/**
 * Typed access to the product catalog. To load it from an API instead, replace
 * this module; components receive the catalog through props.
 */
import type { Catalog } from '@/types/catalog';
import data from './catalog.json';

export const catalog = data as Catalog;
