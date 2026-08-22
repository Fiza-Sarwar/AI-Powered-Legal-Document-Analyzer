import React, { useState, useMemo } from 'react';
import {
  FileText,
  ShieldCheck,
  Briefcase,
  FileCode,
  Lock,
  Download,
  Copy,
  Check,
  Printer,
  Sparkles,
  ArrowRight,
  ChevronRight,
  Edit3,
  Eye,
  Building2,
  Calendar,
  DollarSign,
  Scale
} from 'lucide-react';

const TEMPLATES = [
  {
    id: 'nda',
    title: 'Standard Non-Disclosure Agreement (NDA)',
    tag: 'Confidentiality',
    description: 'Mutual confidentiality agreement protecting proprietary technology, trade secrets, and corporate data.',
    icon: ShieldCheck,
    badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    defaultValues: {
      partyA: 'Apex LegalTech Solutions Inc.',
      partyB: 'Starlight Innovations LLC',
      effectiveDate: new Date().toISOString().split('T')[0],
      jurisdiction: 'State of New York',
      penaltyAmount: '$50,000',
      duration: '3 Years'
    },
    generateText: (v) => `MUTUAL NON-DISCLOSURE AGREEMENT

THIS NON-DISCLOSURE AGREEMENT (the "Agreement") is entered into as of ${v.effectiveDate || '[EFFECTIVE DATE]'}, by and between:

DISCLOSING PARTY: ${v.partyA || '[PARTY A NAME]'}, a corporation organized under the laws of ${v.jurisdiction || '[JURISDICTION]'} ("Party A"); and
RECEIVING PARTY: ${v.partyB || '[PARTY B NAME]'}, a corporation organized under the laws of ${v.jurisdiction || '[JURISDICTION]'} ("Party B").

1. PURPOSE OF DISCLOSURE
Party A and Party B intend to engage in commercial discussions regarding a potential business relationship (the "Purpose"). In connection with the Purpose, Party A may disclose confidential proprietary technical, financial, and strategic information.

2. CONFIDENTIALITY OBLIGATIONS
The Receiving Party agrees to hold all Confidential Information in strict confidence and shall not disclose, reproduce, or distribute such information to any third party without prior written authorization.

3. TERM AND DURATION
The obligations of confidentiality under this Agreement shall remain in full force and effect for a period of ${v.duration || '3 Years'} from the Effective Date.

4. BREACH AND LIQUIDATED DAMAGES
Any unauthorized disclosure or breach of this Agreement shall entitle the Disclosing Party to seek immediate injunctive relief and liquidated damages in the amount of ${v.penaltyAmount || '$50,000'} per violation, in addition to all available legal remedies.

5. GOVERNING LAW AND JURISDICTION
This Agreement shall be governed by and construed in accordance with the laws of ${v.jurisdiction || 'State of New York'}, without regard to conflict of law principles.

IN WITNESS WHEREOF, the parties hereto have executed this Non-Disclosure Agreement as of the Effective Date.

_________________________________             _________________________________
By: ${v.partyA || '[PARTY A NAME]'}                     By: ${v.partyB || '[PARTY B NAME]'}
Title: Authorized Signatory                   Title: Authorized Signatory`
  },
  {
    id: 'msa',
    title: 'Master Services Agreement (MSA)',
    tag: 'Enterprise Commercial',
    description: 'Enterprise master service agreement governing software deliverables, milestones, payment terms, and liability caps.',
    icon: Briefcase,
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    defaultValues: {
      partyA: 'Enterprise Software Corp',
      partyB: 'Global Logistics Partners',
      effectiveDate: new Date().toISOString().split('T')[0],
      jurisdiction: 'State of California',
      penaltyAmount: '$100,000',
      duration: '12 Months'
    },
    generateText: (v) => `MASTER SERVICES AGREEMENT

THIS MASTER SERVICES AGREEMENT is executed on ${v.effectiveDate || '[EFFECTIVE DATE]'}, by and between:

CLIENT: ${v.partyB || '[CLIENT NAME]'}, having its principal place of business in ${v.jurisdiction || '[JURISDICTION]'} ("Client"); and
SERVICE PROVIDER: ${v.partyA || '[PROVIDER NAME]'} ("Provider").

1. SCOPE OF SERVICES
Provider shall deliver professional software engineering, deployment, and cloud infrastructure support services as detailed in Statements of Work ("SOW") executed pursuant to this MSA.

2. COMPENSATION AND PAYMENT
Client shall pay Provider agreed fees within thirty (30) days of invoice receipt. Overdue balances shall accrue late charges at 1.5% per month or the maximum rate permitted by law.

3. LIMITATION OF LIABILITY
Neither party's cumulative liability under this Agreement shall exceed ${v.penaltyAmount || '$100,000'} or the total fees paid under the applicable SOW in the preceding 12 months.

4. TERM & TERMINATION
This Agreement commences on ${v.effectiveDate || '[EFFECTIVE DATE]'} for an initial term of ${v.duration || '12 Months'}. Either party may terminate with thirty (30) days written notice.

5. GOVERNING LAW
This Agreement shall be governed by the laws of ${v.jurisdiction || 'State of California'}.

IN WITNESS WHEREOF, the parties have executed this Master Services Agreement.

_________________________________             _________________________________
By: ${v.partyA || '[PROVIDER NAME]'}                   By: ${v.partyB || '[CLIENT NAME]'}
Title: Chief Executive Officer                 Title: Managing Director`
  },
  {
    id: 'employment',
    title: 'Employment & Software Licensing Contract',
    tag: 'IP & Employment',
    description: 'Software developer employment contract with explicit IP assignment, work-for-hire rights, and non-compete clauses.',
    icon: FileCode,
    badgeBg: 'bg-purple-50 text-purple-700 border-purple-200',
    defaultValues: {
      partyA: 'Innovate AI Labs Inc.',
      partyB: 'Jane Doe (Software Engineer)',
      effectiveDate: new Date().toISOString().split('T')[0],
      jurisdiction: 'UK High Court (London)',
      penaltyAmount: '$25,000',
      duration: 'Indefinite'
    },
    generateText: (v) => `SOFTWARE DEVELOPER EMPLOYMENT & IP ASSIGNMENT CONTRACT

THIS AGREEMENT is made on ${v.effectiveDate || '[EFFECTIVE DATE]'}, between:

EMPLOYER: ${v.partyA || '[EMPLOYER NAME]'} ("Company"); and
EMPLOYEE / DEVELOPER: ${v.partyB || '[EMPLOYEE NAME]'} ("Employee").

1. APPOINTMENT AND DUTIES
The Company hereby employs the Employee as a Senior Software Engineer. The Employee agrees to perform all technical duties diligently in accordance with Company policies.

2. INTELLECTUAL PROPERTY ASSIGNMENT ("WORK MADE FOR HIRE")
All code, software architectures, inventions, patents, and documentation authored or developed by Employee during employment shall be the sole and exclusive property of ${v.partyA || '[EMPLOYER NAME]'}.

3. CONFIDENTIALITY & NON-SOLICITATION
Employee shall not disclose proprietary source code or solicit Company clients during employment and for a period of ${v.duration || '2 Years'} following termination.

4. BREACH OF IP COVENANTS
Violation of Section 2 or Section 3 shall subject Employee to immediate termination and liquidated damages of ${v.penaltyAmount || '$25,000'}.

5. JURISDICTION
This Contract shall be governed by the laws of ${v.jurisdiction || 'UK High Court (London)'}.

IN WITNESS WHEREOF, the parties hereto have signed this Contract.

_________________________________             _________________________________
Employer: ${v.partyA || '[EMPLOYER NAME]'}             Employee: ${v.partyB || '[EMPLOYEE NAME]'}`
  },
  {
    id: 'dpa',
    title: 'GDPR Data Processing Addendum (DPA)',
    tag: 'Data Protection',
    description: 'GDPR Article 28 compliant data processor addendum establishing sub-processor security standards and audit rights.',
    icon: Lock,
    badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
    defaultValues: {
      partyA: 'Global Cloud Systems SA',
      partyB: 'Data Processor Inc.',
      effectiveDate: new Date().toISOString().split('T')[0],
      jurisdiction: 'EU Court of Arbitration',
      penaltyAmount: '€100,000',
      duration: 'Co-terminus with MSA'
    },
    generateText: (v) => `GDPR DATA PROCESSING ADDENDUM (DPA)

THIS DATA PROCESSING ADDENDUM is entered into on ${v.effectiveDate || '[EFFECTIVE DATE]'}, by and between:

DATA CONTROLLER: ${v.partyA || '[CONTROLLER NAME]'} ("Controller"); and
DATA PROCESSOR: ${v.partyB || '[PROCESSOR NAME]'} ("Processor").

1. PROCESSING OF PERSONAL DATA
Processor shall process Personal Data solely on documented instructions from Controller in compliance with EU General Data Protection Regulation (GDPR) Article 28.

2. SECURITY MEASURES
Processor shall implement appropriate technical and organizational measures to ensure a level of security appropriate to the risk, including encryption and SOC2 certification.

3. SUB-PROCESSORS
Processor shall not engage any third-party sub-processor without prior written authorization from Controller.

4. DATA BREACH NOTIFICATION
In the event of a Personal Data breach, Processor shall notify Controller without undue delay and no later than 24 hours after becoming aware.

5. GOVERNING LAW
This Addendum is governed by the laws of ${v.jurisdiction || 'EU Court of Arbitration'}.

IN WITNESS WHEREOF, the parties have executed this Addendum.

_________________________________             _________________________________
Controller: ${v.partyA || '[CONTROLLER NAME]'}          Processor: ${v.partyB || '[PROCESSOR NAME]'}`
  }
];

