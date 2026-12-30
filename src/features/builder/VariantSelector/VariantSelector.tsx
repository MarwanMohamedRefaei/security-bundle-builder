import type { Variant } from '@/types/catalog';
import styles from './VariantSelector.module.css';

interface Props {
  /** Keeps each product's radio group separate. */
  productId: string;
  productName: string;
  variants: Variant[];
  /** Undefined until the shopper has picked a color. */
  selectedId?: string;
  onSelect: (variantId: string) => void;
}

/** Color chips, built on native radio buttons so arrow keys and screen readers work. */
export function VariantSelector({ productId, productName, variants, selectedId, onSelect }: Props) {
  return (
    <fieldset className={styles.selector}>
      <legend className="visually-hidden">{productName} color</legend>
      {variants.map((variant) => (
        <label key={variant.id} className={styles.chip}>
          <input
            type="radio"
            className="visually-hidden"
            name={`${productId}-variant`}
            value={variant.id}
            checked={variant.id === selectedId}
            onChange={() => onSelect(variant.id)}
          />
          <img src={variant.swatch} alt="" width={24} height={24} />
          <span>{variant.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
