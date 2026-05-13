import path from 'node:path';
import pc from 'picocolors';
import { getRepoRoot } from '../core/git.js';
import { ensureDir, writeIfNotExists, writeForce } from '../core/files.js';
import * as paths from '../core/paths.js';
import { defaultConfigYml } from '../templates/config.js';
import { claudeCommandTemplate } from '../templates/claude-command.js';
import { productMd, architectureMd, testConventionsMd } from '../templates/project-context.js';

interface InitOptions {
  force?: boolean;
}

export async function initCommand(options: InitOptions): Promise<void> {
  let repoRoot: string;
  try {
    repoRoot = await getRepoRoot();
  } catch {
    console.error(pc.red('Error: Not a git repository. Run this command from within a git repo.'));
    process.exit(1);
  }

  const write = options.force ? writeForce : writeIfNotExists;
  const created: string[] = [];
  const skipped: string[] = [];

  async function track(filePath: string, content: string) {
    if (options.force) {
      await writeForce(filePath, content);
      created.push(path.relative(repoRoot, filePath));
    } else {
      const wasCreated = await writeIfNotExists(filePath, content);
      if (wasCreated) {
        created.push(path.relative(repoRoot, filePath));
      } else {
        skipped.push(path.relative(repoRoot, filePath));
      }
    }
  }

  // Create directories
  await ensureDir(paths.contextDir(repoRoot));
  await ensureDir(paths.promptsDir(repoRoot));
  await ensureDir(paths.reportsDir(repoRoot));
  await ensureDir(paths.projectContextDir(repoRoot));
  await ensureDir(paths.claudeCommandsDir(repoRoot));

  // Write .qa-captain/.gitignore
  await track(
    path.join(paths.qaCaptainDir(repoRoot), '.gitignore'),
    `# Generated context (per-prepare run)\ncontext/\n\n# Generated reports (per-handoff run)\nreports/\n`,
  );

  // Write config
  await track(paths.configPath(repoRoot), defaultConfigYml);

  // Write project context starters
  await track(path.join(paths.projectContextDir(repoRoot), 'product.md'), productMd);
  await track(path.join(paths.projectContextDir(repoRoot), 'architecture.md'), architectureMd);
  await track(
    path.join(paths.projectContextDir(repoRoot), 'test-conventions.md'),
    testConventionsMd,
  );

  // Write Claude command
  await track(paths.claudeCommandPath(repoRoot), claudeCommandTemplate);

  // Summary
  console.log(pc.green(pc.bold('\nQA Captain initialized!')));
  console.log();

  if (created.length > 0) {
    console.log(pc.green('Created:'));
    for (const f of created) {
      console.log(pc.green(`  + ${f}`));
    }
  }

  if (skipped.length > 0) {
    console.log(pc.yellow('\nSkipped (already exist):'));
    for (const f of skipped) {
      console.log(pc.yellow(`  ~ ${f}`));
    }
  }

  console.log(pc.cyan('\nNext steps:'));
  console.log(pc.cyan('  1. Edit .qa-captain/project-context/*.md with your project details'));
  console.log(pc.cyan('  2. Commit the .qa-captain/ directory'));
  console.log(pc.cyan('  3. On a feature branch, run: qa-captain prepare'));
  console.log(pc.cyan('  4. Then in Claude Code, run: /qa-handoff'));
}
