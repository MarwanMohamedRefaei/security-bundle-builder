/**
 * Icons drawn inline so they take the surrounding text color. Decorative only:
 * the buttons around them carry the accessible names. Multi-color icons are
 * files in `public/icons`.
 */
export const MinusIcon = () => (
  <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor" aria-hidden="true">
    <rect y="3.2" width="8" height="1.6" rx="0.75" />
  </svg>
);

export const PlusIcon = () => (
  <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor" aria-hidden="true">
    <rect y="3.333" width="8" height="1.333" rx="0.667" />
    <rect x="3.333" width="1.333" height="8" rx="0.667" />
  </svg>
);

/** Points up; rotate it with CSS to point down. */
export const CaretIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M5.593 2.57a.5.5 0 0 1 .814 0l4.028 5.64a.5.5 0 0 1-.407.79H1.972a.5.5 0 0 1-.407-.79l4.028-5.64Z" />
  </svg>
);
