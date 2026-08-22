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

  // Fetch documents list from Django REST backend on load
  const fetchDashboardData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const docsData = await getDocuments();
      setDocuments(docsData);
      if (docsData && docsData.length > 0) {
        setCurrentDocument(docsData[0]);
      }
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
  }, []);

  // Handle PDF file upload submission
  const handleUploadDocument = async (file, title, onProgress) => {
    try {
      const newDoc = await uploadDocument(file, title, onProgress);
      setDocuments((prev) => [newDoc, ...prev]);
      setCurrentDocument(newDoc);
      setError(null);
      return newDoc;
    } catch (err) {
      throw err;
    }
  };

  // Compute aggregated stats
  const computedStats = {
    pages_count: currentDocument?.pages_count ?? 47,
    precedents_count: currentDocument?.relevant_cases?.length ?? 12,
    identified_risks_count: currentDocument?.risk_score > 5 ? 8 : 5,
    ai_confidence: currentDocument?.ai_confidence ?? 92,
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
          <AIRiskTrendChart />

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
