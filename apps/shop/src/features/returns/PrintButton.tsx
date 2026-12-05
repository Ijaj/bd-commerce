'use client';

/** Opens the print dialog only on click, never on load. */
export function PrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="bdc-btn bdc-btn--primary bdc-btn--sm"
      onClick={() => window.print()}
    >
      {label}
    </button>
  );
}
