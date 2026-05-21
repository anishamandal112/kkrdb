import type { ProposalDocument, ProposalFormData } from '../types';

interface Props {
  form: ProposalFormData;
  onChange: (updates: Partial<ProposalFormData>) => void;
}

const DOC_SECTIONS: { label: string; type: ProposalDocument['type']; description: string }[] = [
  { label: 'Supporting Documents', type: 'Supporting', description: 'General supporting documents and correspondence' },
  { label: 'DPR (Detailed Project Report)', type: 'DPR', description: 'Technical feasibility and project scope report' },
  { label: 'BOQ (Bill of Quantities)', type: 'BOQ', description: 'Detailed bill of quantities and cost estimates' },
  { label: 'Recommendation Documents', type: 'Recommendation', description: 'Official recommendations from competent authority' },
  { label: 'Geo-tag Photos', type: 'GeoTag', description: 'GPS-tagged site photographs' },
];

const DECLARATIONS = [
  'I certify that all information provided in this proposal is accurate and complete to the best of my knowledge.',
  'The proposal has been reviewed and approved at the department level before submission.',
  'All supporting documents attached have been verified and are authentic.',
];

let docIdCounter = 100;

function UploadSection({
  label,
  type,
  description,
  docs,
  onAdd,
}: {
  label: string;
  type: ProposalDocument['type'];
  description: string;
  docs: ProposalDocument[];
  onAdd: (doc: ProposalDocument) => void;
}) {
  const sectionDocs = docs.filter((d) => d.type === type);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    files.forEach((f) => {
      onAdd({
        id: `DOC-${String(docIdCounter++).padStart(3, '0')}`,
        name: f.name,
        type,
        size: `${(f.size / 1024 / 1024).toFixed(1)} MB`,
        uploadedAt: new Date().toISOString().slice(0, 10),
      });
    });
    e.target.value = '';
  }

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-4">
      <p className="text-xs font-medium text-slate-700 mb-0.5">{label}</p>
      <p className="text-xs text-slate-400 mb-3">{description}</p>
      <label className="block border-2 border-dashed border-slate-300 rounded-lg p-3 text-center text-xs text-slate-400 cursor-pointer hover:border-slate-400 transition-colors">
        <p>Drag & drop or <span className="text-[#1e3a5f]">browse</span></p>
        <p className="mt-0.5">PDF, DOC, XLS, JPG up to 10 MB</p>
        <input type="file" multiple onChange={handleFileChange} className="hidden" accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png" />
      </label>
      {sectionDocs.length > 0 && (
        <ul className="mt-2 space-y-1">
          {sectionDocs.map((d) => (
            <li key={d.id} className="flex items-center justify-between text-xs bg-slate-50 rounded px-2.5 py-1.5 border border-slate-200">
              <span className="text-slate-700 truncate max-w-[200px]">{d.name}</span>
              <span className="text-slate-400 ml-2 whitespace-nowrap">{d.size}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function StepDocuments({ form, onChange }: Props) {
  function handleAddDoc(doc: ProposalDocument) {
    onChange({ documents: [...form.documents, doc] });
  }

  const allChecked = form.declarationAccepted;

  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-700 mb-4">Documents &amp; Declarations</h3>

      <div className="space-y-3 mb-6">
        {DOC_SECTIONS.map((s) => (
          <UploadSection
            key={s.type}
            label={s.label}
            type={s.type}
            description={s.description}
            docs={form.documents}
            onAdd={handleAddDoc}
          />
        ))}
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <p className="text-xs font-semibold text-amber-800 mb-3">Declaration</p>
        <p className="text-xs text-amber-700 mb-3">
          All declarations below must be accepted before submitting the proposal.
        </p>
        <div className="space-y-2">
          {DECLARATIONS.map((decl, i) => (
            <label key={i} className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={allChecked}
                onChange={(e) => onChange({ declarationAccepted: e.target.checked })}
                className="mt-0.5 w-4 h-4 rounded border-slate-300"
              />
              <span className="text-xs text-slate-700">{decl}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
