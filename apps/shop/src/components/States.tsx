import Link from 'next/link';
import type { ReactNode } from 'react';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { Icon, type IconName } from './Icon';
import s from './States.module.css';

type Props = { title?: string; body?: ReactNode; action?: ReactNode; icon?: IconName };

function Box({
  title,
  body,
  action,
  role,
  icon,
  tone = 'primary',
}: Props & { role?: 'alert'; tone?: 'primary' | 'danger' }) {
  return (
    <section className={`bdc-empty ${s.box}`} role={role}>
      {icon ? (
        <span className={`bdc-empty__art ${tone === 'danger' ? s.danger : ''}`}>
          <Icon name={icon} size={52} />
        </span>
      ) : null}
      {title ? <h2 className="bdc-empty__t">{title}</h2> : null}
      {body ? <p className="bdc-empty__s">{body}</p> : null}
      {action ? <div className={s.action}>{action}</div> : null}
    </section>
  );
}

/** Nothing to show (empty list/cart/wishlist). Pass an `action` (e.g. a continue-shopping link). */
export function EmptyState({
  lang,
  title,
  body,
  action,
  icon = 'package',
}: Props & { lang: Lang }) {
  return (
    <Box title={title ?? dict(lang).states.emptyTitle} body={body} action={action} icon={icon} />
  );
}

/** Recoverable failure. */
export function ErrorState({
  lang,
  title,
  body,
  action,
  icon = 'warning',
}: Props & { lang: Lang }) {
  const d = dict(lang).states;
  return (
    <Box
      role="alert"
      tone="danger"
      icon={icon}
      title={title ?? d.errorTitle}
      body={body ?? d.errorBody}
      action={action}
    />
  );
}

export function NotFoundState({ lang }: { lang: Lang }) {
  const d = dict(lang);
  return (
    <Box
      icon="search"
      title={d.states.notFoundTitle}
      body={d.states.notFoundBody}
      action={
        <Link className="bdc-btn bdc-btn--primary" href={href(lang, '/')}>
          {d.common.backHome}
        </Link>
      }
    />
  );
}

/** Placeholder body for routes other agents still have to build. */
export function ComingSoon({ lang, title }: { lang: Lang; title: string }) {
  const d = dict(lang).states;
  return (
    <div className="wrap page">
      <h1 className="page-title">{title}</h1>
      <Box icon="clock" title={d.comingTitle} body={d.comingBody} />
    </div>
  );
}
