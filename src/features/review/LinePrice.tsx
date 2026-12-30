import { formatPrice } from '@/lib/format';
import styles from './LinePrice.module.css';

interface Props {
  /** Cents. Zero is shown as "FREE". */
  total: number;
  /** Struck-through amount, when there is one. */
  compareAtTotal?: number;
  /** Appended to both amounts, e.g. "/mo". */
  suffix?: string;
}

/** The price at the end of a review row: compare-at amount, then the amount charged. */
export function LinePrice({ total, compareAtTotal, suffix }: Props) {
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
