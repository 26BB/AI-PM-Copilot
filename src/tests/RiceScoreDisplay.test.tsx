/**
 * @vitest-environment happy-dom
 */
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RiceScoreDisplay, getPriorityTier, formatRiceMetric, formatRiceSummaryText, getMetricMeterPercent } from '../components/RiceScoreDisplay';
import { RiceScoreReasoning } from '../services/geminiService';

describe('getPriorityTier logic', () => {
  /**
   * Real-world scenario: Feature evaluation produces a high RICE score (>= 10).
   * Expectation: Helper function categorizes the score as 'High Priority'.
   */
  it('categorizes scores 10 or greater as High Priority', () => {
    expect(getPriorityTier(10)).toBe('High Priority');
    expect(getPriorityTier(80.5)).toBe('High Priority');
  });

  /**
   * Real-world scenario: Feature evaluation produces a moderate RICE score (between 3 and 10).
   * Expectation: Helper function categorizes the score as 'Medium Priority'.
   */
  it('categorizes scores between 3 and 10 as Medium Priority', () => {
    expect(getPriorityTier(3)).toBe('Medium Priority');
    expect(getPriorityTier(7.5)).toBe('Medium Priority');
  });

  /**
   * Real-world scenario: Low impact or high effort feature yields a low RICE score (< 3).
   * Expectation: Helper function categorizes the score as 'Low Priority'.
   */
  it('categorizes scores lower than 3 as Low Priority', () => {
    expect(getPriorityTier(2.9)).toBe('Low Priority');
    expect(getPriorityTier(0.5)).toBe('Low Priority');
  });

  /**
   * Real-world scenario: Non-finite or NaN number is passed as a RICE score.
   * Expectation: getPriorityTier safely categorizes non-finite score as Low Priority.
   */
  it('categorizes non-finite or NaN score as Low Priority', () => {
    expect(getPriorityTier(NaN)).toBe('Low Priority');
    expect(getPriorityTier(Infinity)).toBe('Low Priority');
  });
});

describe('formatRiceMetric helper logic', () => {
  /**
   * Real-world scenario: Displaying user reach metrics with thousands formatting and units.
   * Expectation: Reach metric is formatted with comma separators and 'users/mo' unit.
   */
  it('formats reach metric with commas and unit label', () => {
    const formatted = formatRiceMetric(12500, 'reach');
    expect(formatted).toBe('12,500 users/mo');
  });

  /**
   * Real-world scenario: Displaying impact score, confidence percentage, effort in person-weeks, and RICE score.
   * Expectation: Metrics are formatted with appropriate decimal precision and unit strings.
   */
  it('formats impact, confidence, effort, and score metrics correctly', () => {
    expect(formatRiceMetric(2, 'impact')).toBe('2.0 (scale 0.5–3.0)');
    expect(formatRiceMetric(85, 'confidence')).toBe('85%');
    expect(formatRiceMetric(1, 'effort')).toBe('1 person-week');
    expect(formatRiceMetric(2.5, 'effort')).toBe('2.5 person-weeks');
    expect(formatRiceMetric(14.28, 'score')).toBe('14.3');
  });

  /**
   * Real-world scenario: Non-finite or NaN numbers are passed to formatRiceMetric.
   * Expectation: Helper function handles NaN/non-finite numbers safely returning fallback formatted strings.
   */
  it('formats NaN and non-finite numbers safely with defaults', () => {
    expect(formatRiceMetric(NaN, 'reach')).toBe('0 users/mo');
    expect(formatRiceMetric(NaN, 'impact')).toBe('0.0 (scale 0.5–3.0)');
    expect(formatRiceMetric(NaN, 'confidence')).toBe('0%');
    expect(formatRiceMetric(NaN, 'effort')).toBe('0 person-weeks');
    expect(formatRiceMetric(NaN, 'score')).toBe('0.0');
  });
});

describe('formatRiceSummaryText helper logic', () => {
  const sampleRice: RiceScoreReasoning = {
    reach: 5000,
    impact: 2.0,
    confidence: 80,
    effort: 1.0,
    score: 8.0,
    reasoning: 'Sample reasoning',
  };

  /**
   * Real-world scenario: Generating clipboard summary text without explicitly passing a priority tier.
   * Expectation: Helper function defaults to computing the tier internally and outputs expected formatted summary.
   */
  it('formats summary text correctly when tier is omitted (defaults to computed tier)', () => {
    const summary = formatRiceSummaryText(sampleRice);
    expect(summary).toContain('RICE Score: 8.0 (Medium Priority)');
    expect(summary).toContain('- Reach: 5,000 users/mo');
    expect(summary).toContain('- Impact: 2.0 (scale 0.5–3.0)');
    expect(summary).toContain('- Confidence: 80%');
    expect(summary).toContain('- Effort: 1 person-week');
    expect(summary).toContain('Reasoning:\nSample reasoning');
  });

  /**
   * Real-world scenario: Component passes a pre-computed priority tier to optimize rendering performance.
   * Expectation: Helper function directly formats the summary using the supplied tier argument without recomputation.
   */
  it('formats summary text using supplied pre-calculated priority tier', () => {
    const summary = formatRiceSummaryText(sampleRice, 'High Priority');
    expect(summary).toContain('RICE Score: 8.0 (High Priority)');
  });
});

