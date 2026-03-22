import simpleGit, { SimpleGit, StatusResult } from 'simple-git';
import chalk from 'chalk';

export type CommitType = 'feat' | 'fix' | 'docs' | 'style' | 'refactor' | 'test' | 'chore' | 'perf' | 'ci' | 'build' | 'revert';

export interface CommitOptions {
  type: CommitType;
  scope?: string;
  description: string;
  body?: string;
  footer?: string;
  breaking?: boolean;
}

export class CommitManager {
  private git: SimpleGit;

  constructor(repoPath: string = process.cwd()) {
    this.git = simpleGit(repoPath);
  }

  /**
   * Generate a Conventional Commit message
   */
  generateCommitMessage(options: CommitOptions): string {
    const { type, scope, description, body, footer, breaking } = options;
    
    let message = `${type}`;
    if (scope) {
      message += `(${scope})`;
    }
    message += breaking ? '!:' : ':';
    message += ` ${description}`;

    if (body) {
      message += `\n\n${body}`;
    }

    if (footer) {
      message += `\n\n${footer}`;
    }

    return message;
  }

  /**
   * Get changed files
   */
  async getChangedFiles(): Promise<StatusResult> {
    try {
      const status = await this.git.status();
      return status;
    } catch (error) {
      console.error(chalk.red(`✗ Failed to get status: ${error}`));
      throw error;
    }
  }

  /**
   * Analyze changes and suggest commit type
   */
  async suggestCommitType(): Promise<CommitType> {
    try {
      const status = await this.getChangedFiles();
      
      const files = [
        ...status.created,
        ...status.modified,
        ...status.deleted
      ];

      // Analyze file patterns
      const hasTestFiles = files.some(f => f.includes('.test.') || f.includes('.spec.') || f.includes('test/'));
      const hasDocFiles = files.some(f => f.endsWith('.md') || f.endsWith('README'));
      const hasConfigFiles = files.some(f => f.includes('package.json') || f.includes('tsconfig') || f.includes('.config.'));
      const hasSourceFiles = files.some(f => f.endsWith('.ts') || f.endsWith('.js') || f.endsWith('.tsx') || f.endsWith('.jsx'));

      if (hasTestFiles) return 'test';
      if (hasDocFiles) return 'docs';
      if (hasConfigFiles) return 'chore';
      if (hasSourceFiles) return 'feat';

      return 'chore';
    } catch (error) {
      console.error(chalk.red(`✗ Failed to suggest commit type: ${error}`));
      return 'chore';
    }
  }

  /**
   * Stage all changes
   */
  async stageAll(): Promise<void> {
    try {
      await this.git.add('.');
      console.log(chalk.green('✓ Staged all changes'));
    } catch (error) {
      console.error(chalk.red(`✗ Failed to stage changes: ${error}`));
      throw error;
    }
  }

  /**
   * Stage specific files
   */
  async stageFiles(files: string[]): Promise<void> {
    try {
      await this.git.add(files);
      console.log(chalk.green(`✓ Staged ${files.length} file(s)`));
    } catch (error) {
      console.error(chalk.red(`✗ Failed to stage files: ${error}`));
      throw error;
    }
  }

  /**
   * Commit with Conventional Commit message
   */
  async commit(options: CommitOptions): Promise<void> {
    try {
      const message = this.generateCommitMessage(options);
      await this.git.commit(message);
      console.log(chalk.green(`✓ Committed: ${chalk.cyan(message.split('\n')[0])}`));
    } catch (error) {
      console.error(chalk.red(`✗ Failed to commit: ${error}`));
      throw error;
    }
  }

  /**
   * Quick commit with type and message
   */
  async quickCommit(type: CommitType, message: string, scope?: string): Promise<void> {
    try {
      await this.stageAll();
      await this.commit({
        type,
        scope,
        description: message
      });
    } catch (error) {
      console.error(chalk.red(`✗ Quick commit failed: ${error}`));
      throw error;
    }
  }

  /**
   * View commit history
   */
  async viewHistory(limit: number = 10): Promise<void> {
    try {
      const log = await this.git.log({ maxCount: limit });
      
      console.log(chalk.cyan(`\n📜 Recent Commits (last ${limit}):\n`));
      
      log.all.forEach((commit, index) => {
        const date = new Date(commit.date).toLocaleDateString('zh-CN');
        console.log(`${index + 1}. ${chalk.yellow(commit.hash.substring(0, 7))} - ${commit.message}`);
        console.log(`   ${chalk.gray(date)} by ${commit.author_name}`);
      });
    } catch (error) {
      console.error(chalk.red(`✗ Failed to get commit history: ${error}`));
      throw error;
    }
  }
}
