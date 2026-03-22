#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { BranchManager } from './branch';
import { CommitManager, CommitType } from './commit';
import { PRManager } from './pr';
import { ChangelogManager } from './changelog';
import { VersionManager, VersionLevel } from './version';

const program = new Command();

program
  .name('gitflow-assistant')
  .description('Git workflow automation assistant')
  .version('1.0.0');

// Branch commands
program
  .command('branch')
  .description('Create a new feature branch')
  .argument('<name>', 'branch name')
  .option('-t, --type <type>', 'branch type (feat, fix, hotfix)', 'feat')
  .action(async (name, options) => {
    try {
      const branchManager = new BranchManager();
      
      if (options.type === 'fix') {
        await branchManager.createBugfixBranch(name);
      } else if (options.type === 'hotfix') {
        await branchManager.createHotfixBranch(name);
      } else {
        await branchManager.createFeatureBranch(name);
      }
    } catch (error) {
      process.exit(1);
    }
  });

program
  .command('branches')
  .description('List all branches')
  .action(async () => {
    try {
      const branchManager = new BranchManager();
      await branchManager.listBranches();
    } catch (error) {
      process.exit(1);
    }
  });

// Commit commands
program
  .command('commit')
  .description('Create a commit with Conventional Commits')
  .argument('<type>', 'commit type (feat, fix, docs, etc.)')
  .argument('<message>', 'commit message')
  .option('-s, --scope <scope>', 'commit scope')
  .option('-b, --body <body>', 'commit body')
  .option('--breaking', 'breaking change')
  .action(async (type, message, options) => {
    try {
      const commitManager = new CommitManager();
      await commitManager.commit({
        type: type as CommitType,
        scope: options.scope,
        description: message,
        body: options.body,
        breaking: options.breaking
      });
    } catch (error) {
      process.exit(1);
    }
  });

program
  .command('suggest')
  .description('Suggest commit type based on changes')
  .action(async () => {
    try {
      const commitManager = new CommitManager();
      const suggested = await commitManager.suggestCommitType();
      console.log(chalk.cyan('\n💡 Suggested commit type:'), chalk.green(suggested));
    } catch (error) {
      process.exit(1);
    }
  });

program
  .command('log')
  .description('View commit history')
  .option('-n, --number <number>', 'number of commits', '10')
  .action(async (options) => {
    try {
      const commitManager = new CommitManager();
      await commitManager.viewHistory(parseInt(options.number));
    } catch (error) {
      process.exit(1);
    }
  });

// PR commands
program
  .command('pr')
  .description('Generate PR template')
  .argument('<branch>', 'current branch name')
  .option('-b, --base <base>', 'base branch', 'main')
  .option('-s, --save', 'save to file')
  .action(async (branch, options) => {
    try {
      const prManager = new PRManager();
      const prInfo = await prManager.generatePRTemplate(branch, options.base);
      prManager.printPRTemplate(prInfo);
      
      if (options.save) {
        await prManager.savePRTemplate(prInfo);
      }
      
      await prManager.getPRUrl(branch, options.base);
    } catch (error) {
      process.exit(1);
    }
  });

// Changelog commands
program
  .command('changelog')
  .description('Generate changelog')
  .option('-f, --from <tag>', 'from tag')
  .option('-t, --to <tag>', 'to tag', 'HEAD')
  .option('-s, --save', 'save to CHANGELOG.md')
  .action(async (options) => {
    try {
      const changelogManager = new ChangelogManager();
      const entry = await changelogManager.generateChangelog(options.from, options.to);
      changelogManager.printChangelog(entry);
      
      if (options.save) {
        await changelogManager.saveChangelog(entry);
      }
    } catch (error) {
      process.exit(1);
    }
  });

// Version commands
program
  .command('version')
  .description('Show current version')
  .action(() => {
    const versionManager = new VersionManager();
    const version = versionManager.getCurrentVersion();
    console.log(chalk.cyan('Current version:'), chalk.green(version));
  });

program
  .command('bump')
  .description('Bump version')
  .argument('<level>', 'version level (major, minor, patch, prerelease)')
  .option('-p, --prerelease <id>', 'prerelease identifier')
  .action(async (level, options) => {
    try {
      const versionManager = new VersionManager();
      versionManager.bumpVersion(level as VersionLevel, options.prerelease);
    } catch (error) {
      process.exit(1);
    }
  });

program
  .command('release')
  .description('Create a new release')
  .argument('<level>', 'version level (major, minor, patch)')
  .option('--no-push', 'do not push to remote')
  .action(async (level, options) => {
    try {
      const versionManager = new VersionManager();
      await versionManager.release(level as VersionLevel, undefined, options.push);
    } catch (error) {
      process.exit(1);
    }
  });

program
  .command('tags')
  .description('List all tags')
  .action(async () => {
    try {
      const versionManager = new VersionManager();
      await versionManager.listTags();
    } catch (error) {
      process.exit(1);
    }
  });

// Quick commands
program
  .command('quick')
  .description('Quick commit workflow')
  .argument('<type>', 'commit type')
  .argument('<message>', 'commit message')
  .option('-s, --scope <scope>', 'commit scope')
  .action(async (type, message, options) => {
    try {
      const commitManager = new CommitManager();
      await commitManager.quickCommit(type as CommitType, message, options.scope);
    } catch (error) {
      process.exit(1);
    }
  });

program
  .command('status')
  .description('Show repository status')
  .action(async () => {
    try {
      const commitManager = new CommitManager();
      const status = await commitManager.getChangedFiles();
      
      console.log(chalk.cyan('\n📊 Repository Status\n'));
      
      if (status.files.length === 0) {
        console.log(chalk.green('✓ Working tree clean'));
      } else {
        console.log(chalk.yellow(`Modified files: ${status.files.length}`));
        
        if (status.created.length > 0) {
          console.log(chalk.green('\n  Untracked files:'));
          status.created.forEach(f => console.log(`    ${f}`));
        }
        
        if (status.modified.length > 0) {
          console.log(chalk.yellow('\n  Modified files:'));
          status.modified.forEach(f => console.log(`    ${f}`));
        }
        
        if (status.deleted.length > 0) {
          console.log(chalk.red('\n  Deleted files:'));
          status.deleted.forEach(f => console.log(`    ${f}`));
        }
      }
    } catch (error) {
      process.exit(1);
    }
  });

program.parse();
