import { useId } from 'react';
import { MinusIcon, PlusIcon } from './Icons';
import styles from './QuantityStepper.module.css';

interface Props {
  /** Names the item for assistive tech, e.g. "Wyze Cam v4, White". */
  label: string;
  quantity: number;
  max: number;
  /** Quantity is fixed; both buttons are disabled. */
  locked?: boolean;
  /** Shown on hover, focus or tap when locked. */
  lockedReason?: string;
  appearance: 'card' | 'review';
  onChange: (quantity: number) => void;
}

export function QuantityStepper({
  label,
  quantity,
  max,
  locked = false,
  lockedReason,
  appearance,
  onChange,
}: Props) {
  const reasonId = useId();
  // aria-disabled, unlike disabled, keeps the buttons focusable so the reason can be reached.
  const lockedProps = locked && {
    'aria-disabled': true,
    'aria-describedby': lockedReason ? reasonId : undefined,
    onClick: undefined,
  };
  const className = [styles.stepper, styles[appearance], locked && styles.locked]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={className} role="group" aria-label={`Quantity of ${label}`}>
      <button
        type="button"
        // The design mutes the card's minus button at 1 as well as at 0. It still works at 1.
        className={quantity <= 1 ? `${styles.button} ${styles.muted}` : styles.button}
        disabled={!locked && quantity <= 0}
        aria-label={`Remove one ${label}`}
        onClick={() => onChange(quantity - 1)}
        {...lockedProps}
      >
        <MinusIcon />
      </button>
      <output className={styles.value}>{quantity}</output>
      <button
        type="button"
        className={styles.button}
        disabled={!locked && quantity >= max}
        aria-label={`Add one ${label}`}
        onClick={() => onChange(quantity + 1)}
        {...lockedProps}
      >
        <PlusIcon />
      </button>
      {locked && lockedReason && (
        <span id={reasonId} role="tooltip" className={styles.reason}>
          {lockedReason}
        </span>
      )}
    </div>
  );
}
