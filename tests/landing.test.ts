import { describe, expect, it } from 'vitest';
import { starLabel } from '../src/scripts/landing';

describe('starLabel', () => {
  it('formats a public repository count', () => {
    expect(starLabel({ private: false, stargazers_count: 1 })).toBe('1 star');
    expect(starLabel({ private: false, stargazers_count: 1234 })).toBe('1,234 stars');
  });

  it('hides the badge for private repos and bad answers', () => {
    expect(starLabel({ private: true, stargazers_count: 5 })).toBeNull();
    expect(starLabel({ stargazers_count: 5 })).toBeNull();
    expect(starLabel({ private: false, stargazers_count: -1 })).toBeNull();
    expect(starLabel({ private: false, stargazers_count: 1.5 })).toBeNull();
    expect(starLabel(null)).toBeNull();
    expect(starLabel('5')).toBeNull();
  });
});
