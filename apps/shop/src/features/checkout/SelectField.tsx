'use client';
import { type ReactNode, type SelectHTMLAttributes, useId } from 'react';
import { Field, Select } from '~/components/ui';

type Props = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> & {
  label: string;
  error?: string | null;
  placeholder: string;
  options: { value: number; label: string }[];
  hint?: ReactNode;
};

/** Labelled native select (best on low-end phones) with an inline error. */
export function SelectField({
  label,
  error,
  placeholder,
  options,
  hint,
  className,
  ...select
}: Props) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id} className={className}>
      <Select {...select} id={id} invalid={Boolean(error)}>
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </Select>
    </Field>
  );
}
