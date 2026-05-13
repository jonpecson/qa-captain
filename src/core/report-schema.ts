import { z } from 'zod';

export const testCaseSchema = z.object({
  id: z.string(),
  title: z.string(),
  area: z.string(),
  priority: z.enum(['critical', 'high', 'medium', 'low']),
  preconditions: z.array(z.string()),
  steps: z.array(z.string()),
  expected_result: z.string(),
  type: z.enum(['functional', 'regression', 'edge-case', 'integration', 'security', 'performance']),
  observation_or_inference: z.enum(['observation', 'inference']),
});

export const reportSchema = z.object({
  version: z.string(),
  generated_at: z.string(),
  branch: z.string(),
  base: z.string(),
  summary: z.string(),
  risk_assessment: z.object({
    level: z.enum(['low', 'medium', 'high', 'critical']),
    factors: z.array(z.string()),
  }),
  areas_affected: z.array(z.string()),
  test_cases: z.array(testCaseSchema),
  notes: z.array(z.string()),
});

export type TestCase = z.infer<typeof testCaseSchema>;
export type Report = z.infer<typeof reportSchema>;
