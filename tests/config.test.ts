import { describe, it, expect } from 'vitest';
import { configSchema, validateConfig } from '../src/core/config.js';

describe('configSchema', () => {
  it('accepts a valid full config', () => {
    const config = {
      base_branch: 'develop',
      max_diff_size: 100000,
      context_files: ['docs/product.md'],
      risk_keywords: ['auth', 'payment'],
      report_output: '.qa-captain/reports',
    };
    const result = configSchema.parse(config);
    expect(result.base_branch).toBe('develop');
    expect(result.max_diff_size).toBe(100000);
  });

  it('applies defaults for missing fields', () => {
    const result = configSchema.parse({});
    expect(result.base_branch).toBe('main');
    expect(result.max_diff_size).toBe(200000);
    expect(result.context_files).toHaveLength(3);
    expect(result.risk_keywords.length).toBeGreaterThan(0);
  });

  it('rejects invalid max_diff_size', () => {
    expect(() => configSchema.parse({ max_diff_size: -1 })).toThrow();
    expect(() => configSchema.parse({ max_diff_size: 0 })).toThrow();
    expect(() => configSchema.parse({ max_diff_size: 1.5 })).toThrow();
  });

  it('rejects non-string base_branch', () => {
    expect(() => configSchema.parse({ base_branch: 123 })).toThrow();
  });

  it('validateConfig works like parse', () => {
    const result = validateConfig({ base_branch: 'staging' });
    expect(result.base_branch).toBe('staging');
  });
});
