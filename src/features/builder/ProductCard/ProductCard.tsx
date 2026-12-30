import type { CSSProperties } from 'react';
import { QuantityStepper } from '@/components/QuantityStepper/QuantityStepper';
import { formatPrice } from '@/lib/format';
import { getQuantity, getTotalQuantity, maxQuantity, resolveVariantId } from '@/state/quantities';
import type { VariantQuantities } from '@/types/bundle';
import type { Product } from '@/types/catalog';
import styles from './ProductCard.module.css';
import { VariantSelector } from '../VariantSelector/VariantSelector';

interface Props {
  product: Product;
  /** This product's counts. Undefined if it was never added. */
  quantities?: VariantQuantities;
  /** The color the shopper picked. Undefined until they pick one. */
  pickedVariantId?: string;
  onPickVariant: (variantId: string) => void;
  onQuantityChange: (variantId: string, quantity: number) => void;
}

/**
 * A product in the builder. The stepper edits whichever color is active, while
 * the selected border shows if any color has been added. Badge, colors and
 * compare-at price appear only when the catalog provides them.
 */
export function ProductCard({
  product,
  quantities,
  pickedVariantId,
  onPickVariant,
  onQuantityChange,
}: Props) {
  const variantId = resolveVariantId(product, pickedVariantId);
  const variant = product.variants?.find((v) => v.id === variantId);
  const quantity = getQuantity(quantities, variantId);
  const isSelected = getTotalQuantity(product, quantities) > 0;
  const setQuantity = (next: number) => onQuantityChange(variantId, next);

  // Passed as custom properties so container queries can still override them.
  const stacked = product.layout?.stacked;
  const layout = {
    '--media-gap': product.layout?.mediaGap && `${product.layout.mediaGap}px`,
    '--body-width': product.layout?.bodyWidth && `${product.layout.bodyWidth}px`,
    '--stacked-media': stacked?.mediaHeight,
    '--stacked-image': stacked?.imageSize,
    '--stacked-x': stacked?.offsetX,
    '--stacked-y': stacked?.offsetY,
    '--stacked-name': stacked?.smallText && 16,
    '--stacked-text': stacked?.smallText && 12,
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
            selectedId={pickedVariantId}
            onSelect={onPickVariant}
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
