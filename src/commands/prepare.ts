import fs from 'node:fs/promises';
import path from 'node:path';
import pc from 'picocolors';
import {
  getRepoRoot,
  getCurrentBranch,
  resolveRef,
  getMergeBase,
  getDiff,
  getLog,
  getChangedFiles,
  parseNumstat,
  parseDiffByFile,
} from '../core/git.js';
import { loadConfig } from '../core/config.js';
import { writeForce, ensureDir } from '../core/files.js';
import * as paths from '../core/paths.js';
import { generatePrompt } from '../core/prompt.js';
import type { FileChange, Metadata } from '../types/index.js';

interface PrepareOptions {
  base?: string;
  range?: string;
  intent?: string;
  intentFile?: string;
  json?: boolean;
}

export async function prepareCommand(options: PrepareOptions): Promise<void> {
  let repoRoot: string;
  try {
    repoRoot = await getRepoRoot();
  } catch {
    console.error(pc.red('Error: Not a git repository.'));
    process.exit(1);
  }

  const configFile = paths.configPath(repoRoot);
  try {
    await fs.access(configFile);
  } catch {
    console.error(pc.red('Error: .qa-captain/config.yml not found.'));
    console.error(pc.yellow('Run "qa-captain init" first to set up your project.'));
    process.exit(1);
  }

  const config = await loadConfig(configFile);
  const currentBranch = await getCurrentBranch();
  const repoName = path.basename(repoRoot);

  // Resolve base ref
  let baseRef: string;
  let headRef = 'HEAD';

  if (options.range) {
    const parts = options.range.split('...');
    if (parts.length === 2) {
      baseRef = parts[0];
      headRef = parts[1];
    } else {
      const dotParts = options.range.split('..');
      baseRef = dotParts[0];
      headRef = dotParts.length > 1 ? dotParts[1] : 'HEAD';
    }
  } else {
    baseRef = options.base || config.base_branch;
  }

  // Resolve the base ref (with origin/ fallback)
  let resolvedBase: string;
  try {
    resolvedBase = await resolveRef(baseRef);
  } catch {
    console.error(pc.red(`Error: Cannot resolve ref "${baseRef}".`));
    console.error(pc.yellow(`Neither "${baseRef}" nor "origin/${baseRef}" exist.`));
    process.exit(1);
  }

  const mergeBase = await getMergeBase(resolvedBase, headRef);

  // Collect git data
  const [diff, log, numstatRaw] = await Promise.all([
    getDiff(mergeBase, headRef),
    getLog(mergeBase, headRef),
    getChangedFiles(mergeBase, headRef),
  ]);

  const parsedFiles = parseNumstat(numstatRaw);
  const files: FileChange[] = parsedFiles.map((f) => ({
    path: f.path,
    status: 'modified',
    additions: f.additions,
    deletions: f.deletions,
  }));

  // Resolve intent
  let intent: string | null = null;
  if (options.intentFile) {
    intent = await fs.readFile(options.intentFile, 'utf-8');
  } else if (options.intent) {
    intent = options.intent;
  }

  // Risk detection
  const riskSignals: string[] = [];
  const allText = [...files.map((f) => f.path), log, diff].join('\n').toLowerCase();

  for (const keyword of config.risk_keywords) {
    if (allText.includes(keyword.toLowerCase())) {
      riskSignals.push(keyword);
    }
  }

  // Truncation
  let finalDiff = diff;
  const truncatedFiles: string[] = [];
  let truncated = false;

  if (diff.length > config.max_diff_size) {
    truncated = true;
    const diffByFile = parseDiffByFile(diff);

    // Sort files by diff size (largest first)
    const sorted = [...diffByFile.entries()].sort((a, b) => b[1].length - a[1].length);

    let totalSize = diff.length;
    const filesToDrop: string[] = [];

    for (const [filePath, fileDiff] of sorted) {
      if (totalSize <= config.max_diff_size) break;
      totalSize -= fileDiff.length;
      filesToDrop.push(filePath);
    }

    truncatedFiles.push(...filesToDrop);

    // Rebuild diff without dropped files
    const remaining = sorted
      .filter(([filePath]) => !filesToDrop.includes(filePath))
      .map(([, content]) => content);

    finalDiff = remaining.join('\n');
  }

  const commitCount = log ? log.split('\n').filter((l) => l.trim()).length : 0;

  const metadata: Metadata = {
    repo: repoName,
    branch: currentBranch,
    base: baseRef,
    merge_base: mergeBase.substring(0, 12),
    timestamp: new Date().toISOString(),
    file_count: files.length,
    commit_count: commitCount,
    diff_size: diff.length,
    truncated,
    truncated_files: truncatedFiles,
    risk_signals: riskSignals,
    intent,
  };

  // Write context files
  const ctxDir = paths.contextDir(repoRoot);
  await ensureDir(ctxDir);

  await Promise.all([
    writeForce(path.join(ctxDir, 'diff.patch'), finalDiff),
    writeForce(path.join(ctxDir, 'files.json'), JSON.stringify(files, null, 2)),
    writeForce(path.join(ctxDir, 'commits.txt'), log),
    writeForce(path.join(ctxDir, 'metadata.json'), JSON.stringify(metadata, null, 2)),
  ]);

  // Generate prompt
  const prompt = generatePrompt(metadata, config);
  const promptPath = path.join(paths.promptsDir(repoRoot), 'qa-handoff.prompt.md');
  await ensureDir(paths.promptsDir(repoRoot));
  await writeForce(promptPath, prompt);

  // Ensure reports dir exists
  await ensureDir(paths.reportsDir(repoRoot));

  // Output
  if (options.json) {
    console.log(JSON.stringify(metadata, null, 2));
    return;
  }

  console.log(pc.green(pc.bold('\nQA Captain — Context Prepared')));
  console.log();
  console.log(`  ${pc.bold('Branch:')}    ${pc.cyan(currentBranch)}`);
  console.log(`  ${pc.bold('Base:')}      ${pc.cyan(baseRef)}`);
  console.log(`  ${pc.bold('Files:')}     ${files.length}`);
  console.log(`  ${pc.bold('Commits:')}   ${commitCount}`);
  console.log(`  ${pc.bold('Diff size:')} ${diff.length.toLocaleString()} chars`);

  if (truncated) {
    console.log(
      pc.yellow(
        `  ${pc.bold('Truncated:')} ${truncatedFiles.length} large files removed from diff`,
      ),
    );
  }

  if (riskSignals.length > 0) {
    console.log(`  ${pc.bold('Risk:')}      ${pc.red(riskSignals.join(', '))}`);
  }

  if (intent) {
    console.log(
      `  ${pc.bold('Intent:')}    ${intent.substring(0, 80)}${intent.length > 80 ? '...' : ''}`,
    );
  }

  console.log();
  console.log(pc.cyan('Next step: Run /qa-handoff in Claude Code'));
}
