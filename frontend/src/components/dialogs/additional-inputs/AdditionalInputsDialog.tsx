import React, { useEffect, useRef, useState } from 'react';
import { useBridgeStore } from '../../../store/useBridgeStore';
import { fetchAdditionalInputsSchema } from '../../../services/api';
import { additionalFieldPrecision, evaluateTypicalSection, type AdditionalTab, type TypicalEdit, type TypicalRows, type TypicalSectionValues } from '../../../services/typicalSection';
import { DialogFrame } from '../DialogFrame';
import { DialogField } from '../DialogField';
import { AdditionalTabs } from './AdditionalTabs';
import { ReadOnlyAdditionalPanel } from './ReadOnlyAdditionalPanel';
import { StaticInputDiagram } from './StaticInputDiagram';
import { additionalButtonClass } from './additionalInputClasses';

const rowClass = 'grid grid-cols-1 gap-x-6 gap-y-2.5 empty:hidden [--dialog-field-width:200px] [--dialog-column-gap:24px] [&+div:not(:empty)]:mt-2.5 min-[881px]:grid-cols-[repeat(2,minmax(0,calc(var(--dialog-label-width,200px)_+_var(--dialog-column-gap)_+_var(--dialog-field-width))))]';
const typicalFieldClass = 'grid grid-cols-1 items-center gap-1 text-[11px] min-[541px]:grid-cols-[minmax(0,var(--dialog-label-width,200px))_minmax(0,var(--dialog-field-width,200px))] min-[541px]:gap-[var(--dialog-column-gap,24px)]';
const errorClass = 'my-1.5 text-xs text-danger';
const footerButtonClass = `${additionalButtonClass} min-w-20 text-xs min-[541px]:min-w-[120px]`;

function showEditError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  useBridgeStore.getState().showInputErrorDialog(message, () => {});
}

function clearEditError() {
  const { inputErrorDialog, dismissInputErrorDialog } = useBridgeStore.getState();
  if (inputErrorDialog) dismissInputErrorDialog();
}

