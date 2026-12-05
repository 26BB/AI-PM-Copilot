import React from 'react';

export interface LoadingSpinnerProps {
  /** Optional message displayed alongside or below the spinner */
  message?: string;
  /** Optional CSS class name for styling container */
  className?: string;
  /** Size of the spinner ring in pixels (defaults to 32) */
  size?: number;
}

/**
 * Returns a default user-friendly loading message if no custom message is provided.
 *
 * @param customMessage - Optional user-provided message string
 * @returns Non-empty loading status string
 */
export function getLoadingMessage(customMessage?: string): string {
  if (customMessage && customMessage.trim()) {
    return customMessage.trim();
  }
  return 'Analyzing user complaint with Gemini AI...';
}

/**
 * Accessible loading spinner component indicating async AI generation or network state.
 *
 * @param props - LoadingSpinnerProps configuring message, size, and container styling
 * @returns React JSX element with ARIA live region and animated visual indicator
 */
export function LoadingSpinner({
  message,
  className = '',
  size = 32,
}: LoadingSpinnerProps): React.JSX.Element {
  const displayMessage = getLoadingMessage(message);

  return (
    <div
      className={`loading-spinner-container ${className}`.trim()}
      role="status"
      aria-live="polite"
    >
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .spinner-ring {
            animation: none !important;
          }
        }
      `}</style>
      <div
        className="spinner-ring"
        aria-hidden="true"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          border: '3px solid var(--border-hairline, #E2E8F0)',
          borderTopColor: 'var(--accent-primary, #2563EB)',
          borderRadius: '50%',
        }}
      />
      <span className="loading-text">{displayMessage}</span>
      <div className="loading-steps-strip" aria-hidden="true">
        <span className="loading-step-pill">1. PRD Skeleton</span>
        <span className="loading-step-pill">2. RICE Priority</span>
        <span className="loading-step-pill">3. A/B Experiment</span>
      </div>
    </div>
  );
}
