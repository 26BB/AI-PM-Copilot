import React from 'react';
import { RiceScoreReasoning } from '../services/geminiService';
import { CopyButton } from './CopyButton';

export interface RiceScoreDisplayProps {
  /** RICE score breakdown and step-by-step reasoning details */
  riceScore: RiceScoreReasoning;
  /** Optional custom CSS class name for container styling */
  className?: string;
}

/**
 * Computes a normalized percentage (0-100) for visual metric meter bars.
 */
export function getMetricMeterPercent(type: 'reach' | 'impact' | 'confidence' | 'effort', value: number): number {
  const safe = typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;
  switch (type) {
    case 'reach': {
      // Normalize raw user count (e.g. 5,000 users/mo) or thousands scale (e.g. 5k) against standard 10k users/mo benchmark
      const normalizedReach = safe > 10 ? safe / 1000 : safe;
      return Math.min(100, Math.round((normalizedReach / 10) * 100));
    }
    case 'impact':
      return Math.min(100, Math.round((safe / 3) * 100));
    case 'confidence':
      return Math.min(100, Math.round(safe));
    case 'effort':
      return Math.min(100, Math.round((safe / 8) * 100));
    default:
      return 0;
  }
}

/**
 * Categorizes a numeric RICE score into a human-readable priority tier.
 *
 * @param score - Calculated RICE score
 * @returns Priority tier label ('High Priority', 'Medium Priority', or 'Low Priority')
 */
export function getPriorityTier(score: number): 'High Priority' | 'Medium Priority' | 'Low Priority' {
  // WHY: Non-finite inputs (e.g. NaN, null, undefined) must default safely to 'Low Priority'
  const numericScore = typeof score === 'number' && Number.isFinite(score) ? score : 0;
  if (numericScore >= 10) {
    return 'High Priority';
  }
  if (numericScore >= 3) {
    return 'Medium Priority';
  }
  return 'Low Priority';
}

/**
 * Formats individual RICE metrics into human-readable strings with appropriate units.
 *
 * @param value - Numeric metric value
 * @param type - Metric dimension key ('reach', 'impact', 'confidence', 'effort', 'score')
 * @returns Formatted metric string with units
 */
export function formatRiceMetric(
  value: number,
  type: 'reach' | 'impact' | 'confidence' | 'effort' | 'score'
): string {
  // WHY: Non-finite numbers (NaN, Infinity, undefined) cause formatting crashes or display "NaN"
  const safeValue = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  switch (type) {
    case 'reach':
      return `${safeValue.toLocaleString()} users/mo`;
    case 'impact':
      return `${safeValue.toFixed(1)} (scale 0.5–3.0)`;
    case 'confidence':
      return `${safeValue}%`;
    case 'effort':
      return `${safeValue} person-week${safeValue === 1 ? '' : 's'}`;
    case 'score':
      return `${safeValue.toFixed(1)}`;
    default:
      return `${safeValue}`;
  }
}

/**
 * Formats a RICE score breakdown into plain text suitable for copying to clipboard.
 *
 * @param riceScore - RiceScoreReasoning object
 * @returns Formatted plain text string of RICE prioritization summary
 */
export function formatRiceSummaryText(
  riceScore: RiceScoreReasoning,
  priorityTier?: 'High Priority' | 'Medium Priority' | 'Low Priority'
): string {
  const score = riceScore && typeof riceScore.score === 'number' && Number.isFinite(riceScore.score)
    ? riceScore.score
    : 0;
  const tier = priorityTier ?? getPriorityTier(score);
  const reasoning = typeof riceScore?.reasoning === 'string' && riceScore.reasoning.trim()
    ? riceScore.reasoning.trim()
    : 'No specific reasoning provided.';

  return `RICE Score: ${formatRiceMetric(score, 'score')} (${tier})
- Reach: ${formatRiceMetric(riceScore?.reach ?? 0, 'reach')}
- Impact: ${formatRiceMetric(riceScore?.impact ?? 0, 'impact')}
- Confidence: ${formatRiceMetric(riceScore?.confidence ?? 0, 'confidence')}
- Effort: ${formatRiceMetric(riceScore?.effort ?? 0, 'effort')}

Reasoning:
${reasoning}`;
}

/**
 * Renders the RICE Priority Score output component displaying calculated score,
 * priority tier badge, Reach/Impact/Confidence/Effort metrics grid, and step-by-step reasoning.
 *
 * @param props - RiceScoreDisplayProps containing the riceScore object and optional class name
 * @returns React JSX element displaying formatted RICE prioritization details
 */
export function RiceScoreDisplay({ riceScore, className = '' }: RiceScoreDisplayProps): React.JSX.Element {
  const priorityTier = getPriorityTier(riceScore.score);
  const tierClass = priorityTier.toLowerCase().replace(' ', '-');
  // WHY: Pass already computed priorityTier directly to avoid redundant getPriorityTier calculation
  const copySummaryText = formatRiceSummaryText(riceScore, priorityTier);

  const metricsConfig: Array<{
    label: string;
    type: 'reach' | 'impact' | 'confidence' | 'effort';
    value: number;
  }> = [
    { label: 'Reach:', type: 'reach', value: riceScore.reach },
    { label: 'Impact:', type: 'impact', value: riceScore.impact },
    { label: 'Confidence:', type: 'confidence', value: riceScore.confidence },
    { label: 'Effort:', type: 'effort', value: riceScore.effort },
  ];

  return (
    <section className={`rice-score-card ${className}`.trim()} aria-label="RICE Priority Score Output">
      <header className="rice-score-header">
        <div>
          <div className="card-title-group">
            <span className="card-icon-badge amber" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="20" x2="18" y2="10" />
                <line x1="12" y1="20" x2="12" y2="4" />
                <line x1="6" y1="20" x2="6" y2="14" />
              </svg>
            </span>
            <h3 className="rice-score-title">RICE Priority Score & Reasoning</h3>
          </div>
          <div className="rice-badge-container">
            <span className="rice-score-badge" aria-label={`RICE Score: ${riceScore.score}`}>
              RICE Score: {formatRiceMetric(riceScore.score, 'score')}
            </span>
            <span className="rice-badge-divider" aria-hidden="true">•</span>
            <span className={`priority-tier-badge priority-${tierClass}`} aria-label={`Priority Tier: ${priorityTier}`}>
              {priorityTier}
            </span>
          </div>
        </div>
        <CopyButton textToCopy={copySummaryText} label="Copy RICE Score" copiedLabel="RICE Score Copied!" />
      </header>

      <div className="rice-score-body">
        <div className="rice-metrics-grid">
          {metricsConfig.map((metric) => {
            const pct = getMetricMeterPercent(metric.type, metric.value);
            return (
              <div key={metric.type} className="rice-metric-item">
                <div className="metric-label">{metric.label}</div>
                <div className="metric-value">{formatRiceMetric(metric.value, metric.type)}</div>
                <div className="rice-meter-track" aria-hidden="true">
                  <div
                    className={`rice-meter-fill ${metric.type === 'effort' ? 'effort' : ''}`.trim()}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="rice-reasoning-section">
          <h4 className="rice-reasoning-title">Step-by-Step Priority Reasoning</h4>
          <p className="rice-reasoning-content">
            {typeof riceScore.reasoning === 'string' && riceScore.reasoning.trim()
              ? riceScore.reasoning.trim()
              : 'No specific reasoning provided for this RICE score calculation.'}
          </p>
        </div>
      </div>
    </section>
  );
}
