import React from 'react';
import { X, Sparkles, Check, Copy } from 'lucide-react';

const RewriteModal = ({ isOpen, onClose, document }) => {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen) return null;

  const originalClause = "The Licensee shall be granted a limited, non-transferable license to utilize the Proprietary Software solely for internal evaluation purposes.";
  
  const suggestedRewrite = document?.recommendation 
    ? `Suggested Clause Modification based on AI Analysis:\n"${document.recommendation}"`
    : 'The Licensee is hereby granted a non-exclusive, worldwide, non-transferable license to use the Software solely for internal evaluation purposes, subject to explicit exclusivity exceptions defined in Schedule B.';

  const handleCopy = () => {
    navigator.clipboard.writeText(suggestedRewrite);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 shadow-2xl p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">AI Suggested Clause Rewrite</h3>
            <p className="text-xs text-slate-500">LegalInspect automated risk mitigation suggestion</p>
          </div>
        </div>

        {/* Original vs Suggested */}
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              Current Clause
            </label>
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 leading-relaxed font-mono">
              {originalClause}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-emerald-600 uppercase tracking-wider">
                Recommended AI Revision
              </label>
              <button
                onClick={handleCopy}
                className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center gap-1 font-semibold cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Clause'}</span>
              </button>
            </div>
            <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-xl text-xs text-emerald-950 font-semibold leading-relaxed shadow-2xs">
              {suggestedRewrite}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition-all shadow-md cursor-pointer"
          >
            Apply to Document
          </button>
        </div>
      </div>
    </div>
  );
};

export default RewriteModal;
