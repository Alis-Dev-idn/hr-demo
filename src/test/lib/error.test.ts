import axios from 'axios';
import { describe, expect, it } from 'vitest';
import { extractApiErrorMessage } from '../../main/lib/error';

describe('lib/error', () => {
  it('returns network fallback for axios error without response', () => {
    const err = new axios.AxiosError('Network Error');
    expect(extractApiErrorMessage(err, 'Fallback', 'No internet')).toBe('No internet');
  });

  it('extracts nested error.message or top-level message from axios response', () => {
    const nested = new axios.AxiosError('Bad Request', '400', undefined, undefined, {
      status: 400,
      statusText: 'Bad Request',
      headers: {},
      config: {} as never,
      data: { error: { message: 'Validation failed' } },
    });
    expect(extractApiErrorMessage(nested, 'Fallback')).toBe('Validation failed');

    const topLevel = new axios.AxiosError('Bad Request', '400', undefined, undefined, {
      status: 400,
      statusText: 'Bad Request',
      headers: {},
      config: {} as never,
      data: { message: 'Top level message' },
    });
    expect(extractApiErrorMessage(topLevel, 'Fallback')).toBe('Top level message');
  });

  it('falls back to Error.message or fallback string', () => {
    expect(extractApiErrorMessage(new Error('Boom'), 'Fallback')).toBe('Boom');
    expect(extractApiErrorMessage(new Error('   '), 'Fallback')).toBe('Fallback');
    expect(extractApiErrorMessage('unknown', 'Fallback')).toBe('Fallback');
  });
});
