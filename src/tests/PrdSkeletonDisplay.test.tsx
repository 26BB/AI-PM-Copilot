/**
 * @vitest-environment happy-dom
 */
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PrdSkeletonDisplay, normalizeAcceptanceCriteria, formatPrdMarkdown } from '../components/PrdSkeletonDisplay';
import { PrdSkeleton } from '../services/geminiService';

describe('normalizeAcceptanceCriteria helper logic', () => {
  /**
   * Real-world scenario: Gemini API returns undefined or empty list for acceptance criteria.
   * Expectation: The helper function returns a default fallback criterion string array.
   */
  it('returns default fallback criterion when criteria array is undefined or empty', () => {
    const defaultFromUndefined = normalizeAcceptanceCriteria(undefined);
    expect(defaultFromUndefined).toEqual(['Feature functionality must be verified against expected behavior.']);

    const defaultFromEmpty = normalizeAcceptanceCriteria([]);
    expect(defaultFromEmpty).toEqual(['Feature functionality must be verified against expected behavior.']);
  });

  /**
   * Real-world scenario: Gemini API returns criteria with leading/trailing whitespace or empty strings.
   * Expectation: The helper trims strings and strips out purely whitespace entries.
   */
  it('trims whitespace and filters out empty strings from acceptance criteria', () => {
    const result = normalizeAcceptanceCriteria(['  First criterion  ', '   ', 'Second criterion']);
    expect(result).toEqual(['First criterion', 'Second criterion']);
  });

  /**
   * Real-world scenario: Unvalidated AI JSON response contains non-string elements (numbers, nulls, objects) in acceptance criteria list.
   * Expectation: normalizeAcceptanceCriteria safely converts non-string elements or extracts object properties before trimming.
   */
  it('safely handles non-string elements and objects in criteria array', () => {
    const result = normalizeAcceptanceCriteria([
      123,
      null,
      { criterion: 'Extracted object criterion' },
      ' Valid criterion ',
    ] as unknown as string[]);
    expect(result).toEqual(['123', 'Extracted object criterion', 'Valid criterion']);
  });
});

describe('PrdSkeletonDisplay Component', () => {
  const samplePrd: PrdSkeleton = {
    problemStatement: 'Checkout verification failed during flash sale due to OTP timeout.',
    userPersona: 'E-commerce Shopper',
    userStory: 'As a shopper, I want fast OTP delivery so that I can finish purchase.',
    acceptanceCriteria: [
      'OTP SMS delivered within 5 seconds',
      'Resend button enabled after 30 seconds',
    ],
  };

  /**
   * Real-world scenario: PM receives a generated PRD skeleton from Gemini API synthesis.
   * Expectation: The component displays problem statement, target user persona, user story, and acceptance criteria list clearly.
   */
  it('renders all PRD skeleton fields including problem statement, persona, user story, and acceptance criteria', () => {
    render(<PrdSkeletonDisplay prd={samplePrd} />);

    expect(screen.getByRole('heading', { name: /draft prd skeleton/i })).toBeDefined();
    expect(screen.getByText('Checkout verification failed during flash sale due to OTP timeout.')).toBeDefined();
    expect(screen.getByText('E-commerce Shopper')).toBeDefined();
    expect(screen.getByText('As a shopper, I want fast OTP delivery so that I can finish purchase.')).toBeDefined();
    expect(screen.getByText('OTP SMS delivered within 5 seconds')).toBeDefined();
    expect(screen.getByText('Resend button enabled after 30 seconds')).toBeDefined();
  });

  /**
   * Real-world scenario: Gemini API returns empty or fallback values for PRD fields.
   * Expectation: Component gracefully renders default fallback texts without throwing errors.
   */
  it('handles empty or missing PRD fields with fallback messages', () => {
    const emptyPrd: PrdSkeleton = {
      problemStatement: '',
      userPersona: '',
      userStory: '',
      acceptanceCriteria: [],
    };

    render(<PrdSkeletonDisplay prd={emptyPrd} />);

    expect(screen.getByText('Problem statement not specified.')).toBeDefined();
    expect(screen.getByText('Target User')).toBeDefined();
    expect(screen.getByText('As a user, I want features to work properly so that I can accomplish my goals.')).toBeDefined();
    expect(screen.getByText('Feature functionality must be verified against expected behavior.')).toBeDefined();
  });
});

describe('formatPrdMarkdown helper logic', () => {
  const samplePrd: PrdSkeleton = {
    problemStatement: 'Problem statement text.',
    userPersona: 'Product Manager',
    userStory: 'As a PM, I want formatPrdMarkdown to work efficiently.',
    acceptanceCriteria: ['  Item 1  ', 'Item 2'],
  };

  /**
   * Real-world scenario: Caller invokes formatPrdMarkdown without providing pre-normalized criteria.
   * Expectation: formatPrdMarkdown falls back to normalizing criteria automatically.
   */
  it('formats PRD markdown using internal normalization when criteriaList is omitted', () => {
    const markdown = formatPrdMarkdown(samplePrd);
    expect(markdown).toContain('## Problem Statement\nProblem statement text.');
    expect(markdown).toContain('## User Persona\nProduct Manager');
    expect(markdown).toContain('## User Story\nAs a PM, I want formatPrdMarkdown to work efficiently.');
    expect(markdown).toContain('## Acceptance Criteria\n- Item 1\n- Item 2');
  });

  /**
   * Real-world scenario: PrdSkeletonDisplay provides pre-normalized criteria to avoid redundant execution.
   * Expectation: formatPrdMarkdown uses the supplied pre-normalized criteria without re-normalizing.
   */
  it('formats PRD markdown reusing the provided pre-normalized criteriaList', () => {
    const preNormalized = ['Pre-normalized Criterion A', 'Pre-normalized Criterion B'];
    const markdown = formatPrdMarkdown(samplePrd, preNormalized);
    expect(markdown).toContain('## Acceptance Criteria\n- Pre-normalized Criterion A\n- Pre-normalized Criterion B');
  });

  /**
   * Real-world scenario: PRD contains whitespace-only fields.
   * Expectation: formatPrdMarkdown falls back to default values rather than rendering blank sections.
   */
  it('falls back to default values in formatPrdMarkdown when fields are whitespace-only', () => {
    const whitespacePrd: PrdSkeleton = {
      problemStatement: '   ',
      userPersona: '   ',
      userStory: '   ',
      acceptanceCriteria: [],
    };
    const markdown = formatPrdMarkdown(whitespacePrd);
    expect(markdown).toContain('## Problem Statement\nProblem statement not specified.');
    expect(markdown).toContain('## User Persona\nTarget User');
    expect(markdown).toContain('## User Story\nAs a user, I want features to work properly so that I can accomplish my goals.');
  });
});
