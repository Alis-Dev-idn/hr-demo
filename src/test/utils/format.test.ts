import { describe, expect, it } from 'vitest';
import {
  formatDuration,
  formatEpochDate,
  formatRp,
  formatTime,
  toTimeInputValue,
} from '../../main/utils/format';

describe('utils/format', () => {
  it('formats rupiah values', () => {
    expect(formatRp(1500000)).toBe('Rp 1.500.000');
    expect(formatRp(1234.6)).toBe('Rp 1.235');
    expect(formatRp(0)).toBe('Rp 0');
  });

  it('formats durations with optional empty placeholder', () => {
    expect(formatDuration(0)).toBe('—');
    expect(formatDuration(-10)).toBe('—');
    expect(formatDuration(0, '0m')).toBe('0m');
    expect(formatDuration(45)).toBe('45m');
    expect(formatDuration(125)).toBe('2j 5m');
  });

  it('formats time and time input value', () => {
    expect(formatTime(null)).toBe('—');
    expect(formatTime(undefined)).toBe('—');
    expect(toTimeInputValue(null)).toBe('');

    const d = new Date(2026, 0, 15, 8, 5, 0).getTime();
    expect(formatTime(d)).not.toBe('—');
    expect(toTimeInputValue(d)).toBe('08:05');
  });

  it('formats epoch dates with and without time', () => {
    expect(formatEpochDate(null)).toBe('—');
    const epoch = new Date(2026, 5, 10, 14, 30).getTime();
    expect(formatEpochDate(epoch, 'id', false)).toContain('2026');
    expect(formatEpochDate(epoch, 'en', true)).toContain('2026');
  });
});
