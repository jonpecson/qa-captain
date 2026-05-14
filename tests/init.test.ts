import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

describe('init command', () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'qa-captain-test-'));
    await execFileAsync('git', ['init'], { cwd: tmpDir });
    await execFileAsync('git', ['commit', '--allow-empty', '-m', 'init'], { cwd: tmpDir });
  });

  afterEach(async () => {
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  const cliPath = path.resolve('dist/cli.js');

  async function runInit(args: string[] = []) {
    return execFileAsync('node', [cliPath, 'init', ...args], { cwd: tmpDir });
  }

  async function fileExists(relPath: string): Promise<boolean> {
    try {
      await fs.access(path.join(tmpDir, relPath));
      return true;
    } catch {
      return false;
    }
  }

  async function readFile(relPath: string): Promise<string> {
    return fs.readFile(path.join(tmpDir, relPath), 'utf-8');
  }

  it('creates the Claude Skill file', async () => {
    await runInit();
    expect(await fileExists('.claude/skills/qa-handoff/SKILL.md')).toBe(true);
  });

  it('does not create legacy command file on fresh init', async () => {
    await runInit();
    expect(await fileExists('.claude/commands/qa-handoff.md')).toBe(false);
  });

  it('does not overwrite existing Skill without --force', async () => {
    await runInit();
    const skillPath = path.join(tmpDir, '.claude/skills/qa-handoff/SKILL.md');
    await fs.writeFile(skillPath, 'custom content');

    await runInit();
    const content = await readFile('.claude/skills/qa-handoff/SKILL.md');
    expect(content).toBe('custom content');
  });

  it('overwrites existing Skill with --force', async () => {
    await runInit();
    const skillPath = path.join(tmpDir, '.claude/skills/qa-handoff/SKILL.md');
    await fs.writeFile(skillPath, 'custom content');

    await runInit(['--force']);
    const content = await readFile('.claude/skills/qa-handoff/SKILL.md');
    expect(content).not.toBe('custom content');
    expect(content).toContain('name: qa-handoff');
  });

  it('Skill template contains required frontmatter fields', async () => {
    await runInit();
    const content = await readFile('.claude/skills/qa-handoff/SKILL.md');
    expect(content).toContain('name: qa-handoff');
    expect(content).toContain('description:');
    expect(content).toContain('disable-model-invocation: true');
    expect(content).toContain('$ARGUMENTS');
  });

  it('creates qa-captain config and project context files', async () => {
    await runInit();
    expect(await fileExists('.qa-captain/config.yml')).toBe(true);
    expect(await fileExists('.qa-captain/project-context/product.md')).toBe(true);
    expect(await fileExists('.qa-captain/project-context/architecture.md')).toBe(true);
    expect(await fileExists('.qa-captain/project-context/test-conventions.md')).toBe(true);
  });
});
