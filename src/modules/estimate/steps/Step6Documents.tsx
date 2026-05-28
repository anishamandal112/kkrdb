// src/modules/estimate/steps/Step6Documents.tsx
import type { EstimateDocument } from '../types';

type ZoneKey = 'estimate' | 'boq' | 'drawings' | 'attachments';

interface UploadDoc extends EstimateDocument {
  zone: ZoneKey;
}

interface Props {
  documents: EstimateDocument[];
  onDocumentsChange: (docs: EstimateDocument[]) => void;
}

const ZONES: { key: ZoneKey; label: string; hint: string }[] = [
  { key: 'estimate',     label: 'Estimate Documents',    hint: 'DPR, Abstract, Rate Justification' },
  { key: 'boq',         label: 'BOQ Files',              hint: 'Detailed BOQ in PDF or Excel' },
  { key: 'drawings',    label: 'Technical Drawings',     hint: 'Plan, Section, Details' },
  { key: 'attachments', label: 'Supporting Attachments', hint: 'Survey data, Soil reports, Photos' },
];

export function Step6Documents({ documents, onDocumentsChange }: Props) {
  const typed = documents as UploadDoc[];

  function handleFiles(zone: ZoneKey, e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    const newDocs: UploadDoc[] = files.map(f => ({
      id: `doc-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: f.name,
      url: '#',
      uploadedAt: new Date().toISOString().slice(0, 10),
      zone,
    }));
    onDocumentsChange([...typed, ...newDocs]);
    e.target.value = '';
  }

  function removeDoc(id: string) {
    onDocumentsChange(typed.filter(d => d.id !== id));
  }

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="w-6 h-6 rounded-full bg-[#1e3a5f] text-white text-xs flex items-center justify-center font-semibold">6</span>
        <h3 className="text-sm font-semibold text-slate-700">Documents</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {ZONES.map(({ key, label, hint }) => {
          const zoneDocs = typed.filter(d => d.zone === key);
          return (
            <div key={key}>
              <p className="text-xs font-medium text-slate-700 mb-1.5">{label}</p>
              <label className="block border-2 border-dashed border-slate-300 rounded-lg p-4 text-center cursor-pointer hover:border-[#1e3a5f]/50 transition-colors">
                <svg className="w-5 h-5 mx-auto text-slate-400 mb-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
                <p className="text-xs text-slate-400 mb-0.5">{hint}</p>
                <span className="text-xs text-[#1e3a5f] font-medium hover:underline">Browse Files</span>
                <input type="file" multiple className="hidden" onChange={e => handleFiles(key, e)} />
              </label>

              {zoneDocs.length > 0 && (
                <div className="mt-2 space-y-1.5">
                  {zoneDocs.map(doc => (
                    <div key={doc.id}
                      className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded px-3 py-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="text-xs text-slate-700 truncate">{doc.name}</span>
                      </div>
                      <button
                        onClick={() => removeDoc(doc.id)}
                        className="text-red-400 hover:text-red-600 text-xs ml-2 shrink-0"
                        aria-label={`Remove ${doc.name}`}>
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
