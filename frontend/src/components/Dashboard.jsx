import React, { useState, useEffect } from 'react';
import StatsCardsRow from './StatsCardsRow';
import DocumentStatusCard from './DocumentStatusCard';
import AISummaryCard from './AISummaryCard';
import AIRiskTrendChart from './AIRiskTrendChart';
import RelevantCasesTable from './RelevantCasesTable';
import DocumentsListCard from './DocumentsListCard';
import UploadModal from './UploadModal';
import RewriteModal from './RewriteModal';
import SkeletonLoader from './SkeletonLoader';
import ErrorBanner from './ErrorBanner';
import { getDocuments, uploadDocument } from '../services/api';

const Dashboard = ({ isUploadOpen, setIsUploadOpen, searchQuery }) => {
  const [documents, setDocuments] = useState([]);
  const [currentDocument, setCurrentDocument] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRewriteOpen, setIsRewriteOpen] = useState(false);

  const fetchDashboardData = async (showLoader = true) => {
    if (showLoader) setIsLoading(true);
    setError(null);
    try {
      const docsData = await getDocuments();
      setDocuments(docsData);
      setCurrentDocument((selected) => {
        if (!docsData?.length) return null;
        return docsData.find((doc) => doc.id === selected?.id) || docsData[0];
      });
      setIsLoading(false);
    } catch (err) {
      console.warn("Backend unavailable or empty, defaulting to interactive mock data:", err);
      setError(
        "Could not connect to Django API backend at http://127.0.0.1:8000/api/. Displaying interactive frontend demonstration state."
      );
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const refreshInterval = window.setInterval(() => fetchDashboardData(false), 15000);
    return () => window.clearInterval(refreshInterval);
  }, []);

  // Handle PDF file upload submission
  const handleUploadDocument = async (file, title, onProgress) => {
    const newDoc = await uploadDocument(file, title, onProgress);
    setCurrentDocument(newDoc);
    await fetchDashboardData(false);
    setError(null);
    return newDoc;
  };

  const completedDocuments = documents.filter((doc) => doc.progress_percentage === undefined || doc.progress_percentage >= 100);
  const getComplianceScore = (doc) => {
    const explicitScore = Number(doc.compliance_score);
    if (Number.isFinite(explicitScore) && explicitScore > 0) return Math.min(100, Math.max(0, explicitScore));
    return Math.min(100, Math.max(0, 100 - (Number(doc.risk_score) || 0) * 10));
  };

  // All top-line values come from the current API response, including legacy rows.
  const computedStats = {
    total_documents: completedDocuments.length,
    total_pages: completedDocuments.reduce((total, doc) => total + (Number(doc.pages_count) || 0), 0),
    high_risk_contracts: completedDocuments.filter((doc) => ['HIGH', 'CRITICAL'].includes(String(doc.risk_zone).toUpperCase())).length,
    average_compliance: completedDocuments.length
      ? completedDocuments.reduce((total, doc) => total + getComplianceScore(doc), 0) / completedDocuments.length
      : 0,
  };

  if (isLoading) {
    return <SkeletonLoader />;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Error Alert Banner if backend is unreachable */}
      {error && (
        <ErrorBanner
          message={error}
          onRetry={fetchDashboardData}
          onDismiss={() => setError(null)}
        />
      )}

      {/* Top 4 Stat Cards Row */}
      <StatsCardsRow stats={computedStats} />

      {/* Main Grid: Left Column (Status & Summary) | Right Column (Trend & Table) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (1/3 width on desktop) */}
        <div className="space-y-6 lg:col-span-1 flex flex-col justify-between">
          {/* 1. Document Status Card */}
          <DocumentStatusCard document={currentDocument} />

          {/* 2. AI Summary Card */}
          <AISummaryCard
            summary={currentDocument}
            onRewriteClick={() => setIsRewriteOpen(true)}
          />

          {/* 3. Documents List Card */}
          <DocumentsListCard
            documents={documents}
            activeDocId={currentDocument?.id}
            onSelectDocument={(doc) => setCurrentDocument(doc)}
            searchQuery={searchQuery}
          />
        </div>

        {/* Right Column (2/3 width on desktop) */}
        <div className="space-y-6 lg:col-span-2 flex flex-col justify-between">
          {/* 1. AI Risk Trend Chart */}
          <AIRiskTrendChart documents={completedDocuments} getComplianceScore={getComplianceScore} />

          {/* 2. Relevant Cases Table */}
          <RelevantCasesTable
            cases={currentDocument?.relevant_cases}
            searchQuery={searchQuery}
          />
        </div>
      </div>

      {/* Upload Document Modal Dialog */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploadSuccess={handleUploadDocument}
      />

      {/* Suggested Rewrite Modal Dialog */}
      <RewriteModal
        isOpen={isRewriteOpen}
        onClose={() => setIsRewriteOpen(false)}
        document={currentDocument}
      />
    </div>
  );
};

export default Dashboard;
