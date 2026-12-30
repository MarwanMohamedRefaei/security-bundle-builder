import { type Dispatch, type Ref, useRef, useState } from 'react';
import { formatMoney } from '@/lib/format';
import type { BundleAction } from '@/state/reducer';
import { getReviewGroups, getReviewLines, getTotals } from '@/state/selectors';
import type { BundleState } from '@/types/bundle';
import type { Catalog } from '@/types/catalog';
import { CheckoutDialog } from '../CheckoutDialog/CheckoutDialog';
import { LinePrice } from '../LinePrice/LinePrice';
import { ReviewLineItem } from '../ReviewLineItem/ReviewLineItem';
import styles from './ReviewPanel.module.css';

interface Props {
  /** Lets the page scroll and move focus here. */
  ref?: Ref<HTMLElement>;
  catalog: Catalog;
  state: BundleState;
  dispatch: Dispatch<BundleAction>;
  /** Returns whether the system could be saved. */
  onSave: () => boolean;
}

type SaveStatus = 'idle' | 'saved' | 'failed';

/** Text of the save link, which doubles as its confirmation. */
const SAVE_LABEL: Record<SaveStatus, string> = {
  idle: 'Save my system for later',
  saved: 'Your system is saved',
  failed: 'Couldn’t save. Check your browser’s storage settings.',
};

/** "Your security system": chosen items by category, then totals, checkout and save. */
export function ReviewPanel({ ref, catalog, state, dispatch, onSave }: Props) {
  const lines = getReviewLines(catalog, state);
  const groups = getReviewGroups(catalog, lines);
  const totals = getTotals(catalog, lines);
  const { shipping, guarantee } = catalog;

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [lastSave, setLastSave] = useState<{ state: BundleState; ok: boolean } | null>(null);

  // The confirmation applies only to the state that was saved, so any change clears it.
  let saveStatus: SaveStatus = 'idle';
  if (lastSave?.state === state) saveStatus = lastSave.ok ? 'saved' : 'failed';

  return (
    <section ref={ref} className={styles.panel} aria-labelledby="review-title" tabIndex={-1}>
      <p className={styles.eyebrow}>Review</p>
      <div className={styles.layout}>
        <div>
          <h2 id="review-title" className={styles.title}>
            Your security system
          </h2>
          <p className={styles.intro}>
            Review your personalized protection system designed to keep what matters most safe.
          </p>
          <div className={styles.groups}>
            {groups.map(({ category, lines: groupLines }) => (
              <section key={category.id} className={styles.group} data-category={category.id}>
                <h3 className={styles.groupTitle}>
                  {category.titleCompact ? (
                    <>
                      <span className={styles.wideOnly}>{category.title}</span>
                      <span className={styles.compactOnly}>{category.titleCompact}</span>
                    </>
                  ) : (
                    category.title
                  )}
                </h3>
                <ul className={styles.lines}>
                  {groupLines.map((line) => (
                    <ReviewLineItem
                      key={line.key}
                      line={line}
                      onQuantityChange={(quantity) =>
                        dispatch({
                          type: 'setQuantity',
                          productId: line.product.id,
                          variantId: line.variantId,
                          quantity,
                        })
                      }
                    />
                  ))}
                </ul>
              </section>
            ))}
            <div className={`${styles.group} ${styles.shipping}`}>
              <span className={styles.shippingIcon}>
                <img src={shipping.icon} alt="" width={29} height={29} />
              </span>
              <span className={styles.shippingLabel}>{shipping.label}</span>
              <LinePrice total={shipping.price} compareAtTotal={shipping.compareAtPrice} />
            </div>
          </div>
        </div>

        <div className={styles.summary}>
          <div className={styles.guarantee}>
            <img src={guarantee.image} alt={guarantee.alt} />
            <div className={styles.guaranteeText}>
              <h3>{guarantee.title}</h3>
              <p>{guarantee.text}</p>
            </div>
          </div>
          <div className={styles.totals}>
            <p className={styles.financing}>as low as {formatMoney(totals.monthly)}/mo</p>
            <p className={styles.total} aria-live="polite" aria-atomic="true">
              {totals.savings > 0 && (
                <s>
                  <span className="visually-hidden">Was </span>
                  {formatMoney(totals.compareAtTotal)}
                </s>
              )}
              <strong>
                <span className="visually-hidden">Total </span>
                {formatMoney(totals.total)}
              </strong>
            </p>
          </div>
          <div className={styles.actions}>
            {totals.savings > 0 && (
              <p className={styles.savings}>
                Congrats! You’re saving {formatMoney(totals.savings)} on your security bundle!
              </p>
            )}
            <button
              type="button"
              className={styles.checkout}
              onClick={() => dialogRef.current?.showModal()}
            >
              Checkout
            </button>
            <button
              type="button"
              className={styles.save}
              onClick={() => setLastSave({ state, ok: onSave() })}
            >
              <span aria-live="polite">{SAVE_LABEL[saveStatus]}</span>
            </button>
          </div>
        </div>
      </div>
      <CheckoutDialog ref={dialogRef} total={totals.total} />
    </section>
  );
}
