import React, { useState } from 'react';
import type { TypicalField } from '../../services/typicalSection';
import { additionalControlClass, additionalSelectClass } from './additional-inputs/additionalInputClasses';

const typicalFieldClass = 'grid grid-cols-1 items-center gap-1 min-[541px]:grid-cols-[minmax(0,var(--dialog-label-width,200px))_minmax(0,var(--dialog-field-width,200px))] min-[541px]:gap-[var(--dialog-column-gap,24px)]';

export function DialogField({ field, value, onEdit, className = typicalFieldClass }: {
  field: TypicalField; value: unknown; onEdit?: (value: string) => void; className?: string;
}) {
  const [text, setText] = useState<string | null>(null);
  const places = field.precision ?? (field.id?.endsWith('no_of_girders') ? 0 : field.id?.endsWith('.area') ? 4 : 2);
  const formatted = typeof value === 'number' ? value.toFixed(places) : String(value ?? '');
  const id = `dialog-${field.id}`;

  return <div className={className}>
    {field.label_html
      ? <label htmlFor={id} className="wrap-anywhere text-[11px]" dangerouslySetInnerHTML={{ __html: field.label ?? '' }} />
      : <label htmlFor={id} className="wrap-anywhere text-[11px]">{field.label}</label>}
    <div className="min-w-0">
      {field.type === 'combobox'
        ? <select id={id} className={additionalSelectClass} value={String(value ?? '')} disabled={!onEdit}
            onChange={event => onEdit?.(event.currentTarget.value)}>
            {value == null && <option value="" />}
            {field.choices?.map(choice => <option key={choice}>{choice}</option>)}
          </select>
        : <input id={id} className={additionalControlClass} inputMode="decimal" value={text ?? formatted}
            readOnly={!onEdit} disabled={!onEdit}
            onChange={event => setText(event.currentTarget.value)}
            onBlur={() => {
              if (text !== null && text.trim() !== formatted) onEdit?.(text.trim());
              setText(null);
            }}
            onKeyDown={event => {
              if (event.key === 'Enter') event.currentTarget.blur();
            }} />}
    </div>
  </div>;
}
