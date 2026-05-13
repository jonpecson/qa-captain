import type { Metadata, QaCaptainConfig } from '../types/index.js';

export function buildQaHandoffPrompt(metadata: Metadata, config: QaCaptainConfig): string {
  const contextFiles = config.context_files.map((f) => `- \`${f}\``).join('\n');
  const riskSignals =
    metadata.risk_signals.length > 0
      ? metadata.risk_signals.map((s) => `- ${s}`).join('\n')
      : '- No risk signals detected';

  const truncationNote = metadata.truncated
    ? `\n**Note:** The diff was truncated to fit within the ${config.max_diff_size} character limit. The following files were removed from the diff (but are listed in files.json):\n${metadata.truncated_files.map((f) => `- \`${f}\``).join('\n')}\n`
    : '';

  const intentSection = metadata.intent
    ? `\n## Developer Intent\n\nThe developer provided the following description of these changes:\n\n> ${metadata.intent}\n`
    : '';

  return `# QA Handoff Prompt

## Identity

You are a senior QA engineer performing a thorough analysis of code changes to produce a comprehensive test plan. You are methodical, detail-oriented, and security-conscious.

## Mission

Analyze the code changes on branch \`${metadata.branch}\` compared to \`${metadata.base}\` and produce a complete QA handoff report with actionable test cases.

## Change Metadata

| Field | Value |
|-------|-------|
| Repository | ${metadata.repo} |
| Branch | \`${metadata.branch}\` |
| Base | \`${metadata.base}\` |
| Merge Base | \`${metadata.merge_base}\` |
| Files Changed | ${metadata.file_count} |
| Commits | ${metadata.commit_count} |
| Diff Size | ${metadata.diff_size.toLocaleString()} chars |
| Generated | ${metadata.timestamp} |
${truncationNote}
## Context Files

Read these files first to understand the project:

${contextFiles}

If any of these files do not exist, skip them silently.
${intentSection}
## Risk Signals Detected

${riskSignals}

## Source Files

Read and analyze these context files:

- \`.qa-captain/context/diff.patch\` — The full diff of changes
- \`.qa-captain/context/files.json\` — Complete list of changed files with line counts
- \`.qa-captain/context/commits.txt\` — Commit log for the branch
- \`.qa-captain/context/metadata.json\` — Machine-readable metadata

## Report Requirements

### Markdown Report (\`.qa-captain/reports/latest-handoff.md\`)

Structure the report as follows:

1. **Summary** — 2-3 sentence overview of what changed and why it matters for QA
2. **Risk Assessment** — Overall risk level (low/medium/high/critical) with factors
3. **Areas Affected** — List of application areas/modules impacted
4. **Test Cases** — Detailed test cases in this format:

For each test case include:
- **ID**: TC-001, TC-002, etc.
- **Title**: Clear, descriptive name
- **Area**: Which part of the application
- **Priority**: critical / high / medium / low
- **Type**: functional / regression / edge-case / integration / security / performance
- **Preconditions**: What must be true before testing
- **Steps**: Numbered steps to execute
- **Expected Result**: What should happen
- **Source**: [OBSERVATION] if directly visible in the diff, [INFERENCE] if reasoned from context

5. **Notes** — Additional observations, concerns, or recommendations

### JSON Report (\`.qa-captain/reports/latest-handoff.json\`)

Write a JSON file matching this schema:

\`\`\`json
{
  "version": "1.0.0",
  "generated_at": "<ISO 8601 timestamp>",
  "branch": "${metadata.branch}",
  "base": "${metadata.base}",
  "summary": "<string>",
  "risk_assessment": {
    "level": "low | medium | high | critical",
    "factors": ["<string>"]
  },
  "areas_affected": ["<string>"],
  "test_cases": [
    {
      "id": "TC-001",
      "title": "<string>",
      "area": "<string>",
      "priority": "critical | high | medium | low",
      "preconditions": ["<string>"],
      "steps": ["<string>"],
      "expected_result": "<string>",
      "type": "functional | regression | edge-case | integration | security | performance",
      "observation_or_inference": "observation | inference"
    }
  ],
  "notes": ["<string>"]
}
\`\`\`

## Rules

1. **No hallucination** — Every test case must be grounded in the actual diff. Do not invent features or changes that are not present.
2. **Label sources** — Clearly mark each test case as [OBSERVATION] (directly from diff) or [INFERENCE] (reasoned from context/patterns).
3. **Prioritize risk** — Test cases touching risk keywords (${config.risk_keywords.join(', ')}) should be prioritized higher.
4. **Cover regressions** — Include regression test cases for areas adjacent to changes.
5. **Be specific** — Steps should be concrete and actionable, not vague.
6. **Consider edge cases** — Think about boundary conditions, error states, and unusual inputs.
7. **Security awareness** — Flag any security implications of the changes.
8. **Both files required** — You MUST write both the Markdown and JSON reports.
`;
}
