/** Read-only fields using backend material definitions. */
import React from 'react';
import type { MaterialField } from '../../services/materialInputs';

export function DialogField({ field, value }: {
  field: MaterialField; value: unknown;
}) {
  const places = field.precision ?? (field.id?.endsWith('no_of_girders') ? 0 : field.id?.endsWith('.area') ? 4 : 2);
  const formatted = typeof value === 'number' ? value.toFixed(places) : value == null ? '' : String(value);
  const id = `dialog-${field.id}`;
  return <div className="grid items-center gap-1 min-[541px]:grid-cols-[minmax(0,280px)_minmax(0,242px)] min-[541px]:gap-[18px]">
    {/* Rich labels come exclusively from Core constants, never user-entered material names. */}
    {field.label_html
      ? <label htmlFor={id} className="wrap-anywhere" dangerouslySetInnerHTML={{ __html: field.label ?? '' }} />
      : <label htmlFor={id} className="wrap-anywhere">{field.label}</label>}
    <div className="min-w-0">
      {field.type === 'combobox'
        ? <select id={id} className="h-7 w-full appearance-none rounded-[5px] border border-input-border bg-input-disabled! bg-[image:var(--select-arrow)] bg-[right_8px_center] bg-[length:20px_20px] bg-no-repeat py-px pl-[7px] pr-8 text-sub!" value={String(value ?? '')} disabled>
            {!value && <option value="" />}
            {field.choices?.map(choice => <option key={choice}>{choice}</option>)}
          </select>
        : <input id={id} className="h-7 w-full rounded-md border border-input-border bg-input-disabled! px-[7px] py-px text-left text-input-disabled-text! [[data-theme=dark]_&]:text-sub!" inputMode="decimal" value={formatted} disabled
            aria-invalid={false} />}
    </div>
  </div>;
}
