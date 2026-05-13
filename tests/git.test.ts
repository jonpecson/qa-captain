import { describe, it, expect } from 'vitest';
import { parseNumstat, parseDiffByFile } from '../src/core/git.js';

describe('parseNumstat', () => {
  it('parses standard numstat output', () => {
    const input = '10\t5\tsrc/app.ts\n3\t1\tsrc/utils.ts';
    const result = parseNumstat(input);
    expect(result).toEqual([
      { path: 'src/app.ts', additions: 10, deletions: 5 },
      { path: 'src/utils.ts', additions: 3, deletions: 1 },
    ]);
  });

  it('handles binary files (- markers)', () => {
    const input = '-\t-\timage.png';
    const result = parseNumstat(input);
    expect(result).toEqual([{ path: 'image.png', additions: 0, deletions: 0 }]);
  });

  it('handles empty input', () => {
    expect(parseNumstat('')).toEqual([]);
  });

  it('handles paths with tabs (renames)', () => {
    const input = '5\t3\told.ts\tnew.ts';
    const result = parseNumstat(input);
    expect(result[0].path).toBe('old.ts\tnew.ts');
  });
});

describe('parseDiffByFile', () => {
  it('splits diff into per-file sections', () => {
    const diff = `diff --git a/foo.ts b/foo.ts
index 123..456 789
--- a/foo.ts
+++ b/foo.ts
@@ -1,3 +1,3 @@
-old
+new
diff --git a/bar.ts b/bar.ts
index abc..def 012
--- a/bar.ts
+++ b/bar.ts
@@ -1 +1 @@
-x
+y`;

    const result = parseDiffByFile(diff);
    expect(result.size).toBe(2);
    expect(result.has('foo.ts')).toBe(true);
    expect(result.has('bar.ts')).toBe(true);
    expect(result.get('foo.ts')).toContain('+new');
    expect(result.get('bar.ts')).toContain('+y');
  });

  it('handles empty diff', () => {
    const result = parseDiffByFile('');
    expect(result.size).toBe(0);
  });
});
