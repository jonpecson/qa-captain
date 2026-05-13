export const defaultConfigYml = `# QA Captain Configuration
# https://github.com/jonpecson/qa-captain

# Base branch to compare against (used when --base is not specified)
base_branch: main

# Maximum diff size in characters before truncation kicks in
max_diff_size: 200000

# Project context files that provide domain knowledge to the QA prompt
context_files:
  - .qa-captain/project-context/product.md
  - .qa-captain/project-context/architecture.md
  - .qa-captain/project-context/test-conventions.md

# Keywords that trigger risk signals when found in file paths, commits, or diffs
risk_keywords:
  - auth
  - payment
  - billing
  - security
  - migration
  - database
  - password
  - token
  - secret
  - admin
  - permission
  - role
  - delete
  - drop
  - truncate

# Directory where QA reports are written
report_output: .qa-captain/reports
`;
