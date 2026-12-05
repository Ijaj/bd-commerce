import { Icon } from '~/components/Icon';
import { dict, type Lang } from '~/i18n';
import s from './FlashTag.module.css';
import { Countdown } from './Countdown';

/** Card line under the price while a flash price is live: Flash badge + "Ends in 02:03:04". */
export function FlashTag({ endsAt, lang }: { endsAt: string; lang: Lang }) {
  return (
    <span className={s.tag}>
      <span className="bdc-badge bdc-badge--flash">
        <Icon name="bolt" className="bdc-ic" />
        {dict(lang).promos.flash.short}
      </span>
      <Countdown endsAt={endsAt} lang={lang} className={s.cd} />
    </span>
  );
}
