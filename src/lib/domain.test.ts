import { describe, expect, it } from 'vitest';
import { containsSensitiveDetails, publicMatch, validateDayTrip, type Match } from '$lib/domain';

describe('Playday Circle safety domain', () => {
  it('requires a complete daytime plan', () => {
    expect(validateDayTrip({ destination: '', approximateArea: '', date: '', timeWindow: '', ageRange: '' as never })).toHaveLength(5);
  });

  it('blocks direct contact and address details in opening messages', () => {
    expect(containsSensitiveDetails('Email me at parent@example.com')).toBe(true);
    expect(containsSensitiveDetails('We can compare the exhibits here first.')).toBe(false);
  });

  it('publishes only parent-facing approximate match data', () => {
    const match: Match = {
      id: 'm',
      parent: { firstName: 'Maya', approximateArea: 'North York' },
      childAgeRange: '6-8',
      destination: 'Riverdale Farm',
      date: '2026-08-22',
      timeWindow: 'Morning',
      note: 'A parent-facing note.'
    };
    expect(publicMatch(match).parent).toEqual({ firstName: 'Maya', approximateArea: 'North York' });
    expect(JSON.stringify(publicMatch(match))).not.toContain('address');
  });
});
