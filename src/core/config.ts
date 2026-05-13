import fs from 'node:fs/promises';
import { parse } from 'yaml';
import { z } from 'zod';
import type { QaCaptainConfig } from '../types/index.js';

export const configSchema = z.object({
  base_branch: z.string().default('main'),
  max_diff_size: z.number().int().positive().default(200000),
  context_files: z
    .array(z.string())
    .default([
      '.qa-captain/project-context/product.md',
      '.qa-captain/project-context/architecture.md',
      '.qa-captain/project-context/test-conventions.md',
    ]),
  risk_keywords: z
    .array(z.string())
    .default([
      'auth',
      'payment',
      'billing',
      'security',
      'migration',
      'database',
      'password',
      'token',
      'secret',
      'admin',
      'permission',
      'role',
      'delete',
      'drop',
      'truncate',
    ]),
  report_output: z.string().default('.qa-captain/reports'),
});

export async function loadConfig(configPath: string): Promise<QaCaptainConfig> {
  const raw = await fs.readFile(configPath, 'utf-8');
  const parsed = parse(raw);
  return configSchema.parse(parsed);
}

export function validateConfig(data: unknown): QaCaptainConfig {
  return configSchema.parse(data);
}
