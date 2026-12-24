'use client';
import { useState } from 'react';
import { cx, Icon, Segmented } from '~/components/ui';
import { dict, type Lang } from '~/i18n';
import s from './Product.module.css';

/** Static delivery estimate with an inside/outside Dhaka switch (pure UI; the fee is calculated at checkout). */
export function DeliveryCard({ lang }: { lang: Lang }) {
  const d = dict(lang).browse;
  const [zone, setZone] = useState<'in' | 'out'>('in');
  return (
    <section className={s.delivery} aria-label={d.deliveryTitle}>
      <div className={s.deliveryHead}>
        <span className={s.deliveryH}>
          <Icon name="truck" size={18} />
          {d.deliveryTitle}
        </span>
        <Segmented
          label={d.deliveryTitle}
          value={zone}
          onChange={(id) => setZone(id === 'out' ? 'out' : 'in')}
          options={[
            { id: 'in', label: d.insideDhaka },
            { id: 'out', label: d.outsideDhaka },
          ]}
        />
      </div>
      <div className={cx(s.deliveryRow, s.deliveryGood)}>
        <Icon name="clock" size={18} />
        <div>
          <b>{zone === 'in' ? d.etaInside : d.etaOutside}</b>
          <span>{d.feeAtCheckout}</span>
        </div>
      </div>
    </section>
  );
}
