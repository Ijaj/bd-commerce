import type { ReactNode } from 'react';
import { Button, EmptyPanel, Icon } from '~/components/ui';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import s from './states.module.css';

/** 404 inside the shell: big gradient number, a search box and ways back. */
export function NotFoundView({ lang }: { lang: Lang }) {
  const d = dict(lang);
  return (
    <div className={`wrap ${s.page}`}>
      <section className={s.box}>
        <span className={s.n} aria-hidden="true">
          404
        </span>
        <h1 className={s.title}>{d.states.notFoundTitle}</h1>
        <p className={s.body}>{d.states.notFoundBody}</p>
        <form className={s.search} action={href(lang, '/search')} method="get" role="search">
          <Icon name="search" size={20} />
          <input
            className={s.input}
            type="search"
            name="q"
            placeholder={d.shell.search}
            aria-label={d.shell.search}
            autoComplete="off"
          />
        </form>
        <div className={s.actions}>
          <Button variant="primary" href={href(lang, '/')}>
            {d.common.backHome}
          </Button>
          <Button variant="outline" href={href(lang, '/offers')}>
            {d.shell.offers}
          </Button>
        </div>
      </section>
    </div>
  );
}

/** Route error boundary body: alert panel with a retry button. */
export function ErrorView({ lang, action }: { lang: Lang; action: ReactNode }) {
  const d = dict(lang);
  return (
    <div className={`wrap ${s.page}`}>
      <EmptyPanel
        icon="alert"
        role="alert"
        title={d.states.errorTitle}
        body={d.states.errorBody}
        action={
          <div className={s.actions}>
            {action}
            <Button variant="outline" href={href(lang, '/')}>
              {d.common.backHome}
            </Button>
          </div>
        }
      />
    </div>
  );
}
