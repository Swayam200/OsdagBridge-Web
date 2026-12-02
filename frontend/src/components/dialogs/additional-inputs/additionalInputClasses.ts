// Disabled colors override the workbench's global input and select colors.
export const additionalControlClass = 'h-7 w-full min-w-0 rounded-[5px] border border-input-border bg-input px-2 py-0.5 text-xs text-main outline-none focus:border-border-focus focus:ring-1 focus:ring-border-focus disabled:cursor-not-allowed disabled:bg-input-disabled! disabled:text-sub!';

export const additionalSelectClass = `${additionalControlClass} cursor-pointer appearance-none bg-[image:var(--select-arrow)] bg-[right_6px_center] bg-[length:16px_16px] bg-no-repeat pr-7`;

export const additionalButtonClass = 'cursor-pointer select-none rounded-[5px] border border-input-border bg-surface px-3.5 py-1.5 text-center font-bold text-main transition-colors enabled:hover:bg-grouped enabled:active:bg-border disabled:cursor-not-allowed disabled:bg-input-disabled disabled:text-muted';
