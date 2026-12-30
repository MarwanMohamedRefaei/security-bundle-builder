import { formatPrice } from '../lib/format';
import { maxQuantity, type ReviewLine } from '../state/bundle';
import { QuantityStepper } from './QuantityStepper';
import styles from './ReviewLineItem.module.css';

interface LinePriceProps {
  total: number;
  compareAtTotal?: number;
  suffix?: string;
}

export function LinePrice({ total, compareAtTotal, suffix }: LinePriceProps) {
  return (
    <p className={styles.price}>
      {compareAtTotal !== undefined && (
        <s>
          <span className="visually-hidden">Was </span>
          {formatPrice(compareAtTotal, suffix)}
        </s>
      )}
      <span>{formatPrice(total, suffix)}</span>
    </p>
  );
}

interface Props {
  line: ReviewLine;
  onQuantityChange: (quantity: number) => void;
}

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
