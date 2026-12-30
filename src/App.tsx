import { useMemo, useReducer, useRef } from 'react';
import styles from './App.module.css';
import { ReviewPanel } from './components/ReviewPanel';
import { StepSection } from './components/StepSection';
import type { Catalog } from './data/types';
import { countSelected, createBundleReducer } from './state/bundle';
import { loadSystem, saveSystem } from './state/storage';

export function App({ catalog }: { catalog: Catalog }) {
  const reducer = useMemo(() => createBundleReducer(catalog), [catalog]);
  const [state, dispatch] = useReducer(
    reducer,
    catalog,
    (c) => loadSystem(c) ?? c.initialState,
  );
  const reviewRef = useRef<HTMLElement>(null);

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