const LegalFormsView = () => {
  const [selectedTemplate, setSelectedTemplate] = useState(TEMPLATES[0]);
  const [formValues, setFormValues] = useState(TEMPLATES[0].defaultValues);
  const [copied, setCopied] = useState(false);
  const [activeMode, setActiveMode] = useState('split'); // 'split', 'form', 'preview'

  const handleSelectTemplate = (tpl) => {
    setSelectedTemplate(tpl);
    setFormValues(tpl.defaultValues);
  };

  const handleInputChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  // Generated document text
  const documentText = useMemo(() => {
    return selectedTemplate.generateText(formValues);
  }, [selectedTemplate, formValues]);

  // Download as TXT file
  const handleDownloadTxt = () => {
    const element = document.createElement('a');
    const file = new Blob([documentText], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = `${selectedTemplate.id}_${formValues.partyA.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Download as PDF (Print Window)
  const handlePrintPdf = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>${selectedTemplate.title}</title>
          <style>
            body { font-family: 'Times New Roman', serif; padding: 40px; line-height: 1.6; color: #111; font-size: 13pt; }
            h1 { text-align: center; font-size: 16pt; text-transform: uppercase; margin-bottom: 30px; letter-spacing: 1px; }
            pre { font-family: 'Times New Roman', serif; white-space: pre-wrap; word-wrap: break-word; font-size: 12pt; }
          </style>
        </head>
        <body>
          <pre>${documentText}</pre>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 300);
  };

  // Copy to clipboard
  const handleCopyText = () => {
    navigator.clipboard.writeText(documentText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-indigo-500/10 to-transparent pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-indigo-300" /> Automated Legal Document Suite
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white font-sans">
              Legal Forms & Document Generator
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-xl">
              Select pre-configured legal templates, customize variables in real time, and export court-ready contracts.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyText}
              className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-all border border-white/10 flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Text'}</span>
            </button>
            <button
              onClick={handleDownloadTxt}
              className="px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export .TXT</span>
            </button>
            <button
              onClick={handlePrintPdf}
              className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Export PDF / Print</span>
            </button>
          </div>
        </div>
      </div>

      {/* 1. Template Selection Gallery */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-600" />
            <span>Select Legal Template Gallery</span>
          </h2>
          <span className="text-xs text-slate-500 font-medium">4 Verified Precedent Templates</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TEMPLATES.map((tpl) => {
            const Icon = tpl.icon;
            const isSelected = selectedTemplate.id === tpl.id;

            return (
              <div
                key={tpl.id}
                onClick={() => handleSelectTemplate(tpl)}
                className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-indigo-50/50 border-indigo-500 ring-2 ring-indigo-500/20 shadow-md'
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${tpl.badgeBg}`}>
                      {tpl.tag}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-xs mb-1.5 leading-snug">
                    {tpl.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                    {tpl.description}
                  </p>
                </div>

                <div className="mt-4 pt-2 border-t border-slate-100/80 flex items-center justify-between text-[11px]">
                  <span className={`font-semibold ${isSelected ? 'text-indigo-600' : 'text-slate-400'}`}>
                    {isSelected ? 'Selected' : 'Use Template'}
                  </span>
                  <ChevronRight className={`w-3.5 h-3.5 ${isSelected ? 'text-indigo-600' : 'text-slate-300'}`} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Builder Grid: Form Panel + Live Document Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 2. Dynamic Form Builder Panel */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">Contract Variable Builder</h3>
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                {selectedTemplate.tag}
              </span>
            </div>

            <div className="space-y-4 text-xs font-sans">
              {/* Party A */}
              <div>
                <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  <span>Disclosing Party / Party A (Licensor)</span>
                </label>
                <input
                  type="text"
                  value={formValues.partyA}
                  onChange={(e) => handleInputChange('partyA', e.target.value)}
                  placeholder="Enter Party A Legal Name..."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>

              {/* Party B */}
              <div>
                <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  <span>Receiving Party / Party B (Licensee)</span>
                </label>
                <input
                  type="text"
                  value={formValues.partyB}
                  onChange={(e) => handleInputChange('partyB', e.target.value)}
                  placeholder="Enter Party B Legal Name..."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>

              {/* Effective Date & Jurisdiction Row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Effective Date</span>
                  </label>
                  <input
                    type="date"
                    value={formValues.effectiveDate}
                    onChange={(e) => handleInputChange('effectiveDate', e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <Scale className="w-3.5 h-3.5 text-slate-400" />
                    <span>Jurisdiction</span>
                  </label>
                  <select
                    value={formValues.jurisdiction}
                    onChange={(e) => handleInputChange('jurisdiction', e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="State of New York">State of New York (US)</option>
                    <option value="State of California">State of California (US)</option>
                    <option value="UK High Court (London)">UK High Court (London)</option>
                    <option value="EU Court of Arbitration">EU Court of Arbitration</option>
                  </select>
                </div>
              </div>

              {/* Penalty Amount & Duration Row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                    <span>Breach Penalty Cap</span>
                  </label>
                  <input
                    type="text"
                    value={formValues.penaltyAmount}
                    onChange={(e) => handleInputChange('penaltyAmount', e.target.value)}
                    placeholder="e.g. $50,000"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    <span>Term Duration</span>
                  </label>
                  <input
                    type="text"
                    value={formValues.duration}
                    onChange={(e) => handleInputChange('duration', e.target.value)}
                    placeholder="e.g. 3 Years"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">Real-Time Variable Sync</span>
            <span className="text-indigo-600 font-bold flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Live Preview Ready
            </span>
          </div>
        </div>

        {/* 3. Live Document Preview Pane */}
        <div className="lg:col-span-7 bg-slate-900 rounded-2xl p-5 border border-slate-800 shadow-xl flex flex-col justify-between text-white">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-indigo-400" />
              <h3 className="font-bold text-white text-sm font-sans">Live Document Preview</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                Court-Ready Draft
              </span>
            </div>
          </div>

          {/* Paper Sheet Preview Area */}
          <div className="flex-1 bg-white text-slate-900 p-6 md:p-8 rounded-xl border border-slate-200 shadow-2xl overflow-y-auto max-h-[520px] font-mono text-xs leading-relaxed scrollbar-thin">
            <div className="text-center font-bold text-sm text-slate-900 mb-6 uppercase tracking-wider font-serif">
              {selectedTemplate.title}
            </div>

            <pre className="whitespace-pre-wrap font-mono text-xs text-slate-800 leading-relaxed">
              {documentText}
            </pre>
          </div>

          {/* Document Footer Controls */}
          <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <span className="text-slate-400 text-[11px]">
              Formatted for legal compliance under {formValues.jurisdiction || 'selected jurisdiction'}.
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadTxt}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-all border border-slate-700 flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save .TXT</span>
              </button>
              <button
                onClick={handlePrintPdf}
                className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Export PDF</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LegalFormsView;
