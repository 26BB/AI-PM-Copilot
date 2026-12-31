import React from 'react';

/** Supported customer feedback source channel tags */
export type SourceTag =
  | 'App Store'
  | 'Google Play'
  | 'G2 / Capterra'
  | 'Twitter / X'
  | 'Customer Support'
  | 'User Interview'
  | 'Other';

export interface SourceTagSelectorProps {
  /** Currently selected feedback source tag */
  selectedTag: SourceTag;
  /** Callback fired when a source tag option is selected */
  onSelectTag: (tag: SourceTag) => void;
  /** Optional custom list of available tags */
  availableTags?: SourceTag[];
  /** Disables tag selection interaction when true */
  disabled?: boolean;
  /** Optional custom CSS class name for container styling */
  className?: string;
}

/**
 * Returns the default list of predefined customer feedback source tags.
 *
 * @returns Array of default SourceTag options
 */
export function getDefaultSourceTags(): SourceTag[] {
  return [
    'App Store',
    'Google Play',
    'G2 / Capterra',
    'Twitter / X',
    'Customer Support',
    'User Interview',
    'Other',
  ];
}

/**
 * Formats a SourceTag into a displayable badge label with an associated icon emoji.
 *
 * @param tag - Selected SourceTag
 * @returns Formatted string containing emoji icon and tag name
 */
export function formatSourceTagLabel(tag: SourceTag): string {
  switch (tag) {
    case 'App Store':
      return '🍏 App Store';
    case 'Google Play':
      return '🤖 Google Play';
    case 'G2 / Capterra':
      return '⭐ G2 / Capterra';
    case 'Twitter / X':
      return '🐦 Twitter / X';
    case 'Customer Support':
      return '🎧 Customer Support';
    case 'User Interview':
      return '💬 User Interview';
    case 'Other':
      return '📌 Other';
    default:
      return `📌 ${tag}`;
  }
}

/**
 * Source Tag Selector component allowing Product Managers to categorize
 * the origin channel of customer complaints and feedback.
 *
 * @param props - SourceTagSelectorProps configuring selection state and callbacks
 * @returns React JSX element rendering interactive source tag badges
 */
export function SourceTagSelector({
  selectedTag,
  onSelectTag,
  availableTags = getDefaultSourceTags(),
  disabled = false,
  className = '',
}: SourceTagSelectorProps): React.JSX.Element {
  const tags = Array.isArray(availableTags) ? availableTags : getDefaultSourceTags();

  return (
    <div
      className={`source-tag-selector ${className}`.trim()}
      aria-label="Feedback Source Channel Selector"
    >
      <span id="source-tag-label" className="source-tag-label">
        Feedback Source Context
      </span>
      <div
        id="source-tag-group"
        role="group"
        aria-labelledby="source-tag-label"
        className="source-tag-grid"
      >
        {tags.map((tag) => {
          const isSelected = selectedTag === tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => !disabled && onSelectTag(tag)}
              disabled={disabled}
              aria-pressed={isSelected}
              className={`source-tag-chip ${isSelected ? 'active' : ''}`.trim()}
            >
              {formatSourceTagLabel(tag)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
