import type { Metadata, QaCaptainConfig } from '../types/index.js';
import { buildQaHandoffPrompt } from '../templates/qa-handoff-prompt.js';

export function generatePrompt(metadata: Metadata, config: QaCaptainConfig): string {
  return buildQaHandoffPrompt(metadata, config);
}
