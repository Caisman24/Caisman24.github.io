// @vitest-environment happy-dom
import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import RomaniaTime, { formatRomaniaTime } from './RomaniaTime';

describe('RomaniaTime', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('formats Europe/Bucharest time in 24-hour HH:MM format', () => {
    // Winter time (EET, UTC+2): 22:00 UTC -> 00:00 next day in Bucharest
    expect(formatRomaniaTime(new Date('2026-01-15T22:00:00Z'))).toBe('00:00');
    // Summer time (EEST, UTC+3): 11:05 UTC -> 14:05 in Bucharest
    expect(formatRomaniaTime(new Date('2026-07-15T11:05:00Z'))).toBe('14:05');
  });

  it('renders Romania label and updates live over time', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-15T12:30:00Z')); // 14:30 in Bucharest

    render(<RomaniaTime />);

    expect(screen.getByText('Romania')).toBeInTheDocument();
    expect(screen.getByText('14:30')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(screen.getByText('14:31')).toBeInTheDocument();
  });
});