export function AdditionalInputsDialog() {
  const close = useBridgeStore(s => s.setAdditionalInputsOpen);
  const saveTypicalSection = useBridgeStore(s => s.saveTypicalSection);
  const constants = useBridgeStore(s => s.constants);
  const hasInputError = useBridgeStore(s => s.inputErrorDialog !== null);
  const [snapshot] = useState(() => ({ ...useBridgeStore.getState().inputs }));
  const [savedEdits] = useState(() => {
    const saved = useBridgeStore.getState().savedTypicalSection;
    return saved?.basicInputs === JSON.stringify(snapshot) ? saved.edits : [];
  });
  const edits = useRef(savedEdits);
  const request = useRef<AbortController | null>(null);
  const pending = useRef<Promise<void>>(Promise.resolve());
  const [groups, setGroups] = useState<AdditionalTab[]>([]);
  const [activeGroup, setActiveGroup] = useState(0);
  const [data, setData] = useState<TypicalSectionValues>();
  const [active, setActive] = useState(0);
  const [loadError, setLoadError] = useState('');
  const [schemaError, setSchemaError] = useState('');
  const [schemaAttempt, setSchemaAttempt] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [resetting, setResetting] = useState(false);
  const [validating, setValidating] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setSchemaError('');
    void fetchAdditionalInputsSchema(controller.signal).then(tabs => {
      if (!controller.signal.aborted) setGroups(tabs);
    }).catch(error => {
      if (!controller.signal.aborted) setSchemaError(String(error));
    });
    return () => controller.abort();
  }, [schemaAttempt]);

  useEffect(() => {
    const controller = new AbortController();
    request.current = controller;
    setLoadError('');
    void evaluateTypicalSection(snapshot, edits.current, controller.signal).then(section => {
      if (!controller.signal.aborted) setData(section);
    }).catch(error => {
      if (!controller.signal.aborted) setLoadError(error.message);
    });
    return () => controller.abort();
  }, [attempt, snapshot]);

  const group = groups[activeGroup];
  const typical = group?.schema.id === constants?.KEY_TS_TAB ? group?.schema : undefined;

  function applyEdit(key: string, value: string) {
    const signal = request.current?.signal;
    if (!signal || signal.aborted) return;
    // Serialize edits so a second field uses the last accepted layout.
    setValidating(true);
    const next = pending.current.then(async () => {
      if (signal.aborted) return;
      const candidate = [...edits.current, { key, value }];
      try {
        const section = await evaluateTypicalSection(snapshot, candidate, signal);
        if (signal.aborted) return;
        edits.current = candidate;
        setData(section);
        clearEditError();
      } catch (error) {
        if (!signal.aborted) showEditError(error);
      }
    });
    pending.current = next;
    void next.then(() => {
      if (pending.current === next && !signal.aborted) setValidating(false);
    });
  }

  async function reset() {
    const signal = request.current?.signal;
    if (!signal || signal.aborted) return;
    setResetting(true);
    await pending.current;
    try {
      const section = await evaluateTypicalSection(snapshot, [], signal);
      if (signal.aborted) return;
      setData(section);
      edits.current = [];
      clearEditError();
    } catch (error) {
      if (!signal.aborted) showEditError(error);
    } finally {
      if (!signal.aborted) setResetting(false);
    }
  }

  async function save() {
    setSaving(true);
    try {
      await pending.current;
      if (useBridgeStore.getState().inputErrorDialog || request.current?.signal.aborted) return;
      saveTypicalSection(JSON.stringify(snapshot), edits.current);
      close(false);
    } finally {
      if (!request.current?.signal.aborted) setSaving(false);
    }
  }

  const subtab = typical?.tabs?.[active];
  const blocked = resetting || saving;
  const renderRows = (rows: TypicalRows[] = []) => rows.map((row, index) =>
    <div key={index} className={rowClass}>{row.fields.map(field => {
      const key = field.id;
      const state = key && data?.states[key];
      if (!key || !state || state === 'hidden') return null;
      return <DialogField key={key} className={typicalFieldClass} inputMode="decimal"
        field={{ ...field, precision: data?.precision[key] ?? additionalFieldPrecision(key) }}
        value={data?.values[key]} onEdit={state === 'editable' && !blocked ? value => applyEdit(key, value) : undefined} />;
    })}</div>);

  return <DialogFrame title="Additional Inputs" className="max-w-[1024px]" onClose={() => close(false)}>
    <div className="flex min-h-0 flex-col overflow-auto p-[5px]">
      <AdditionalTabs tabs={groups.map(tab => ({ label: tab.label }))}
        active={activeGroup} onSelect={setActiveGroup} panelId="additional-group-panel"
        label="Additional input groups" groupTabs />
      {schemaError && <div role="alert" className={errorClass}>Could not load inputs. {schemaError}
        <button type="button" className={`${additionalButtonClass} ml-3 text-xs`} onClick={() => setSchemaAttempt(value => value + 1)}>Retry</button>
      </div>}
      {!group ? !schemaError && <p role="status">Loading inputs…</p> : !typical ?
        <ReadOnlyAdditionalPanel key={group.main_id} schema={group.schema} values={snapshot}
          label={group.label} labelledBy={`additional-group-panel-tab-${activeGroup}`} /> :
        <div id="additional-group-panel" role="tabpanel" aria-labelledby={`additional-group-panel-tab-${activeGroup}`}
          className="min-h-0 overflow-auto rounded-b-md border border-border px-1 pb-1.5" aria-busy={validating || resetting}>
          {loadError && <div role="alert" className={errorClass}>{loadError}
            <button type="button" className={`${additionalButtonClass} ml-3 text-xs`} onClick={() => setAttempt(value => value + 1)}>Retry</button>
          </div>}
          {!data ? !loadError && <p role="status">Loading Typical Section defaults…</p> : <>
            <div className="border-b border-border p-2"><StaticInputDiagram diagram="typical" /></div>
            <section className="px-4 pt-4 pb-3.5" aria-labelledby="additional-primary-title">
              <h3 id="additional-primary-title" className="mb-2.5 text-xs font-semibold">Inputs</h3>
              {renderRows(typical.primary_fields?.rows)}
            </section>
            <AdditionalTabs tabs={typical.tabs?.map(tab => ({
              label: tab.label ?? '',
              disabled: tab.disable || (tab.id === constants?.KEY_MD_TAB && snapshot[String(constants?.KEY_INCLUDE_MEDIAN)] !== 'Yes')
                || (tab.id === constants?.KEY_RL_TAB && !['Single Side', 'Both Sides'].includes(String(snapshot[String(constants?.KEY_FOOTPATH)]))),
            })) ?? []} active={active} onSelect={setActive} panelId="additional-subtab" label="Typical Section subtabs" />
            <div id="additional-subtab" role="tabpanel" aria-labelledby={`additional-subtab-tab-${active}`}
              className="rounded-tr-md rounded-b-md border border-border px-[18px] pt-1.5 pb-3"
              style={{ '--dialog-label-width': `${subtab?.label_width ?? 200}px` } as React.CSSProperties}>
              {renderRows(subtab?.rows)}
            </div>
          </>}
        </div>}
    </div>
    <footer className="mx-[5px] mt-px mb-1.5 flex shrink-0 items-center justify-center gap-3 rounded-md border border-border bg-grouped px-2.5 py-2.5 min-[541px]:px-[22px]">
      <button type="button" className={footerButtonClass} disabled={!typical || blocked || (!data && !loadError)} onClick={() => void reset()}>Defaults</button>
      <button type="button" className={footerButtonClass} disabled={!typical || blocked || !data || !!loadError || hasInputError} onClick={() => void save()}>Save</button>
    </footer>
  </DialogFrame>;
}
