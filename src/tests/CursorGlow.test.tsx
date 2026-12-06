/**
 * @vitest-environment happy-dom
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render } from '@testing-library/react';
import { CursorGlow } from '../components/CursorGlow';

describe('CursorGlow', () => {
  let rafCallbacks: FrameRequestCallback[] = [];

  beforeEach(() => {
    rafCallbacks = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('updates cursor coordinates and active state on mouse pointermove and clears on mouseleave', () => {
    const { container } = render(<CursorGlow />);
    const layer = container.querySelector('.cursor-glow-layer') as HTMLElement;

    expect(layer).not.toBeNull();
    expect(layer.getAttribute('aria-hidden')).toBe('true');
    expect(layer.dataset.active).toBeUndefined();

    const moveEvent = new PointerEvent('pointermove', {
      clientX: 240,
      clientY: 180,
      pointerType: 'mouse',
    });
    window.dispatchEvent(moveEvent);

    expect(rafCallbacks.length).toBe(1);
    rafCallbacks[0](0);

    expect(layer.style.getPropertyValue('--cursor-x')).toBe('240px');
    expect(layer.style.getPropertyValue('--cursor-y')).toBe('180px');
    expect(layer.dataset.active).toBe('true');

    document.documentElement.dispatchEvent(new MouseEvent('mouseleave'));
    expect(layer.dataset.active).toBeUndefined();
  });

  it('ignores touch pointermove events', () => {
    const { container } = render(<CursorGlow />);
    const layer = container.querySelector('.cursor-glow-layer') as HTMLElement;

    window.dispatchEvent(
      new PointerEvent('pointermove', {
        clientX: 100,
        clientY: 120,
        pointerType: 'touch',
      })
    );

    expect(rafCallbacks.length).toBe(0);
    expect(layer.dataset.active).toBeUndefined();
  });
});
