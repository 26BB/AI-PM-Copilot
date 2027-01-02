import React from 'react';
import { PrdSkeleton } from '../services/geminiService';
import { CopyButton } from './CopyButton';

export interface PrdSkeletonDisplayProps {
  /** The PRD skeleton containing problem statement, persona, user story, and acceptance criteria */
  prd: PrdSkeleton;
  /** Optional custom CSS class name for container styling */
  className?: string;
}

/**
 * Normalizes an array of acceptance criteria strings, ensuring no empty or whitespace items are returned.
 * Fallbacks to a default criterion if the list is empty.
 *
 * @param criteria - Raw list of acceptance criteria strings
 * @returns Cleaned array of non-empty acceptance criteria
 */
export function normalizeAcceptanceCriteria(criteria?: string[]): string[] {
  if (!criteria || !Array.isArray(criteria)) {
    return ['Feature functionality must be verified against expected behavior.'];
  }
  // WHY: Array elements from unvalidated AI JSON may contain non-string values (objects, numbers, null)
  const filtered = criteria
    .map((item) => {
      if (typeof item === 'string') {
        return item.trim();
      }
      if (item && typeof item === 'object') {
        const obj = item as Record<string, unknown>;
        const textVal = obj.criterion ?? obj.text ?? obj.description ?? obj.value ?? obj.title;
        if (typeof textVal === 'string') {
          return textVal.trim();
        }
      }
      if (typeof item === 'number' || typeof item === 'boolean') {
        return String(item).trim();
      }
      return '';
    })
    .filter((item) => item.length > 0);

  if (filtered.length === 0) {
    return ['Feature functionality must be verified against expected behavior.'];
  }
  return filtered;
}

/**
 * Formats a PRD Skeleton object into markdown text format suitable for copying to clipboard.
 *
 * @param prd - PrdSkeleton object
 * @param criteriaList - Optional pre-normalized acceptance criteria array
 * @returns Formatted Markdown string of PRD content
 */
export function formatPrdMarkdown(prd: PrdSkeleton, criteriaList?: string[]): string {
  // WHY: Reuse pre-normalized criteria if provided by callers (e.g., PrdSkeletonDisplay) to eliminate redundant iteration and memory allocations
  const criteria = criteriaList ?? normalizeAcceptanceCriteria(prd?.acceptanceCriteria);
  const problemStatement = typeof prd?.problemStatement === 'string' && prd.problemStatement.trim()
    ? prd.problemStatement.trim()
    : 'Problem statement not specified.';
  const userPersona = typeof prd?.userPersona === 'string' && prd.userPersona.trim()
    ? prd.userPersona.trim()
    : 'Target User';
  const userStory = typeof prd?.userStory === 'string' && prd.userStory.trim()
    ? prd.userStory.trim()
    : 'As a user, I want features to work properly so that I can accomplish my goals.';

  return `## Problem Statement
${problemStatement}

## User Persona
${userPersona}

## User Story
${userStory}

## Acceptance Criteria
${criteria.map((c) => `- ${c}`).join('\n')}`;
}

/**
 * Renders the PRD Skeleton output component displaying problem statement, target persona,
 * user story, and structured acceptance criteria list.
 *
 * @param props - PrdSkeletonDisplayProps containing the prd object and optional class name
 * @returns React JSX element displaying the formatted PRD draft skeleton
 */
export function PrdSkeletonDisplay({ prd, className = '' }: PrdSkeletonDisplayProps): React.JSX.Element {
  const criteriaList = normalizeAcceptanceCriteria(prd.acceptanceCriteria);
  const markdownCopyText = formatPrdMarkdown(prd, criteriaList);

  return (
    <section className={`prd-skeleton-card ${className}`.trim()} aria-label="PRD Skeleton Output">
      <header className="prd-skeleton-header">
        <div className="card-title-group">
          <span className="card-icon-badge" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </span>
          <h3 className="prd-skeleton-title">Draft PRD Skeleton</h3>
        </div>
        <CopyButton textToCopy={markdownCopyText} label="Copy PRD" copiedLabel="PRD Copied!" />
      </header>

      <div className="prd-skeleton-body">
        <div className="prd-section problem-statement-section">
          <h4 className="prd-section-title">Problem Statement</h4>
          <p className="prd-section-content">
            {typeof prd.problemStatement === 'string' && prd.problemStatement.trim()
              ? prd.problemStatement.trim()
              : 'Problem statement not specified.'}
          </p>
        </div>

        <div className="prd-section user-persona-section">
          <h4 className="prd-section-title">User Persona</h4>
          <p className="prd-section-content">
            {typeof prd.userPersona === 'string' && prd.userPersona.trim()
              ? prd.userPersona.trim()
              : 'Target User'}
          </p>
        </div>

        <div className="prd-section user-story-section">
          <h4 className="prd-section-title">User Story</h4>
          <blockquote className="prd-user-story-quote">
            {typeof prd.userStory === 'string' && prd.userStory.trim()
              ? prd.userStory.trim()
              : 'As a user, I want features to work properly so that I can accomplish my goals.'}
          </blockquote>
        </div>

        <div className="prd-section acceptance-criteria-section">
          <h4 className="prd-section-title">Acceptance Criteria</h4>
          <ul className="prd-criteria-list">
            {criteriaList.map((criterion, index) => (
              <li key={index} className="prd-criteria-item">
                {criterion}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
