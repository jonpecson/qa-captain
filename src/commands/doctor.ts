import fs from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import pc from 'picocolors';
import { getRepoRoot } from '../core/git.js';
import { loadConfig } from '../core/config.js';
import * as paths from '../core/paths.js';
import type { DoctorCheck } from '../types/index.js';

const execFileAsync = promisify(execFile);

async function exists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function commandExists(cmd: string, args: string[]): Promise<string | null> {
  try {
    const { stdout } = await execFileAsync(cmd, args);
    return stdout.trim();
  } catch {
    return null;
  }
}

export async function doctorCommand(): Promise<void> {
  const checks: DoctorCheck[] = [];

  // Check git repo
  let repoRoot: string | null = null;
  try {
    repoRoot = await getRepoRoot();
    checks.push({ name: 'Git repository', status: 'pass', message: repoRoot });
  } catch {
    checks.push({ name: 'Git repository', status: 'fail', message: 'Not a git repository' });
  }

  // Check git version
  const gitVersion = await commandExists('git', ['--version']);
  if (gitVersion) {
    checks.push({ name: 'Git installed', status: 'pass', message: gitVersion });
  } else {
    checks.push({ name: 'Git installed', status: 'fail', message: 'git not found' });
  }

  // Check gh CLI
  const ghVersion = await commandExists('gh', ['--version']);
  if (ghVersion) {
    checks.push({
      name: 'GitHub CLI',
      status: 'pass',
      message: ghVersion.split('\n')[0],
    });
  } else {
    checks.push({ name: 'GitHub CLI', status: 'warn', message: 'gh not found (optional)' });
  }

  if (repoRoot) {
    // Check config
    const configFile = paths.configPath(repoRoot);
    if (await exists(configFile)) {
      checks.push({ name: 'Config file', status: 'pass', message: '.qa-captain/config.yml' });

      // Validate config
      try {
        await loadConfig(configFile);
        checks.push({ name: 'Config valid', status: 'pass', message: 'Schema validation passed' });
      } catch (err) {
        checks.push({
          name: 'Config valid',
          status: 'fail',
          message: `Invalid config: ${err instanceof Error ? err.message : String(err)}`,
        });
      }
    } else {
      checks.push({
        name: 'Config file',
        status: 'fail',
        message: 'Missing — run "qa-captain init"',
      });
    }

    // Check Claude Skill (preferred) and legacy command
    const hasSkill = await exists(paths.claudeSkillPath(repoRoot));
    const hasLegacyCommand = await exists(paths.claudeCommandPath(repoRoot));

    if (hasSkill) {
      checks.push({
        name: 'Claude Skill',
        status: 'pass',
        message: '.claude/skills/qa-handoff/SKILL.md',
      });
    } else if (hasLegacyCommand) {
      checks.push({
        name: 'Claude Skill',
        status: 'warn',
        message:
          'Legacy command found but no Skill. Run "qa-captain init --force" to install the Skill.',
      });
    } else {
      checks.push({
        name: 'Claude Skill',
        status: 'warn',
        message: 'Missing — run "qa-captain init"',
      });
    }

    // Check directories
    const dirs = [
      { path: paths.contextDir(repoRoot), name: 'Context dir' },
      { path: paths.promptsDir(repoRoot), name: 'Prompts dir' },
      { path: paths.reportsDir(repoRoot), name: 'Reports dir' },
      { path: paths.projectContextDir(repoRoot), name: 'Project context dir' },
    ];

    for (const dir of dirs) {
      if (await exists(dir.path)) {
        checks.push({ name: dir.name, status: 'pass', message: 'Exists' });
      } else {
        checks.push({ name: dir.name, status: 'warn', message: 'Missing — run "qa-captain init"' });
      }
    }
  }

  // Print results
  console.log(pc.bold('\nQA Captain — Doctor\n'));

  const statusIcon = {
    pass: pc.green('PASS'),
    fail: pc.red('FAIL'),
    warn: pc.yellow('WARN'),
  };

  for (const check of checks) {
    console.log(`  ${statusIcon[check.status]}  ${check.name}: ${pc.dim(check.message)}`);
  }

  const fails = checks.filter((c) => c.status === 'fail').length;
  const warns = checks.filter((c) => c.status === 'warn').length;

  console.log();
  if (fails > 0) {
    console.log(pc.red(`${fails} check(s) failed. Fix them before using QA Captain.`));
    process.exit(1);
  } else if (warns > 0) {
    console.log(pc.yellow(`All critical checks passed. ${warns} warning(s).`));
  } else {
    console.log(pc.green('All checks passed!'));
  }
}
