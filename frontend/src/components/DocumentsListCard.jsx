import React from 'react';
import { MoreHorizontal, FileText, Eye, Download, ChevronDown } from 'lucide-react';

const DocumentsListCard = ({ documents, onSelectDocument, activeDocId, searchQuery }) => {
  const sampleDocs = [
    { id: 1, title: 'NDA_v3.2_Draft.pdf', type: 'PDF', size: '1.1 MB', file: '#' },
    { id: 2, title: 'SupplierContract.docx', type: 'DOC', size: '0.63 MB', file: '#' },
    { id: 3, title: 'NDA_v4.1_Final.pdf', type: 'PDF', size: '1.4 MB', file: '#' },
  ];

  const rawDocList = documents && documents.length > 0 ? documents : sampleDocs;

  const filteredDocs = React.useMemo(() => {
    if (!searchQuery || !searchQuery.trim()) return rawDocList;
    const q = searchQuery.toLowerCase().trim();
    return rawDocList.filter(
      (doc) =>
        doc.title?.toLowerCase().includes(q) ||
        doc.clause_type?.toLowerCase().includes(q) ||
        doc.risk_zone?.toLowerCase().includes(q)
    );
  }, [rawDocList, searchQuery]);

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-base font-bold text-slate-900 tracking-tight">
            Documents
          </h2>
          <button className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-slate-400 font-medium mb-4">
          Last AI Documents Reviews
        </p>

        {/* List of Files */}
        <div className="space-y-3">
          {filteredDocs.length > 0 ? (
            filteredDocs.map((doc) => {
              const isSelected = activeDocId === doc.id;
              const fileSize = doc.file_size || doc.size || '1.2 MB';
              const fileType = doc.title?.endsWith('.docx') ? 'DOC' : 'PDF';

              return (
                <div
                  key={doc.id}
                  onClick={() => onSelectDocument && onSelectDocument(doc)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                    isSelected
                      ? 'bg-indigo-50/50 border-indigo-200 ring-1 ring-indigo-500/20'
                      : 'bg-slate-50/70 border-slate-100 hover:border-slate-200 hover:bg-slate-100/60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                      fileType === 'DOC' ? 'bg-blue-50 text-blue-600' : 'bg-rose-50 text-rose-600'
                    }`}>
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-semibold text-slate-900 truncate">
                        {doc.title}
                      </h4>
                      <p className="text-[11px] text-slate-400 font-medium">
                        {fileType} - {fileSize}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0 pl-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (doc.file) window.open(doc.file, '_blank');
                      }}
                      className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-white transition-colors"
                      title="View"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <a
                      href={doc.file || '#'}
                      download
                      onClick={(e) => e.stopPropagation()}
                      className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-white transition-colors"
                      title="Download"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-4 text-center text-slate-400 text-xs italic bg-slate-50 rounded-xl">
              No documents match "{searchQuery}"
            </div>
          )}
        </div>
      </div>

      {/* Show All Link */}
      <div className="mt-5 pt-3 border-t border-slate-100">
        <button className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-colors cursor-pointer">
          <span>Show all ({filteredDocs.length})</span>
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default DocumentsListCard;
