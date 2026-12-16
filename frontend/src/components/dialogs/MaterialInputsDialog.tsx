/**
 * Read-only information for the selected standard material.
 * Values and field definitions come from the shared Core-backed catalogue.
 * Custom entry is deferred; closing never changes the selected grade.
 */
import React, { useEffect, useState } from 'react';
import { useBridgeStore } from '../../store/useBridgeStore';
import { materialPropertiesFor, type MaterialProperties } from '../../services/materialInputs';
import { DialogFrame } from './DialogFrame';
import { DialogField } from './DialogField';

const dialogButtonClass = 'cursor-pointer select-none rounded-[5px] border border-main bg-surface px-3.5 py-1.5 text-center text-xs font-bold text-main transition-colors hover:border-accent hover:bg-accent hover:text-white';
const materialFieldClass = 'grid items-center gap-1 min-[541px]:grid-cols-[minmax(0,280px)_minmax(0,242px)] min-[541px]:gap-[18px]';
const materialInputClass = 'h-7 w-full min-w-0 rounded-md border border-input-border bg-input-disabled! px-[7px] py-px text-left text-input-disabled-text! [[data-theme=dark]_&]:text-sub!';

export function MaterialInputsDialog() {
  const selection = useBridgeStore(s => s.materialDialog)!;
  const constants = useBridgeStore(s => s.constants);
  const fetchCatalogue = useBridgeStore(s => s.fetchMaterialCatalogue);
  const close = () => useBridgeStore.getState().setMaterialDialog(null);
  const [data, setData] = useState<MaterialProperties | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setData(null);
    setError('');
    if (!constants) return;
    let active = true;
    fetchCatalogue(attempt > 0).then(catalogue => {
      const properties = materialPropertiesFor(catalogue, selection.member, selection.grade, constants);
      if (active) setData(properties);
    }).catch(error => {
      if (active) setError(String(error));
    });
    return () => { active = false; };
  }, [selection.member, selection.grade, constants, fetchCatalogue, attempt]);

  return <DialogFrame title="Material Information" className="max-w-[582px]" onClose={close}>
    <div className="grid min-h-0 gap-2.5 overflow-auto px-5 pt-4">
      {error && <div role="alert" className="my-1.5 text-[#b42318] [[data-theme=dark]_&]:text-danger">Could not load material properties. {error}
        <button type="button" className={`${dialogButtonClass} ml-3`} onClick={() => setAttempt(value => value + 1)}>Retry</button>
      </div>}
      {!data ? !error && <p role="status">Loading material properties…</p> : <>
        <div className={materialFieldClass}>
          <label htmlFor="material-name">Material</label>
          <input id="material-name" className={materialInputClass} value={data.material} readOnly />
        </div>
        {data.fields.map(field => <DialogField key={field.id} field={field} value={data.values[field.id!]}
          className={materialFieldClass} inputClassName={materialInputClass} inputMode="decimal" />)}
      </>}
    </div>
    <footer className="flex shrink-0 justify-end px-5 pt-2 pb-4">
      <button type="button" className={`${dialogButtonClass} min-w-[90px]`} onClick={close}>OK</button>
    </footer>
  </DialogFrame>;
}
