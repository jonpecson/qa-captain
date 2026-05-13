#!/usr/bin/env node

import { createRequire } from 'node:module';
import { Command } from 'commander';
import { initCommand } from './commands/init.js';
import { prepareCommand } from './commands/prepare.js';
import { doctorCommand } from './commands/doctor.js';

const require = createRequire(import.meta.url);
const pkg = require('../package.json');

const program = new Command();

program
  .name('qa-captain')
  .description('Turn branch diffs into QA-ready test plans')
  .version(pkg.version);

program
  .command('init')
  .description('Initialize QA Captain in the current git repository')
  .option('-f, --force', 'Overwrite existing files')
  .action(initCommand);

program
  .command('prepare')
  .description('Prepare a QA context bundle from the current branch')
  .option('-b, --base <branch>', 'Base branch to compare against')
  .option('-r, --range <range>', 'Git range (e.g., main...feature)')
  .option('-i, --intent <text>', 'Description of the changes')
  .option('--intent-file <path>', 'File containing change description')
  .option('--json', 'Output summary as JSON')
  .action(prepareCommand);

program
  .command('doctor')
  .description('Check QA Captain setup and dependencies')
  .action(doctorCommand);

program
  .command('version')
  .description('Print the version number')
  .action(() => {
    console.log(pkg.version);
  });

program.parse();