describe('RiceScoreDisplay Component', () => {
  const sampleRice: RiceScoreReasoning = {
    reach: 10000,
    impact: 3.0,
    confidence: 90,
    effort: 2.0,
    score: 13.5,
    reasoning:
      'Reach: 10,000 users/mo affected by payment gateway errors. Impact: 3.0 (Massive conversion loss). Confidence: 90% via checkout drop-off logs. Effort: 2 person-weeks to resolve API retries.',
  };

  /**
   * Real-world scenario: PM renders the RICE priority score breakdown after AI synthesis.
   * Expectation: Calculated score, High Priority badge, metrics grid, and reasoning text render accurately.
   */
  it('renders score badge, priority tier badge, metrics grid, and reasoning content', () => {
    render(<RiceScoreDisplay riceScore={sampleRice} />);

    expect(screen.getByRole('heading', { name: /rice priority score & reasoning/i })).toBeDefined();
    expect(screen.getByText('RICE Score: 13.5')).toBeDefined();
    expect(screen.getByText('High Priority')).toBeDefined();
    expect(screen.getByText('10,000 users/mo')).toBeDefined();
    expect(screen.getByText('3.0 (scale 0.5–3.0)')).toBeDefined();
    expect(screen.getByText('90%')).toBeDefined();
    expect(screen.getByText('2 person-weeks')).toBeDefined();
    expect(
      screen.getByText(
        'Reach: 10,000 users/mo affected by payment gateway errors. Impact: 3.0 (Massive conversion loss). Confidence: 90% via checkout drop-off logs. Effort: 2 person-weeks to resolve API retries.'
      )
    ).toBeDefined();
  });

  /**
   * Real-world scenario: RICE score response arrives with empty reasoning string.
   * Expectation: Component displays a fallback message for step-by-step reasoning.
   */
  it('displays fallback message when reasoning string is empty or whitespace only', () => {
    const emptyReasoningRice: RiceScoreReasoning = {
      ...sampleRice,
      reasoning: '',
    };

    const { rerender } = render(<RiceScoreDisplay riceScore={emptyReasoningRice} />);

    expect(
      screen.getByText('No specific reasoning provided for this RICE score calculation.')
    ).toBeDefined();

    const whitespaceReasoningRice: RiceScoreReasoning = {
      ...sampleRice,
      reasoning: '   \n\t  ',
    };

    rerender(<RiceScoreDisplay riceScore={whitespaceReasoningRice} />);

    expect(
      screen.getByText('No specific reasoning provided for this RICE score calculation.')
    ).toBeDefined();
  });
});

describe('getMetricMeterPercent logic', () => {
  /**
   * Real-world scenario: Reach metric is a raw user count (users/mo) scaled against a 10,000 users/mo benchmark.
   * Expectation: Metric meter percent scales monotonically without reversing between 10 and 11 users.
   */
  it('calculates reach percentage consistently for raw user counts', () => {
    expect(getMetricMeterPercent('reach', 0)).toBe(0);
    expect(getMetricMeterPercent('reach', 10)).toBe(0);
    expect(getMetricMeterPercent('reach', 11)).toBe(0);
    expect(getMetricMeterPercent('reach', 500)).toBe(5);
    expect(getMetricMeterPercent('reach', 2000)).toBe(20);
    expect(getMetricMeterPercent('reach', 5000)).toBe(50);
    expect(getMetricMeterPercent('reach', 10000)).toBe(100);
    expect(getMetricMeterPercent('reach', 15000)).toBe(100);
    expect(getMetricMeterPercent('reach', NaN)).toBe(0);
  });

  /**
   * Real-world scenario: Impact, confidence, and effort meter bars.
   * Expectation: Values are correctly normalized against their respective scales.
   */
  it('calculates impact, confidence, and effort percentages correctly', () => {
    expect(getMetricMeterPercent('impact', 1.5)).toBe(50);
    expect(getMetricMeterPercent('impact', 3.0)).toBe(100);
    expect(getMetricMeterPercent('confidence', 85)).toBe(85);
    expect(getMetricMeterPercent('effort', 4)).toBe(50);
    expect(getMetricMeterPercent('effort', 8)).toBe(100);
  });
});
