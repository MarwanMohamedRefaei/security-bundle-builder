import type { Ref } from 'react';
import { formatMoney } from '@/lib/format';
import styles from './CheckoutDialog.module.css';

/** Stand-in for a real checkout, which this prototype does not have. Open it with `showModal()`. */
export function CheckoutDialog({ ref, total }: { ref: Ref<HTMLDialogElement>; total: number }) {
  return (
    <dialog ref={ref} className={styles.dialog} aria-labelledby="checkout-title">
      <h2 id="checkout-title">Your system is ready</h2>
      <p>
        Your total is {formatMoney(total)}. This is a prototype, so checkout stops here and nothing
        has been charged.
      </p>
      <form method="dialog">
        <button>Back to my system</button>
      </form>
    </dialog>
  );
}
