'use client';
import { Pill, Swatch } from '~/components/ui';
import { dict, type Lang, pick } from '~/i18n';
import { type Selection, selectValue, valueState } from './logic';
import s from './Product.module.css';
import type { ProductDetail } from './types';

/** Variant options: colour swatches (when the value has a hex) or size pills. Values with no orderable variant are disabled. */
export function OptionPicker({
  product: p,
  sel,
  onSelect,
  lang,
}: {
  product: ProductDetail;
  sel: Selection;
  onSelect: (next: Selection) => void;
  lang: Lang;
}) {
  const d = dict(lang).browse;
  return (
    <>
      {p.options.map((o) => {
        const name = pick(lang, o.nameEn, o.nameBn);
        const chosen = o.values.find((v) => v.id === sel[o.position - 1]);
        return (
          <div key={o.position} className={s.opt}>
            <div className={s.optHead}>
              <span>
                {name}
                {chosen ? (
                  <>
                    : <b>{pick(lang, chosen.valueEn, chosen.valueBn)}</b>
                  </>
                ) : null}
              </span>
            </div>
            <div className={s.optValues} role="group" aria-label={name}>
              {o.values.map((v) => {
                // Disable only values no orderable variant has; picking one that is unavailable with the
                // current other option moves that option to a combination that works (selectValue).
                const state = valueState(p, o.position, v.id, [null, null]);
                const on = sel[o.position - 1] === v.id;
                const label = pick(lang, v.valueEn, v.valueBn);
                const pick1 = () => onSelect(selectValue(p, o.position, v.id, sel));
                return v.swatchHex ? (
                  <Swatch
                    key={v.id}
                    color={v.swatchHex}
                    label={state === 'soldout' ? `${label} - ${d.soldOutOption}` : label}
                    selected={on}
                    disabled={state !== 'ok'}
                    onClick={pick1}
                  />
                ) : (
                  <Pill key={v.id} selected={on} disabled={state !== 'ok'} onClick={pick1}>
                    {label}
                    {state === 'soldout' ? (
                      <span className="sr-only"> - {d.soldOutOption}</span>
                    ) : null}
                  </Pill>
                );
              })}
            </div>
          </div>
        );
      })}
    </>
  );
}
