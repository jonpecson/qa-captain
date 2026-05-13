import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

async function git(args: string[], cwd?: string): Promise<string> {
  const { stdout } = await execFileAsync('git', args, {
    cwd,
    maxBuffer: 50 * 1024 * 1024,
  });
  return stdout.trim();
}

export async function getRepoRoot(cwd?: string): Promise<string> {
  return git(['rev-parse', '--show-toplevel'], cwd);
}

export async function getCurrentBranch(cwd?: string): Promise<string> {
  return git(['rev-parse', '--abbrev-ref', 'HEAD'], cwd);
}

export async function resolveRef(ref: string, cwd?: string): Promise<string> {
  try {
    return await git(['rev-parse', '--verify', ref], cwd);
  } catch {
    // Fallback to origin/<ref>
    return git(['rev-parse', '--verify', `origin/${ref}`], cwd);
  }
}

export async function getMergeBase(ref1: string, ref2: string, cwd?: string): Promise<string> {
  return git(['merge-base', ref1, ref2], cwd);
}

export async function getDiff(base: string, head: string, cwd?: string): Promise<string> {
  return git(['diff', `${base}...${head}`], cwd);
}

export async function getLog(base: string, head: string, cwd?: string): Promise<string> {
  return git(['log', '--oneline', '--no-decorate', `${base}...${head}`], cwd);
}

export async function getChangedFiles(base: string, head: string, cwd?: string): Promise<string> {
  return git(['diff', '--numstat', `${base}...${head}`], cwd);
}

export async function getStatus(cwd?: string): Promise<string> {
  return git(['status', '--short'], cwd);
}

export function parseNumstat(numstat: string): Array<{
  path: string;
  additions: number;
  deletions: number;
}> {
  if (!numstat) return [];
  return numstat
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => {
      const [add, del, ...pathParts] = line.split('\t');
      return {
        path: pathParts.join('\t'),
        additions: add === '-' ? 0 : parseInt(add, 10),
        deletions: del === '-' ? 0 : parseInt(del, 10),
      };
    });
}

export function parseDiffByFile(diff: string): Map<string, string> {
  const files = new Map<string, string>();
  const parts = diff.split(/^diff --git /m);

  for (const part of parts) {
    if (!part.trim()) continue;
    const firstLine = part.split('\n')[0];
    const match = firstLine.match(/b\/(.+)$/);
    if (match) {
      files.set(match[1], 'diff --git ' + part);
    }
  }

  return files;
}
