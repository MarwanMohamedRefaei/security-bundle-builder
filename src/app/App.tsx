import { useMemo, useReducer, useRef } from 'react';
import { StepSection } from '@/features/builder/StepSection';
import { ReviewPanel } from '@/features/review/ReviewPanel';
import { createBundleReducer } from '@/state/reducer';
import { countSelected } from '@/state/selectors';
import { loadSystem, saveSystem } from '@/state/storage';
import type { Catalog } from '@/types/catalog';
import styles from './App.module.css';

/**
 * The page: builder steps beside the review panel. Owns the bundle state and
 * passes it down, starting from the saved system if there is one.
 */
export function App({ catalog }: { catalog: Catalog }) {
  const reducer = useMemo(() => createBundleReducer(catalog), [catalog]);
  const [state, dispatch] = useReducer(
    reducer,
    catalog,
    (c) => loadSystem(c) ?? c.initialState,
  );
  const reviewRef = useRef<HTMLElement>(null);

  /** Where the last step's Next button leads. */
  const goToReview = () => {
    reviewRef.current?.focus({ preventScroll: true });
    reviewRef.current?.scrollIntoView({ block: 'start' });
  };

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Let’s get started!</h1>
      <div className={styles.columns}>
        <div className={styles.builder}>
          {catalog.steps.map((step, index) => (
            <StepSection
              key={step.id}
              step={step}
              number={index + 1}
              totalSteps={catalog.steps.length}
              nextStep={catalog.steps[index + 1]}
              products={catalog.products.filter((p) => p.stepId === step.id)}
              selectedCount={countSelected(catalog, state, step.id)}
              isOpen={state.openStepId === step.id}
              state={state}
              dispatch={dispatch}
              onFinish={goToReview}
            />
          ))}
        </div>
        <ReviewPanel
          ref={reviewRef}
          catalog={catalog}
          state={state}
          dispatch={dispatch}
          onSave={() => saveSystem(state)}
        />
      </div>
    </main>
  );
}
