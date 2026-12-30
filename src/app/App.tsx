import { useMemo, useReducer, useRef } from 'react';
import { ProductCard } from '@/features/builder/ProductCard/ProductCard';
import { StepSection } from '@/features/builder/StepSection/StepSection';
import { ReviewPanel } from '@/features/review/ReviewPanel/ReviewPanel';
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
  const [state, dispatch] = useReducer(reducer, catalog, (c) => loadSystem(c) ?? c.initialState);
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
          {catalog.steps.map((step, index) => {
            const nextStep = catalog.steps[index + 1];
            return (
              <StepSection
                key={step.id}
                step={step}
                number={index + 1}
                totalSteps={catalog.steps.length}
                nextTitle={nextStep?.title ?? 'Review your system'}
                selectedCount={countSelected(catalog, state, step.id)}
                isOpen={state.openStepId === step.id}
                onToggle={() => dispatch({ type: 'toggleStep', stepId: step.id })}
                onNext={() =>
                  nextStep ? dispatch({ type: 'openStep', stepId: nextStep.id }) : goToReview()
                }
              >
                {catalog.products
                  .filter((product) => product.stepId === step.id)
                  .map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      quantities={state.quantities[product.id]}
                      pickedVariantId={state.activeVariants[product.id]}
                      onPickVariant={(variantId) =>
                        dispatch({ type: 'selectVariant', productId: product.id, variantId })
                      }
                      onQuantityChange={(variantId, quantity) =>
                        dispatch({
                          type: 'setQuantity',
                          productId: product.id,
                          variantId,
                          quantity,
                        })
                      }
                    />
                  ))}
              </StepSection>
            );
          })}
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
