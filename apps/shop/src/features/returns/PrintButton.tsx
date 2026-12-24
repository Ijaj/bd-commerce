'use client';

import { Button, Icon } from '~/components/ui';

/** Opens the print dialog only on click, never on load. */
export function PrintButton({ label }: { label: string }) {
  return (
    <Button
      variant="primary"
      size="sm"
      iconLeft={<Icon name="list" size={16} />}
      onClick={() => window.print()}
    >
      {label}
    </Button>
  );
}
