export const claudeCommandTemplate = `# QA Handoff

Generate a QA handoff report from the prepared context bundle.

## Instructions

1. Read the prepared prompt at \`.qa-captain/prompts/qa-handoff.prompt.md\`
2. Follow ALL instructions in that prompt exactly
3. Read the context files referenced in the prompt:
   - \`.qa-captain/context/metadata.json\`
   - \`.qa-captain/context/diff.patch\`
   - \`.qa-captain/context/files.json\`
   - \`.qa-captain/context/commits.txt\`
4. Read any project context files listed in the prompt
5. Generate the QA handoff report in both Markdown and JSON formats
6. Write the Markdown report to \`.qa-captain/reports/latest-handoff.md\`
7. Write the JSON report to \`.qa-captain/reports/latest-handoff.json\`

## Important

- Do NOT run \`qa-captain prepare\` — the context is already prepared
- If context files are missing, tell the user to run \`qa-captain prepare\` first
- Follow the prompt's instructions for labeling observations vs inferences
- Do not hallucinate test cases — only create tests grounded in the actual diff
`;
