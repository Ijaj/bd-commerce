'use client';
import type { CSSProperties } from 'react';
import { dict, type Lang, pick } from '~/i18n';
import { type Selection, selectValue, valueState } from '../browse/logic';
import type { ProductDetail } from '../browse/types';
import s from './product.module.css';

/** Variant pickers: colour swatches (values with a hex) and pills (everything else). Sold-out values stay selectable but struck through. */
export function Options({
  product: p,
  lang,
  sel,
  onSelect,
}: {
  product: ProductDetail;
  lang: Lang;
  sel: Selection;
  onSelect: (s: Selection) => void;
}) {
  const d = dict(lang).browse;
  return (
    <>
      {p.options.map((o) => {
        const name = pick(lang, o.nameEn, o.nameBn);
        const chosen = o.values.find((v) => v.id === sel[o.position - 1]);
        const swatches = o.values.every((v) => v.swatchHex);
        return (
          <div key={o.position} className={s.opt}>
            <p className={s.optH} id={`opt-${o.position}`}>
              <span>
                {name}
                {chosen ? <b>: {pick(lang, chosen.valueEn, chosen.valueBn)}</b> : null}
              </span>
            </p>
            <div
              className={swatches ? 'bdc-swatches' : 'bdc-pills'}
              role="radiogroup"
              aria-labelledby={`opt-${o.position}`}
            >
              {o.values.map((v) => {
                const state = valueState(p, o.position, v.id, sel);
                const on = sel[o.position - 1] === v.id;
                const label = pick(lang, v.valueEn, v.valueBn);
                const base = v.swatchHex ? 'bdc-swatch' : 'bdc-pill';
                const cls = [
                  base,
                  on ? 'is-selected' : '',
                  state === 'none' ? 'is-disabled' : '',
                  state === 'soldout' ? s.soldout : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <button
                    key={v.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={state === 'none'}
                    title={state === 'soldout' ? `${label} - ${d.soldOutOption}` : label}
                    className={cls}
                    style={v.swatchHex ? ({ '--sw': v.swatchHex } as CSSProperties) : undefined}
                    onClick={() => onSelect(selectValue(p, o.position, v.id, sel))}
                  >
                    {v.swatchHex ? <span className="bdc-sr">{label}</span> : label}
                    {state === 'soldout' ? (
                      <span className="bdc-sr"> - {d.soldOutOption}</span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </>
  );
}
