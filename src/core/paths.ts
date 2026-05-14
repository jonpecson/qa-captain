import path from 'node:path';

export function qaCaptainDir(repoRoot: string): string {
  return path.join(repoRoot, '.qa-captain');
}

export function contextDir(repoRoot: string): string {
  return path.join(qaCaptainDir(repoRoot), 'context');
}

export function promptsDir(repoRoot: string): string {
  return path.join(qaCaptainDir(repoRoot), 'prompts');
}

export function reportsDir(repoRoot: string): string {
  return path.join(qaCaptainDir(repoRoot), 'reports');
}

export function projectContextDir(repoRoot: string): string {
  return path.join(qaCaptainDir(repoRoot), 'project-context');
}

export function configPath(repoRoot: string): string {
  return path.join(qaCaptainDir(repoRoot), 'config.yml');
}

export function claudeCommandsDir(repoRoot: string): string {
  return path.join(repoRoot, '.claude', 'commands');
}

export function claudeCommandPath(repoRoot: string): string {
  return path.join(claudeCommandsDir(repoRoot), 'qa-handoff.md');
}

export function claudeSkillDir(repoRoot: string): string {
  return path.join(repoRoot, '.claude', 'skills', 'qa-handoff');
}

export function claudeSkillPath(repoRoot: string): string {
  return path.join(claudeSkillDir(repoRoot), 'SKILL.md');
}
