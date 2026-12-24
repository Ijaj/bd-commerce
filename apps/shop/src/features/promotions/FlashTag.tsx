import { Badge } from '~/components/ui';
import { dict, type Lang } from '~/i18n';
import { Countdown } from './Countdown';
import s from './Flash.module.css';

/** Card line under the price while a flash price is live. */
export function FlashTag({ endsAt, lang }: { endsAt: string; lang: Lang }) {
  return (
    <span className={s.tag}>
      <Badge tone="flash">{dict(lang).promos.flash.short}</Badge>
      <Countdown endsAt={endsAt} lang={lang} className={s.cd} />
    </span>
  );
}
