import { QuantityStepper } from '@/components/QuantityStepper/QuantityStepper';
import { maxQuantity } from '@/state/quantities';
import type { ReviewLine } from '@/state/selectors';
import { LinePrice } from '../LinePrice/LinePrice';
import styles from './ReviewLineItem.module.css';

interface Props {
  line: ReviewLine;
  /** Not called for plans, which have no stepper here. */
  onQuantityChange: (quantity: number) => void;
}

/** One row of the review panel. Plans show a logo and price; everything else has a stepper. */
export function ReviewLineItem({ line, onQuantityChange }: Props) {
  const { product, variantLabel, quantity } = line;
  const price = (
    <LinePrice
      total={line.total}
      compareAtTotal={line.compareAtTotal}
      suffix={product.priceSuffix}
    />
  );

  if (product.kind === 'plan') {
    const accent = product.nameAccent ?? '';
    return (
      <li className={`${styles.line} ${styles.plan}`}>
        <span className={styles.planName}>
          <img src={line.image} alt="" />
          <span>
            {accent ? product.name.replace(accent, '') : product.name}
            <em>{accent}</em>
          </span>
        </span>
        {price}
      </li>
    );
  }

  const name = product.name + (product.required ? ' (Required)' : '');
  const label = variantLabel ? `${name}, ${variantLabel}` : name;

  return (
    <li className={styles.line}>
      <img className={styles.thumbnail} src={line.image} alt="" width={41} height={41} />
      <span className={styles.name}>
        {name}
        {variantLabel && <span className={styles.variant}>{variantLabel}</span>}
      </span>
      <QuantityStepper
        appearance="review"
        label={label}
        quantity={quantity}
        max={maxQuantity(product)}
        locked={product.required}
        lockedReason={product.requiredReason}
        onChange={onQuantityChange}
      />
      {price}
    </li>
  );
}
