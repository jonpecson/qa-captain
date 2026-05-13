export interface QaCaptainConfig {
  base_branch: string;
  max_diff_size: number;
  context_files: string[];
  risk_keywords: string[];
  report_output: string;
}

export interface FileChange {
  path: string;
  status: string;
  additions: number;
  deletions: number;
}

export interface Metadata {
  repo: string;
  branch: string;
  base: string;
  merge_base: string;
  timestamp: string;
  file_count: number;
  commit_count: number;
  diff_size: number;
  truncated: boolean;
  truncated_files: string[];
  risk_signals: string[];
  intent: string | null;
}

export interface PrepareResult {
  metadata: Metadata;
  files: FileChange[];
  contextDir: string;
  promptPath: string;
}

export interface DoctorCheck {
  name: string;
  status: 'pass' | 'fail' | 'warn';
  message: string;
}
