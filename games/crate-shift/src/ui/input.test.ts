import { describe, expect, it } from 'vitest';
import { swipeDirection } from './input.ts';

describe('swipeDirection', () => {
  it('ignores short movements', () => {
    expect(swipeDirection(10, 5, 24)).toBeNull();
  });

  it('picks the main axis', () => {
    expect(swipeDirection(30, 10, 24)).toBe('right');
    expect(swipeDirection(-30, 10, 24)).toBe('left');
    expect(swipeDirection(5, 40, 24)).toBe('down');
    expect(swipeDirection(5, -40, 24)).toBe('up');
  });
});
