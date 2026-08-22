import React, { useState } from 'react';
import MainLayout from './components/MainLayout';
import Dashboard from './components/Dashboard';
import CasesView from './components/CasesView';
import ComplianceView from './components/ComplianceView';
import LegalFormsView from './components/LegalFormsView';
import SmartReviewView from './components/SmartReviewView';
import LegalSearchView from './components/LegalSearchView';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  return (
    <MainLayout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      onUploadClick={() => setIsUploadOpen(true)}
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
    >
      {activeTab === 'dashboard' ? (
        <Dashboard
          isUploadOpen={isUploadOpen}
          setIsUploadOpen={setIsUploadOpen}
          searchQuery={searchQuery}
        />
      ) : activeTab === 'cases' ? (
        <CasesView
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />
      ) : activeTab === 'compliance' ? (
        <ComplianceView />
      ) : activeTab === 'forms' ? (
        <LegalFormsView />
      ) : activeTab === 'smart-review' ? (
        <SmartReviewView />
      ) : activeTab === 'search' ? (
        <LegalSearchView />
      ) : (
        <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-xs text-center py-16">
          <h2 className="text-2xl font-bold text-slate-900 mb-2 capitalize">{activeTab.replace('-', ' ')} View</h2>
          <p className="text-slate-500 text-sm max-w-md mx-auto">
            This module is ready for expandability in LegalInspect. Select <span className="font-semibold text-indigo-600 cursor-pointer" onClick={() => setActiveTab('dashboard')}>Dashboard</span>, <span className="font-semibold text-indigo-600 cursor-pointer" onClick={() => setActiveTab('cases')}>Cases</span>, <span className="font-semibold text-indigo-600 cursor-pointer" onClick={() => setActiveTab('search')}>Legal Search</span>, or <span className="font-semibold text-indigo-600 cursor-pointer" onClick={() => setActiveTab('forms')}>Legal Forms</span>.
          </p>
        </div>
      )}
    </MainLayout>
  );
}

export default App;
