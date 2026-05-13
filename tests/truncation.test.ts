import { describe, it, expect } from 'vitest';
import { parseDiffByFile } from '../src/core/git.js';

function makeDiffEntry(filename: string, size: number): string {
  const content = 'x'.repeat(size);
  return `diff --git a/${filename} b/${filename}\n${content}`;
}

function truncateDiff(diff: string, maxSize: number): { result: string; truncatedFiles: string[] } {
  if (diff.length <= maxSize) {
    return { result: diff, truncatedFiles: [] };
  }

  const diffByFile = parseDiffByFile(diff);
  const sorted = [...diffByFile.entries()].sort((a, b) => b[1].length - a[1].length);

  let totalSize = diff.length;
  const filesToDrop: string[] = [];

  for (const [filePath, fileDiff] of sorted) {
    if (totalSize <= maxSize) break;
    totalSize -= fileDiff.length;
    filesToDrop.push(filePath);
  }

  const remaining = sorted
    .filter(([filePath]) => !filesToDrop.includes(filePath))
    .map(([, content]) => content);

  return {
    result: remaining.join('\n'),
    truncatedFiles: filesToDrop,
  };
}

describe('diff truncation', () => {
  it('does not truncate when under limit', () => {
    const diff = makeDiffEntry('small.ts', 100);
    const { result, truncatedFiles } = truncateDiff(diff, 10000);
    expect(truncatedFiles).toEqual([]);
    expect(result).toBe(diff);
  });

  it('drops largest files first when over limit', () => {
    const small = makeDiffEntry('small.ts', 100);
    const medium = makeDiffEntry('medium.ts', 500);
    const large = makeDiffEntry('large.ts', 2000);
    const diff = [small, medium, large].join('\n');

    const { truncatedFiles } = truncateDiff(diff, 1000);
    expect(truncatedFiles[0]).toBe('large.ts');
  });

  it('drops multiple files if needed', () => {
    const a = makeDiffEntry('a.ts', 400);
    const b = makeDiffEntry('b.ts', 400);
    const c = makeDiffEntry('c.ts', 100);
    const diff = [a, b, c].join('\n');

    const { truncatedFiles, result } = truncateDiff(diff, 200);
    expect(truncatedFiles.length).toBeGreaterThanOrEqual(2);
    expect(result.length).toBeLessThanOrEqual(200);
  });

  it('records truncated file names', () => {
    const small = makeDiffEntry('keep.ts', 50);
    const large = makeDiffEntry('drop-me.ts', 5000);
    const diff = [small, large].join('\n');

    const { truncatedFiles } = truncateDiff(diff, 200);
    expect(truncatedFiles).toContain('drop-me.ts');
    expect(truncatedFiles).not.toContain('keep.ts');
  });
});
