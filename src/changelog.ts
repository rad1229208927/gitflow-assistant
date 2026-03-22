import simpleGit, { SimpleGit, LogResult } from 'simple-git';
import chalk from 'chalk';

export interface ChangelogEntry {
  version: string;
  date: string;
  changes: {
    feat: string[];
    fix: string[];
    docs: string[];
    refactor: string[];
    perf: string[];
    chore: string[];
    breaking: string[];
  };
}

export class ChangelogManager {
  private git: SimpleGit;

  constructor(repoPath: string = process.cwd()) {
    this.git = simpleGit(repoPath);
  }

  /**
   * Parse commit message into components
   */
  private parseCommit(message: string): { type: string; scope?: string; description: string; breaking: boolean } {
    const match = message.match(/^(\w+)(\([^)]+\))?(!)?:\s*(.+)/);
    if (match) {
      return {
        type: match[1],
        scope: match[2]?.replace(/[()]/g, ''),
        description: match[4],
        breaking: !!match[3]
      };
    }
    return {
      type: 'other',
      description: message,
      breaking: false
    };
  }

  /**
   * Generate changelog from git history
   */
  async generateChangelog(
    fromTag?: string,
    toTag: string = 'HEAD'
  ): Promise<ChangelogEntry> {
    try {
      const log = fromTag 
        ? await this.git.log({ from: fromTag, to: toTag })
        : await this.git.log({ to: toTag });

      const changes = {
        feat: [] as string[],
        fix: [] as string[],
        docs: [] as string[],
        refactor: [] as string[],
        perf: [] as string[],
        chore: [] as string[],
        breaking: [] as string[]
      };

      log.all.forEach(commit => {
        const parsed = this.parseCommit(commit.message);
        const scope = parsed.scope ? `**${parsed.scope}**: ` : '';
        const entry = `${scope}${parsed.description}`;

        if (parsed.breaking) {
          changes.breaking.push(entry);
        }

        switch (parsed.type) {
          case 'feat':
            changes.feat.push(entry);
            break;
          case 'fix':
            changes.fix.push(entry);
            break;
          case 'docs':
            changes.docs.push(entry);
            break;
          case 'refactor':
            changes.refactor.push(entry);
            break;
          case 'perf':
            changes.perf.push(entry);
            break;
          case 'chore':
          case 'ci':
          case 'test':
          case 'style':
          case 'build':
            changes.chore.push(entry);
            break;
        }
      });

      const version = fromTag || 'Unreleased';
      const date = new Date().toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      return { version, date, changes };
    } catch (error) {
      console.error(chalk.red(`✗ Failed to generate changelog: ${error}`));
      throw error;
    }
  }

  /**
   * Format changelog as markdown
   */
  formatChangelog(entry: ChangelogEntry): string {
    let markdown = `## ${entry.version} (${entry.date})\n\n`;

    if (entry.changes.breaking.length > 0) {
      markdown += `### ⚠️ Breaking Changes\n\n`;
      entry.changes.breaking.forEach(change => {
        markdown += `- ${change}\n`;
      });
      markdown += `\n`;
    }

    if (entry.changes.feat.length > 0) {
      markdown += `### 🚀 Features\n\n`;
      entry.changes.feat.forEach(change => {
        markdown += `- ${change}\n`;
      });
      markdown += `\n`;
    }

    if (entry.changes.fix.length > 0) {
      markdown += `### 🐛 Bug Fixes\n\n`;
      entry.changes.fix.forEach(change => {
        markdown += `- ${change}\n`;
      });
      markdown += `\n`;
    }

    if (entry.changes.docs.length > 0) {
      markdown += `### 📚 Documentation\n\n`;
      entry.changes.docs.forEach(change => {
        markdown += `- ${change}\n`;
      });
      markdown += `\n`;
    }

    if (entry.changes.refactor.length > 0) {
      markdown += `### ♻️ Code Refactoring\n\n`;
      entry.changes.refactor.forEach(change => {
        markdown += `- ${change}\n`;
      });
      markdown += `\n`;
    }

    if (entry.changes.perf.length > 0) {
      markdown += `### ⚡ Performance Improvements\n\n`;
      entry.changes.perf.forEach(change => {
        markdown += `- ${change}\n`;
      });
      markdown += `\n`;
    }

    if (entry.changes.chore.length > 0) {
      markdown += `### 🔧 Chores\n\n`;
      entry.changes.chore.forEach(change => {
        markdown += `- ${change}\n`;
      });
      markdown += `\n`;
    }

    return markdown;
  }

  /**
   * Print changelog to console
   */
  printChangelog(entry: ChangelogEntry): void {
    const markdown = this.formatChangelog(entry);
    console.log(chalk.cyan('\n' + '='.repeat(60)));
    console.log(chalk.cyan('📋 CHANGELOG'));
    console.log(chalk.cyan('='.repeat(60) + '\n'));
    console.log(chalk.white(markdown));
  }

  /**
   * Save changelog to file
   */
  async saveChangelog(
    entry: ChangelogEntry,
    filePath: string = 'CHANGELOG.md',
    append: boolean = true
  ): Promise<void> {
    try {
      const fs = await import('fs');
      const markdown = this.formatChangelog(entry);

      if (append && fs.existsSync(filePath)) {
        const existing = fs.readFileSync(filePath, 'utf-8');
        fs.writeFileSync(filePath, markdown + '\n' + existing);
      } else {
        const header = `# Changelog\n\nAll notable changes to this project will be documented in this file.\n\n`;
        fs.writeFileSync(filePath, header + markdown);
      }

      console.log(chalk.green(`✓ Saved changelog to ${chalk.cyan(filePath)}`));
    } catch (error) {
      console.error(chalk.red(`✗ Failed to save changelog: ${error}`));
      throw error;
    }
  }

  /**
   * Generate changelog between two tags
   */
  async changelogBetweenTags(fromTag: string, toTag: string = 'HEAD'): Promise<void> {
    try {
      console.log(chalk.cyan(`\n📝 Generating changelog from ${chalk.yellow(fromTag)} to ${chalk.yellow(toTag)}\n`));
      const entry = await this.generateChangelog(fromTag, toTag);
      this.printChangelog(entry);
    } catch (error) {
      console.error(chalk.red(`✗ Failed to generate changelog: ${error}`));
      throw error;
    }
  }
}
