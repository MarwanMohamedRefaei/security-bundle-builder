import { type ReactNode, useEffect, useRef } from 'react';
import { CaretIcon } from '@/components/Icons';
import type { Step } from '@/types/catalog';
import styles from './StepSection.module.css';

interface Props {
  step: Step;
  /** Position in the "Step X of Y" line, starting at 1. */
  number: number;
  totalSteps: number;
  /** Where the Next button leads, e.g. "Choose your plan". */
  nextTitle: string;
  /** Distinct products chosen in this step. */
  selectedCount: number;
  isOpen: boolean;
  onToggle: () => void;
  onNext: () => void;
  /** The step's product cards. */
  children: ReactNode;
}

/** One accordion step: a header that expands it, a grid of cards and a Next button. */
export function StepSection({
  step,
  number,
  totalSteps,
  nextTitle,
  selectedCount,
  isOpen,
  onToggle,
  onNext,
  children,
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
            onClick={onToggle}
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
          <div className={styles.products}>{children}</div>
          <button type="button" className={styles.next} onClick={onNext}>
            Next: {nextTitle}
          </button>
        </div>
      </div>
    </section>
  );
}
