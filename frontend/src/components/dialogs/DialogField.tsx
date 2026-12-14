/** Shared text and dropdown rows for dialog forms. */
import React, { useId, useState } from 'react';
import { dialogControlClass, dialogSelectClass } from './dialogFieldClasses';

const defaultFieldClass = 'grid grid-cols-1 items-center gap-1 min-[541px]:grid-cols-2 min-[541px]:gap-[18px]';

type FieldDefinition = {
  id?: string;
  label?: string;
  label_html?: boolean;
  type?: string;
  choices?: readonly string[];
  precision?: number;
};

export function DialogField({
  field, value, onEdit, inputMode,
  className = defaultFieldClass, inputClassName = dialogControlClass,
}: {
  field: FieldDefinition;
  value: unknown;
  onEdit?: (value: string) => void;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
  className?: string;
  inputClassName?: string;
}) {
  const generatedId = useId();
  const [text, setText] = useState<string | null>(null);
  const formatted = typeof value === 'number' && field.precision !== undefined
    ? value.toFixed(field.precision)
    : String(value ?? '');
  const id = field.id ? `dialog-${field.id}` : generatedId;

  return <div className={className}>
    {/* Callers opt in to rich labels for trusted schema content. */}
    {field.label_html
      ? <label htmlFor={id} className="wrap-anywhere" dangerouslySetInnerHTML={{ __html: field.label ?? '' }} />
      : <label htmlFor={id} className="wrap-anywhere">{field.label}</label>}
    <div className="min-w-0">
      {field.type === 'combobox'
        ? <select id={id} className={dialogSelectClass} value={String(value ?? '')} disabled={!onEdit}
            onChange={event => onEdit?.(event.currentTarget.value)}>
            {value == null && <option value="" />}
            {field.choices?.map(choice => <option key={choice}>{choice}</option>)}
          </select>
        : <input id={id} className={inputClassName} inputMode={inputMode} value={text ?? formatted}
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
