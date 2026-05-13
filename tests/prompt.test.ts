import { describe, it, expect } from 'vitest';
import { generatePrompt } from '../src/core/prompt.js';
import type { Metadata, QaCaptainConfig } from '../src/types/index.js';

describe('generatePrompt', () => {
  const metadata: Metadata = {
    repo: 'my-app',
    branch: 'feature/login',
    base: 'main',
    merge_base: 'abc123def456',
    timestamp: '2025-01-01T00:00:00.000Z',
    file_count: 5,
    commit_count: 3,
    diff_size: 12000,
    truncated: false,
    truncated_files: [],
    risk_signals: ['auth', 'token'],
    intent: null,
  };

  const config: QaCaptainConfig = {
    base_branch: 'main',
    max_diff_size: 200000,
    context_files: ['.qa-captain/project-context/product.md'],
    risk_keywords: ['auth', 'payment', 'token'],
    report_output: '.qa-captain/reports',
  };

  it('includes branch and base in the prompt', () => {
    const prompt = generatePrompt(metadata, config);
    expect(prompt).toContain('feature/login');
    expect(prompt).toContain('`main`');
  });

  it('includes risk signals', () => {
    const prompt = generatePrompt(metadata, config);
    expect(prompt).toContain('auth');
    expect(prompt).toContain('token');
  });

  it('includes context file references', () => {
    const prompt = generatePrompt(metadata, config);
    expect(prompt).toContain('product.md');
  });

  it('includes JSON schema section', () => {
    const prompt = generatePrompt(metadata, config);
    expect(prompt).toContain('"test_cases"');
    expect(prompt).toContain('observation_or_inference');
  });

  it('includes anti-hallucination rules', () => {
    const prompt = generatePrompt(metadata, config);
    expect(prompt).toContain('No hallucination');
    expect(prompt).toContain('OBSERVATION');
    expect(prompt).toContain('INFERENCE');
  });

  it('includes metadata values', () => {
    const prompt = generatePrompt(metadata, config);
    expect(prompt).toContain('my-app');
    expect(prompt).toContain('5');
    expect(prompt).toContain('3');
  });

  it('includes intent when provided', () => {
    const withIntent = { ...metadata, intent: 'Add OAuth2 login flow' };
    const prompt = generatePrompt(withIntent, config);
    expect(prompt).toContain('Add OAuth2 login flow');
    expect(prompt).toContain('Developer Intent');
  });

  it('omits intent section when null', () => {
    const prompt = generatePrompt(metadata, config);
    expect(prompt).not.toContain('Developer Intent');
  });

  it('shows truncation note when truncated', () => {
    const truncated = {
      ...metadata,
      truncated: true,
      truncated_files: ['large-file.ts', 'huge-bundle.js'],
    };
    const prompt = generatePrompt(truncated, config);
    expect(prompt).toContain('truncated');
    expect(prompt).toContain('large-file.ts');
    expect(prompt).toContain('huge-bundle.js');
  });
});
