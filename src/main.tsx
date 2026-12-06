import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { ComplaintForm } from './components/ComplaintForm';
import { SourceTag } from './components/SourceTagSelector';
import { PrdSkeletonDisplay, formatPrdMarkdown } from './components/PrdSkeletonDisplay';
import { RiceScoreDisplay, formatRiceSummaryText } from './components/RiceScoreDisplay';
import { AbTestDisplay, formatAbTestSummaryText } from './components/AbTestDisplay';
import { CopyButton } from './components/CopyButton';
import { LoadingSpinner } from './components/LoadingSpinner';
import { ErrorMessage } from './components/ErrorMessage';
import { CursorGlow } from './components/CursorGlow';
import { generateProductArtifacts, AnalysisResult } from './services/geminiService';

export function App(): React.JSX.Element {
  const [complaintText, setComplaintText] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedSourceTag, setSelectedSourceTag] = useState<string>('App Store');

  const handleGenerateArtifacts = async (complaint: string, sourceTag?: string): Promise<void> => {
    setComplaintText(complaint);
    const activeTag = sourceTag || selectedSourceTag;
    if (sourceTag) {
      setSelectedSourceTag(sourceTag);
    }
    setIsLoading(true);
    setError(null);

    try {
      const result = await generateProductArtifacts(complaint, activeTag);
      setAnalysisResult(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate PRD artifacts from Gemini API.';
      setError(message);
      setAnalysisResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = (): void => {
    if (complaintText) {
      // WHY: Preserve the chosen feedback source context channel across retries
      void handleGenerateArtifacts(complaintText, selectedSourceTag);
    }
  };

  const handleClearResults = (): void => {
    setAnalysisResult(null);
    setError(null);
  };

  const fullSpecMarkdown = analysisResult
    ? [
        `# AI-PM Copilot Spec (${selectedSourceTag})`,
        `> **Source Complaint:** ${complaintText}`,
        formatPrdMarkdown(analysisResult.prdSkeleton),
        `## RICE Priority Score\n${formatRiceSummaryText(analysisResult.riceScore)}`,
        `## A/B Test Suggestion\n${formatAbTestSummaryText(analysisResult.abTestSuggestion)}`,
      ].join('\n\n')
    : '';

  return (
    <>
      <CursorGlow />
      <div
        className="app-container"
        style={{
          maxWidth: '720px',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
      <header className="app-header">
        <div className="app-brand-row">
          <div className="app-brand-identity">
            <div className="app-logo-mark" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z" />
              </svg>
            </div>
            <h1 className="app-title">AI-PM Copilot</h1>
          </div>
          <span className="app-status-pill">
            <span className="app-status-dot" aria-hidden="true" />
            PRD · RICE · A/B Workbench
          </span>
        </div>
        <p className="app-subtitle">
          Paste a raw user complaint to generate a PRD skeleton, RICE priority score, and A/B test suggestion in seconds.
        </p>
      </header>

      <main className="app-main">
        <ComplaintForm
          onSubmit={handleGenerateArtifacts}
          isLoading={isLoading}
          initialSourceTag={selectedSourceTag as SourceTag}
        />

        {isLoading && (
          <LoadingSpinner message="Analyzing complaint with Gemini AI to generate PRD skeleton, RICE score, & A/B test..." />
        )}

        {error && !isLoading && (
          <ErrorMessage error={error} onRetry={complaintText ? handleRetry : undefined} />
        )}

        {!isLoading && analysisResult && (
          <div
            className="analysis-results-container"
            role="region"
            aria-label="Generated PRD Analysis Results"
            style={{ marginTop: '24px' }}
          >
            <div className="results-toolbar">
              <div className="results-heading-group">
                <span className="results-section-label">Generated Artifacts</span>
              </div>
              <div className="results-actions-group">
                <CopyButton
                  textToCopy={fullSpecMarkdown}
                  label="Copy Full Spec"
                  copiedLabel="Full Spec Copied!"
                />
                <button
                  type="button"
                  onClick={handleClearResults}
                  className="clear-results-button"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="submitted-context-banner">
              <div className="context-row">
                <strong>Source Channel:</strong>
                <span className="context-channel-pill">{selectedSourceTag}</span>
              </div>
              <div className="context-row">
                <strong>Submitted Complaint:</strong> {complaintText}
              </div>
            </div>
            <PrdSkeletonDisplay prd={analysisResult.prdSkeleton} />
            <RiceScoreDisplay riceScore={analysisResult.riceScore} />
            <AbTestDisplay abTest={analysisResult.abTestSuggestion} />
          </div>
        )}
      </main>
    </div>
    </>
  );
}

const rootElement = document.getElementById('root');
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
