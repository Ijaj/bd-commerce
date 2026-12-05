import { Icon } from '~/components/Icon';
import u from '~/features/account/ui.module.css';
import { dict, type Lang } from '~/i18n';
import { formatDateTime } from './format';
import type { OrderStatus } from './status';
import type { OrdersDict } from './strings.en';

type Step = { status: keyof OrdersDict['status']; at: string };

const END_OK: OrderStatus[] = ['delivered', 'completed'];
const END_BAD: OrderStatus[] = ['cancelled', 'failed', 'delivery_failed'];

/** Status history, oldest first; the last entry is the current status (pulsing dot unless the order ended). */
export function Timeline({ lang, steps }: { lang: Lang; steps: Step[] }) {
  const d = dict(lang).orders;
  return (
    <ol className={u.tl} aria-label={d.timeline}>
      {steps.map((st, i) => {
        const last = i === steps.length - 1;
        const ended = last && END_OK.includes(st.status);
        const bad = last && END_BAD.includes(st.status);
        const cls = [u.tlItem];
        if (!last || ended) cls.push(u.tlDone);
        else if (bad) cls.push(u.tlBad);
        else cls.push(u.tlNow);
        return (
          <li key={`${st.status}-${st.at}`} className={cls.join(' ')}>
            <span className={u.tlDot} aria-hidden="true">
              <Icon name={bad ? 'close' : 'check'} size={15} />
            </span>
            <span>
              <span className={u.tlT}>{d.status[st.status]}</span>
              <br />
              <time className={u.tlS} dateTime={st.at}>
                {formatDateTime(st.at, lang)}
              </time>
            </span>
            {last ? <span className="sr-only"> ({d.status[st.status]})</span> : null}
          </li>
        );
      })}
    </ol>
  );
}
