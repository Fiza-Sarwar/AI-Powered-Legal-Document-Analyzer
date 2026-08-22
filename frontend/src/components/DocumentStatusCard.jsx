import React from 'react';
import { MoreHorizontal, FileText, Eye, Download } from 'lucide-react';

const DocumentStatusCard = ({ document }) => {
  const docData = {
    title: document?.title || 'NDA_v3.2_Draft.pdf',
    fileSize: document?.file_size || '1.1 MB',
    fileType: 'PDF',
    analyzedDate: document?.analyzed_date ? new Date(document.analyzed_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '07 Nov 2025',
    lastEditedBy: document?.last_edited_by || 'Anna K., Associate',
    progress: document?.progress_percentage ?? 91,
    stage: document?.stage || 'Clause Analysis',
    fileUrl: document?.file || '#'
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-slate-900 tracking-tight">
          Document Status
        </h2>
        <button className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer">
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Main File Box */}
      <div className="bg-slate-50/80 border border-slate-100 rounded-xl p-3.5 flex items-center justify-between mb-5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 font-bold text-xs shrink-0">
            <FileText className="w-5 h-5 text-rose-500" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900 truncate">
              {docData.title}
            </h3>
            <p className="text-xs text-slate-400 font-medium">
              {docData.fileType} - {docData.fileSize}
            </p>
          </div>
        </div>

        {/* View / Download Actions */}
        <div className="flex items-center gap-1.5 shrink-0 pl-2">
          <button
            onClick={() => window.open(docData.fileUrl, '_blank')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white transition-all cursor-pointer"
            title="View Document"
          >
            <Eye className="w-4 h-4" />
          </button>
          <a
            href={docData.fileUrl}
            download
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white transition-all cursor-pointer"
            title="Download Document"
          >
            <Download className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Metadata Detail Rows */}
      <div className="space-y-2.5 text-xs mb-6">
        <div className="flex justify-between items-center">
          <span className="text-slate-400 font-medium">Analyzed:</span>
          <span className="text-slate-800 font-semibold">{docData.analyzedDate}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-400 font-medium">Last Edited:</span>
          <span className="text-slate-800 font-semibold">{docData.lastEditedBy}</span>
        </div>
      </div>

      {/* AI Review Progress */}
      <div>
        <div className="flex justify-between items-center text-xs font-semibold mb-2">
          <span className="text-slate-700">AI Review Progress</span>
          <span className="text-emerald-600 font-bold">{docData.progress}% complete</span>
        </div>

        {/* Progress Bar Container */}
        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden mb-3">
          <div
            className="bg-gradient-to-r from-teal-400 to-cyan-500 h-full rounded-full transition-all duration-500"
            style={{ width: `${docData.progress}%` }}
          />
        </div>

        {/* Stage Pill */}
        <div className="inline-block px-2.5 py-1 rounded-full bg-slate-100 text-[11px] font-medium text-slate-500 border border-slate-200/60">
          Stage: {docData.stage}
        </div>
      </div>
    </div>
  );
};

export default DocumentStatusCard;
