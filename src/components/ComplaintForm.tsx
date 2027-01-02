import React, { useState, ChangeEvent, FormEvent, KeyboardEvent } from 'react';
import { SourceTagSelector, SourceTag } from './SourceTagSelector';

const SAMPLE_COMPLAINTS: Array<{ label: string; tag: SourceTag; text: string }> = [
  {
    label: 'Checkout OTP timeout',
    tag: 'App Store',
    text: 'Checkout keeps timing out during flash sales when waiting for the 6-digit SMS OTP, causing me to lose my cart twice.',
  },
  {
    label: 'Dark mode crash',
    tag: 'Google Play',
    text: 'Every time I switch to dark mode on Android 15 and open the analytics tab, the app freezes for 5 seconds and crashes.',
  },
  {
    label: 'Onboarding drop-off',
    tag: 'Customer Support',
    text: 'New team members get stuck on the workspace invite step because there is no option to skip SSO setup during trial onboarding.',
  },
];

export interface ComplaintValidationResult {
  isValid: boolean;
  error?: string;
}

export interface ComplaintFormProps {
  /** Callback fired when a valid raw complaint is submitted */
  onSubmit: (complaint: string, sourceTag?: SourceTag) => void | Promise<void>;
  /** Indicates if the AI analysis or request is currently loading */
  isLoading?: boolean;
  /** Custom placeholder text for the complaint textarea */
  placeholder?: string;
  /** Initial text value for the complaint input */
  initialValue?: string;
  /** Initial selected feedback source channel tag */
  initialSourceTag?: SourceTag;
  /** Disables the input form when true */
  disabled?: boolean;
}

/**
 * Validates raw complaint input string for minimum length and quality requirements.
 *
 * @param complaint - Raw user feedback or complaint input
 * @returns ComplaintValidationResult indicating if input is valid and any validation error message
 */
export function validateComplaint(complaint: string): ComplaintValidationResult {
  // WHY: Validating input is string protects against unhandled TypeErrors (e.g. complaint.trim is not a function)
  // if null, undefined, or malformed payloads from external integrations or untyped form state are passed.
  if (typeof complaint !== 'string') {
    return {
      isValid: false,
      error: 'Complaint text must be a valid string.',
    };
  }

  const trimmed = complaint.trim();
  if (!trimmed) {
    return {
      isValid: false,
      error: 'Complaint text cannot be empty.',
    };
  }

  if (trimmed.length < 10) {
    return {
      isValid: false,
      error: 'Complaint text must be at least 10 characters long to generate a meaningful PRD.',
    };
  }

  return { isValid: true };
}

/**
 * React component for capturing raw user complaints with live character count,
 * validation feedback, and submit actions.
 *
 * @param props - ComplaintFormProps configuring submission handler and initial states
 */
export function ComplaintForm({
  onSubmit,
  isLoading = false,
  placeholder = 'Paste user complaint, feedback, or app review here (e.g. "Checkout verification failed during flash sale")...',
  initialValue = '',
  initialSourceTag = 'App Store',
  disabled = false,
}: ComplaintFormProps): React.JSX.Element {
  const [complaintText, setComplaintText] = useState<string>(initialValue);
  const [selectedTag, setSelectedTag] = useState<SourceTag>(initialSourceTag);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleInputChange = (e: ChangeEvent<HTMLTextAreaElement>): void => {
    setComplaintText(e.target.value);
    if (validationError) {
      setValidationError(null);
    }
  };

  const submitComplaint = (): void => {
    // WHY: Prevent re-submitting when form is disabled or an AI generation request is in progress
    if (disabled || isLoading) {
      return;
    }

    const validation = validateComplaint(complaintText);
    if (!validation.isValid) {
      setValidationError(validation.error || 'Invalid complaint input.');
      return;
    }

    setValidationError(null);
    void onSubmit(complaintText.trim(), selectedTag);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    submitComplaint();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>): void => {
    if (e.nativeEvent?.isComposing || (e as unknown as { isComposing?: boolean }).isComposing) {
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      submitComplaint();
    }
  };

  const handleApplyPreset = (preset: { tag: SourceTag; text: string }): void => {
    if (disabled || isLoading) return;
    setSelectedTag(preset.tag);
    setComplaintText(preset.text);
    if (validationError) {
      setValidationError(null);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="complaint-form" aria-label="Complaint Input Form">
      <SourceTagSelector
        selectedTag={selectedTag}
        onSelectTag={setSelectedTag}
        disabled={disabled || isLoading}
      />
      <div className="form-group">
        <div className="form-label-row">
          <label htmlFor="complaint-input" className="form-label">
            Raw User Complaint or Feedback
          </label>
          <span className="form-shortcut-hint" aria-hidden="true">
            Ctrl + Enter to run
          </span>
        </div>
        <textarea
          id="complaint-input"
          value={complaintText}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled || isLoading}
          rows={5}
          className="form-textarea"
          aria-invalid={Boolean(validationError)}
          aria-describedby={validationError ? 'complaint-error' : undefined}
        />
        <div className="form-footer">
          <span className="character-count" aria-live="polite">
            {complaintText.length} characters
          </span>
          {validationError && (
            <span id="complaint-error" className="error-message" role="alert">
              {validationError}
            </span>
          )}
        </div>
      </div>

      <div className="sample-presets-row" aria-label="Sample complaints">
        <span className="sample-presets-label">Try sample:</span>
        {SAMPLE_COMPLAINTS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className="sample-preset-chip"
            onClick={() => handleApplyPreset(preset)}
            disabled={disabled || isLoading}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <button
        type="submit"
        disabled={disabled || isLoading || !complaintText.trim()}
        className="submit-button"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z" />
        </svg>
        {isLoading ? 'Generating PRD...' : 'Generate PRD & RICE Score'}
      </button>
    </form>
  );
}
