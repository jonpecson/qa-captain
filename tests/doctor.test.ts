import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

describe('doctor command', () => {
  let tmpDir: string;
  const cliPath = path.resolve('dist/cli.js');

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'qa-captain-doctor-'));
    await execFileAsync('git', ['init'], { cwd: tmpDir });
    await execFileAsync('git', ['commit', '--allow-empty', '-m', 'init'], { cwd: tmpDir });
  });

  afterEach(async () => {
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  async function runDoctor(): Promise<{ stdout: string; stderr: string; exitCode: number }> {
    try {
      const { stdout, stderr } = await execFileAsync('node', [cliPath, 'doctor'], { cwd: tmpDir });
      return { stdout, stderr, exitCode: 0 };
    } catch (err: unknown) {
      const e = err as { stdout: string; stderr: string; code: number };
      return { stdout: e.stdout || '', stderr: e.stderr || '', exitCode: e.code || 1 };
    }
  }

  it('passes when Skill exists after init', async () => {
    await execFileAsync('node', [cliPath, 'init'], { cwd: tmpDir });
    const { stdout, exitCode } = await runDoctor();
    expect(stdout).toContain('PASS');
    expect(stdout).toContain('Claude Skill');
    expect(exitCode).toBe(0);
  });

  it('warns when only legacy command exists', async () => {
    // Set up config so doctor doesn't fail on that
    await execFileAsync('node', [cliPath, 'init'], { cwd: tmpDir });
    // Remove skill, add legacy command
    await fs.rm(path.join(tmpDir, '.claude/skills'), { recursive: true, force: true });
    await fs.mkdir(path.join(tmpDir, '.claude/commands'), { recursive: true });
    await fs.writeFile(path.join(tmpDir, '.claude/commands/qa-handoff.md'), '# legacy');

    const { stdout } = await runDoctor();
    expect(stdout).toContain('WARN');
    expect(stdout).toMatch(/Legacy command|no Skill/i);
  });

  it('warns when neither skill nor command exists', async () => {
    await execFileAsync('node', [cliPath, 'init'], { cwd: tmpDir });
    // Remove both
    await fs.rm(path.join(tmpDir, '.claude'), { recursive: true, force: true });

    const { stdout } = await runDoctor();
    expect(stdout).toContain('WARN');
    expect(stdout).toContain('Claude Skill');
  });
});
