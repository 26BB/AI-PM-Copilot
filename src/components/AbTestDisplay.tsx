import React from 'react';
import { AbTestSuggestion } from '../services/geminiService';
import { CopyButton } from './CopyButton';

export interface AbTestDisplayProps {
  /** A/B experiment suggestion containing hypothesis, variants, and primary success metric */
  abTest: AbTestSuggestion;
  /** Optional custom CSS class name for container styling */
  className?: string;
}

/**
 * Formats success metric label with default fallback if unassigned or empty.
 *
 * @param metric - Raw success metric string
 * @returns Cleaned or default success metric string
 */
export function formatAbTestMetric(metric?: string): string {
  // WHY: Verify type is string to prevent TypeError if non-string metric values are passed from unvalidated AI JSON
  if (!metric || typeof metric !== 'string' || !metric.trim()) {
    return 'Conversion / Completion Rate';
  }
  return metric.trim();
}

/**
 * Formats A/B test setup into plain text format suitable for copying to clipboard.
 *
 * @param abTest - AbTestSuggestion object
 * @param formattedMetric - Optional pre-formatted success metric string to avoid redundant computation
 * @returns Formatted plain text string of A/B experiment details
 */
export function formatAbTestSummaryText(abTest: AbTestSuggestion, formattedMetric?: string): string {
  // WHY: Reuse pre-computed formattedMetric when provided to eliminate redundant formatAbTestMetric invocations
  const metric = formattedMetric ?? formatAbTestMetric(abTest?.successMetric);
  const hypothesis = typeof abTest?.hypothesis === 'string' && abTest.hypothesis.trim()
    ? abTest.hypothesis.trim()
    : 'Implementing proposed changes will resolve customer friction.';
  const controlVariant = typeof abTest?.controlVariant === 'string' && abTest.controlVariant.trim()
    ? abTest.controlVariant.trim()
    : 'Current baseline experience';
  const testVariant = typeof abTest?.testVariant === 'string' && abTest.testVariant.trim()
    ? abTest.testVariant.trim()
    : 'Proposed solution experience';

  return `Hypothesis: ${hypothesis}
Control Variant (A): ${controlVariant}
Test Variant (B): ${testVariant}
Primary Success Metric: ${metric}`;
}

/**
 * Renders the A/B Test Suggestion component displaying the feature hypothesis,
 * control variant, proposed test variant, and target primary success metric.
 *
 * @param props - AbTestDisplayProps containing abTest data and optional class name
 * @returns React JSX element displaying formatted A/B experiment details
 */
export function AbTestDisplay({ abTest, className = '' }: AbTestDisplayProps): React.JSX.Element {
  const formattedMetric = formatAbTestMetric(abTest.successMetric);
  // WHY: Pass formattedMetric to avoid redundant formatAbTestMetric call during rendering
  const copySummaryText = formatAbTestSummaryText(abTest, formattedMetric);

  return (
    <section
      className={`ab-test-card ${className}`.trim()}
      aria-label="A/B Test Suggestion Output"
    >
      <header className="ab-test-header">
        <div className="card-title-group">
          <span className="card-icon-badge emerald" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 3h6" />
              <path d="M10 3v6l-5.5 9.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3" />
              <path d="M7.5 15h9" />
            </svg>
          </span>
          <h3 className="ab-test-title">A/B Test Suggestion</h3>
        </div>
        <CopyButton textToCopy={copySummaryText} label="Copy A/B Test" copiedLabel="A/B Test Copied!" />
      </header>

      <div className="ab-test-body">
        <div className="ab-test-section hypothesis-section">
          <h4 className="ab-test-section-title">
            Hypothesis
          </h4>
          <p className="ab-test-section-content">
            {typeof abTest.hypothesis === 'string' && abTest.hypothesis.trim()
              ? abTest.hypothesis.trim()
              : 'Implementing proposed changes will resolve customer friction.'}
          </p>
        </div>

        <div className="ab-test-variants-grid">
          <div className="ab-test-variant-item control-variant">
            <div className="variant-label">
              Control Variant (A):
            </div>
            <div className="variant-description">
              {typeof abTest.controlVariant === 'string' && abTest.controlVariant.trim()
                ? abTest.controlVariant.trim()
                : 'Current baseline experience'}
            </div>
          </div>

          <div className="ab-test-variant-item test-variant">
            <div className="variant-label">
              Test Variant (B):
            </div>
            <div className="variant-description">
              {typeof abTest.testVariant === 'string' && abTest.testVariant.trim()
                ? abTest.testVariant.trim()
                : 'Proposed solution experience'}
            </div>
          </div>
        </div>

        <div className="ab-test-section metric-section">
          <span className="metric-label">
            Primary Success Metric:
          </span>
          <span className="metric-value">
            {formattedMetric}
          </span>
        </div>
      </div>
    </section>
  );
}
