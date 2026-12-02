/** Keyboard navigation shared by the dialog's group and subtab bars. */
import React from 'react';

export function AdditionalTabs({ tabs, active, onSelect, panelId, label, groupTabs = false }: {
  tabs: { label: string; disabled?: boolean }[];
  active: number;
  onSelect: (index: number) => void;
  panelId: string;
  label: string;
  groupTabs?: boolean;
}) {
  return <div className="flex shrink-0 overflow-x-auto" role="tablist" aria-label={label}
    onKeyDown={event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
      const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
        : (index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
      event.preventDefault();
      buttons[next]?.focus();
      buttons[next]?.click();
    }}>
    {tabs.map((tab, index) => <button key={index} id={`${panelId}-tab-${index}`} type="button" role="tab"
      aria-selected={index === active} aria-controls={panelId} tabIndex={index === active ? 0 : -1}
      disabled={tab.disabled}
      className={`min-h-9 min-w-20 shrink-0 cursor-pointer whitespace-nowrap border border-b-0 border-r-0 py-2 last:border-r disabled:cursor-not-allowed disabled:text-muted ${
        groupTabs ? 'px-[22px] text-xs' : 'px-5 text-[11px]'
      } ${
        groupTabs || index === active ? 'font-bold' : 'font-semibold'
      } ${
        index === active ? 'border-accent bg-accent text-white'
          : `border-border text-sub enabled:hover:bg-border ${groupTabs ? 'bg-surface' : 'bg-grouped'}`
      }`}
      onClick={() => onSelect(index)}>{tab.label}</button>)}
  </div>;
}
