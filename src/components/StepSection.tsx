import { type Dispatch, useEffect, useRef } from 'react';
import type { BundleState, Product, Step } from '../data/types';
import type { BundleAction } from '../state/bundle';
import { CaretIcon } from './Icons';
import { ProductCard } from './ProductCard';
import styles from './StepSection.module.css';

interface Props {
  step: Step;
  number: number;
  totalSteps: number;
  nextStep?: Step;
  products: Product[];
  selectedCount: number;
  isOpen: boolean;
  state: BundleState;
  dispatch: Dispatch<BundleAction>;
  /** Called from the last step, which has no next step to open. */
  onFinish: () => void;
}

export function StepSection({
  step,
  number,
  totalSteps,
  nextStep,
  products,
  selectedCount,
  isOpen,
  state,
  dispatch,
  onFinish,
}: Props) {
  const headerRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(isOpen);

  // When a step opens, move focus to its header and keep it in view: the
  // section that closed above it may have shifted the page.
  useEffect(() => {
    if (isOpen && !wasOpen.current) {
      headerRef.current?.focus({ preventScroll: true });
      headerRef.current?.scrollIntoView({ block: 'nearest' });
    }
    wasOpen.current = isOpen;
  }, [isOpen]);

  const headerId = `step-${step.id}`;
  const panelId = `${headerId}-panel`;

  return (
    <section className={isOpen ? `${styles.step} ${styles.open}` : styles.step}>
      <p className={styles.eyebrow}>
        Step {number} of {totalSteps}
      </p>
      <div className={styles.content}>
        <h2 className={styles.heading}>
          <button
            ref={headerRef}
            id={headerId}
            type="button"
            className={styles.header}
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={() => dispatch({ type: 'toggleStep', stepId: step.id })}
          >
            <span className={styles.icon}>
              <img src={step.icon} alt="" />
            </span>
            <span className={styles.title}>{step.title}</span>{' '}
            <span className={styles.status}>
              <span className={styles.count}>{selectedCount} selected</span>
              <CaretIcon className={styles.caret} />
            </span>
          </button>
        </h2>
        <div id={panelId} role="region" aria-labelledby={headerId} hidden={!isOpen}>
          <div className={styles.products}>
            {products.map((product) => (
              <ProductCard key={product.id} product={product} state={state} dispatch={dispatch} />
            ))}
          </div>
          <button
            type="button"
            className={styles.next}
            onClick={() =>
              nextStep ? dispatch({ type: 'openStep', stepId: nextStep.id }) : onFinish()
            }
          >
            Next: {nextStep?.title ?? 'Review your system'}
          </button>
        </div>
      </div>
    </section>
  );
}
