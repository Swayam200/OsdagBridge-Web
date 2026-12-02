/** Fixed illustrations for layout review; never derived from the current inputs. */
import React from 'react';

type Diagram = 'typical' | 'girder-overview' | 'girder-section' | 'stiffener' | 'bracing' | 'angle';

const viewBoxes: Record<Diagram, string> = {
  typical: '0 0 1000 310',
  'girder-overview': '0 0 1000 165',
  'girder-section': '0 0 400 310',
  stiffener: '0 0 1000 220',
  bracing: '0 0 400 220',
  angle: '0 0 400 200',
};

const diagramWidths: Record<Diagram, string> = {
  typical: 'min-w-[700px] max-w-[1000px]',
  'girder-overview': 'min-w-[650px] max-w-[1000px]',
  'girder-section': 'max-w-[400px]',
  stiffener: 'min-w-[650px] max-w-[1000px]',
  bracing: 'max-w-[340px]',
  angle: 'max-w-[340px]',
};

const descriptions: Record<Diagram, string> = {
  typical: 'Bridge cross-section with sample dimensions',
  'girder-overview': 'Bridge cross-section with an exterior girder highlighted',
  'girder-section': 'Girder I-section with sample dimensions',
  stiffener: 'Girder web with sample bearing and intermediate stiffeners',
  bracing: 'X-bracing between two girders',
  angle: 'Double-angle section with sample dimensions',
};

// Exact schema IDs keep unrelated Desktop model widgets out of this read-only renderer.
export const staticDiagramFields: Record<string, Diagram> = {
  'member_properties.girder_details.cad_preview': 'girder-overview',
  'member_properties.girder_details.section_preview': 'girder-section',
  'member_properties.stiffener_details.stiffener_details_cad': 'stiffener',
  'member_properties.cross_bracing_details.layout_cad': 'bracing',
  'member_properties.cross_bracing_details.bracing_preview': 'angle',
  'member_properties.cross_bracing_details.top_chord_preview': 'angle',
  'member_properties.cross_bracing_details.bottom_chord_preview': 'angle',
  'member_properties.end_diaphragm_details.bracing_layout_cad': 'bracing',
  'member_properties.end_diaphragm_details.bracing_section_preview': 'angle',
  'member_properties.end_diaphragm_details.top_chord_preview': 'angle',
  'member_properties.end_diaphragm_details.bottom_chord_preview': 'angle',
};

export function StaticInputDiagram({ diagram, memberLabel }: { diagram: Diagram; memberLabel?: string }) {
  // The fixed drawings use dark dimension labels.
  return <figure className="grid justify-items-center gap-1 rounded bg-white p-2">
    <div className="w-full min-w-0 overflow-x-auto">
      <svg viewBox={viewBoxes[diagram]} role="img" aria-label={descriptions[diagram]} className={`mx-auto block w-full ${diagramWidths[diagram]}`}>
        <use href={`/vectors/additional-input-references.svg#${diagram}`} />
        {diagram === 'bracing' && <text x="200" y="195" textAnchor="middle" className="fill-[#90af13] text-[13px] font-bold [font-family:Arial,sans-serif]">
          {memberLabel}
        </text>}
      </svg>
    </div>
    <figcaption className="text-center text-[10px] text-[#686868]">Illustrative example · fixed geometry</figcaption>
  </figure>;
}
