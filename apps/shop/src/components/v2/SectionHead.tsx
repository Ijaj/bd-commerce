/* L0 STUB (brief-shop-v2 §4.4): final props, placeholder implementation. Owner: C. */
import Link from 'next/link';
import type { ReactNode } from 'react';

export function SectionHead({
  title,
  id,
  eyebrow,
  href,
  linkLabel,
  extra,
}: {
  title: string;
  id?: string;
  eyebrow?: string;
  href?: string;
  linkLabel?: string;
  extra?: ReactNode;
}) {
  return (
    <div className="bdc-sechead">
      <div>
        {eyebrow ? <p className="bdc-sechead__sub">{eyebrow}</p> : null}
        <h2 className="bdc-sechead__title" id={id}>
          {title}
        </h2>
      </div>
      {extra}
      {href && linkLabel ? (
        <Link className="bdc-more" href={href}>
          {linkLabel}
        </Link>
      ) : null}
    </div>
  );
}
