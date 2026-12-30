import type { CSSProperties, Dispatch } from 'react';
import { QuantityStepper } from '@/components/QuantityStepper/QuantityStepper';
import { formatPrice } from '@/lib/format';
import {
  getActiveVariantId,
  getProductQuantity,
  getQuantity,
  maxQuantity,
} from '@/state/quantities';
import type { BundleAction } from '@/state/reducer';
import type { BundleState } from '@/types/bundle';
import type { Product } from '@/types/catalog';
import styles from './ProductCard.module.css';
import { VariantSelector } from './VariantSelector';

interface Props {
  product: Product;
  state: BundleState;
  dispatch: Dispatch<BundleAction>;
}

/**
 * A product in the builder. The stepper edits whichever color is active, while
 * the selected border shows if any color has been added. Badge, colors and
 * compare-at price appear only when the catalog provides them.
 */
export function ProductCard({ product, state, dispatch }: Props) {
  const variantId = getActiveVariantId(state, product);
  const variant = product.variants?.find((v) => v.id === variantId);
  const quantity = getQuantity(state, product.id, variantId);
  const isSelected = getProductQuantity(state, product) > 0;
  const setQuantity = (next: number) =>
    dispatch({ type: 'setQuantity', productId: product.id, variantId, quantity: next });

  // Passed as custom properties so container queries can still override them.
  const layout = {
    '--media-gap': product.layout?.mediaGap && `${product.layout.mediaGap}px`,
    '--body-width': product.layout?.bodyWidth && `${product.layout.bodyWidth}px`,
  } as CSSProperties;

  return (
    <article
      className={isSelected ? `${styles.card} ${styles.selected}` : styles.card}
      style={layout}
      aria-label={product.name}
    >
      <div className={styles.media}>
        <img src={variant?.image ?? product.image} alt="" />
        {product.badge && <span className={styles.badge}>{product.badge}</span>}
      </div>
      <div className={styles.body}>
        <h3 className={styles.name}>{product.name}</h3>
        <p className={styles.description}>
          {product.description}{' '}
          <a
            href={product.learnMoreUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={`Learn More about ${product.name}`}
          >
            Learn More
          </a>
        </p>
        {product.variants && (
          <VariantSelector
            productId={product.id}
            productName={product.name}
            variants={product.variants}
            selectedId={state.activeVariants[product.id]}
            onSelect={(id) =>
              dispatch({ type: 'selectVariant', productId: product.id, variantId: id })
            }
          />
        )}
        <div className={styles.footer}>
          {product.kind === 'plan' ? (
            <button
              type="button"
              className={styles.planButton}
              aria-label={`${quantity > 0 ? 'Remove' : 'Add'} ${product.name}`}
              onClick={() => setQuantity(quantity > 0 ? 0 : 1)}
            >
              {quantity > 0 ? 'Remove' : 'Add plan'}
            </button>
          ) : (
            <QuantityStepper
              appearance="card"
              label={variant ? `${product.name}, ${variant.label}` : product.name}
              quantity={quantity}
              max={maxQuantity(product)}
              locked={product.required}
              lockedReason={product.requiredReason}
              onChange={setQuantity}
            />
          )}
          <p className={styles.price}>
            {product.compareAtPrice !== undefined && (
              <s>
                <span className="visually-hidden">Was </span>
                {formatPrice(product.compareAtPrice, product.priceSuffix)}
              </s>
            )}
            <span>{formatPrice(product.price, product.priceSuffix)}</span>
          </p>
        </div>
      </div>
    </article>
  );
}
