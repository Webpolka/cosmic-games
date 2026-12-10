// Shared prefers-reduced-motion query (single MediaQueryList instance so
// listeners don't multiply across modules).
export const reduceMotionQuery =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false, addEventListener: undefined };
