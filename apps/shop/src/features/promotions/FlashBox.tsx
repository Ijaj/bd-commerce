import { Badge, Countdown } from '~/components/ui';
import { dict, fmt, type Lang } from '~/i18n';
import { localizeDigits } from '~/lib/format';
import s from './Flash.module.css';
import { lowFlash } from './logic';

/** Product page: the selected variant's flash price info (countdown, scarcity, personal limit). */
export function FlashBox({
  flash,
  lang,
}: {
  flash: { endsAt: string; remaining: number; perCustomerLimit: number | null };
  lang: Lang;
}) {
  const t = dict(lang).promos.flash;
  return (
    <div className={s.box}>
      <p className={s.head}>
        <Badge tone="flash">{t.badge}</Badge>
        <Countdown endsAt={flash.endsAt} lang={lang} variant="deep" />
      </p>
      {lowFlash(flash.remaining) ? (
        <p className={s.low}>{fmt(t.onlyLeft, { n: localizeDigits(flash.remaining, lang) })}</p>
      ) : null}
      {flash.perCustomerLimit ? (
        <p className={s.facts}>
          {fmt(t.limit, { n: localizeDigits(flash.perCustomerLimit, lang) })}
        </p>
      ) : null}
    </div>
  );
}
