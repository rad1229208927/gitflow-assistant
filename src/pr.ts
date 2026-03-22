import simpleGit, { SimpleGit } from 'simple-git';
import chalk from 'chalk';
import { CommitManager } from './commit';

export interface PRInfo {
  title: string;
  description: string;
  branch: string;
  baseBranch: string;
  type: string;
  scope?: string;
  breakingChanges?: string[];
  relatedIssues?: string[];
}

export class PRManager {
  private git: SimpleGit;
  private commitManager: CommitManager;

  constructor(repoPath: string = process.cwd()) {
    this.git = simpleGit(repoPath);
    this.commitManager = new CommitManager(repoPath);
  }

  /**
   * Generate PR template from commits
   */
  async generatePRTemplate(
    branch: string,
    baseBranch: string = 'main'
  ): Promise<PRInfo> {
    try {
      // Get commits between branches
      const log = await this.git.log([`${baseBranch}..${branch}`]);
      
      if (log.all.length === 0) {
        console.log(chalk.yellow('⚠️  No new commits found'));
        return {
          title: 'WIP: Update',
          description: '',
          branch,
          baseBranch,
          type: 'chore'
        };
      }

      // Analyze commits
      const types = new Set<string>();
      const scopes = new Set<string>();
      const breakingChanges: string[] = [];
      const descriptions: string[] = [];

      log.all.forEach(commit => {
        const match = commit.message.match(/^(\w+)(\([^)]+\))?(!)?:\s*(.+)/);
        if (match) {
          types.add(match[1]);
          if (match[2]) scopes.add(match[2].replace(/[()]/g, ''));
          if (match[3]) breakingChanges.push(commit.message);
          descriptions.push(match[4]);
        } else {
          descriptions.push(commit.message);
        }
      });

      // Generate title
      const primaryType = Array.from(types)[0] || 'feat';
      const primaryScope = Array.from(scopes)[0];
      const title = `${primaryType}${primaryScope ? `(${primaryScope})` : ''}: ${descriptions[0]}`;

      // Generate description
      let description = `## 📝 Changes\n\n`;
      descriptions.forEach((desc, i) => {
        description += `- ${desc}\n`;
      });

      if (breakingChanges.length > 0) {
        description += `\n## ⚠️ Breaking Changes\n\n`;
        breakingChanges.forEach(change => {
          description += `- ${change}\n`;
        });
      }

      description += `\n## 🧪 Testing\n\n- [ ] Tests pass\n- [ ] Manual testing completed\n\n`;
      description += `## 📋 Checklist\n\n`;
      description += `- [ ] Code follows project guidelines\n`;
      description += `- [ ] Self-review completed\n`;
      description += `- [ ] Comments added where necessary\n`;

      const prInfo: PRInfo = {
        title,
        description,
        branch,
        baseBranch,
        type: primaryType,
        scope: primaryScope,
        breakingChanges: breakingChanges.length > 0 ? breakingChanges : undefined,
        relatedIssues: []
      };

      console.log(chalk.green('✓ Generated PR template'));
      return prInfo;
    } catch (error) {
      console.error(chalk.red(`✗ Failed to generate PR template: ${error}`));
      throw error;
    }
  }

  /**
   * Print PR template to console
   */
  printPRTemplate(prInfo: PRInfo): void {
    console.log(chalk.cyan('\n' + '='.repeat(60)));
    console.log(chalk.cyan('📋 PULL REQUEST TEMPLATE'));
    console.log(chalk.cyan('='.repeat(60) + '\n'));

    console.log(chalk.yellow('Title:'));
    console.log(chalk.white(prInfo.title));

    console.log(chalk.yellow('\nDescription:'));
    console.log(chalk.white(prInfo.description));

    console.log(chalk.yellow('\nBranch:'));
    console.log(chalk.white(`${prInfo.branch} → ${prInfo.baseBranch}`));

    console.log(chalk.cyan('\n' + '='.repeat(60)));
    console.log(chalk.gray('Copy the above to create your PR on GitHub\n'));
  }

  /**
   * Save PR template to file
   */
  async savePRTemplate(prInfo: PRInfo, filePath: string = '.github/PULL_REQUEST_TEMPLATE.md'): Promise<void> {
    try {
      const fs = await import('fs');
      const path = await import('path');
      
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const content = `---
title: "${prInfo.title}"
branch: "${prInfo.branch}"
base: "${prInfo.baseBranch}"
---

${prInfo.description}`;

      fs.writeFileSync(filePath, content);
      console.log(chalk.green(`✓ Saved PR template to ${chalk.cyan(filePath)}`));
    } catch (error) {
      console.error(chalk.red(`✗ Failed to save PR template: ${error}`));
      throw error;
    }
  }

  /**
   * Get GitHub PR URL
   */
  async getPRUrl(branch: string, baseBranch: string = 'main'): Promise<string> {
    try {
      const remotes = await this.git.getRemotes(true);
      const remote = remotes.find(r => r.name === 'origin');
      
      if (!remote) {
        throw new Error('No origin remote found');
      }

      // Parse remote URL
      let repoUrl = remote.refs.fetch || '';
      repoUrl = repoUrl.replace('.git', '');
      
      let githubUrl = '';
      if (repoUrl.includes('github.com')) {
        githubUrl = repoUrl.replace(/.*github\.com[:/]/, 'https://github.com/');
      }

      const prUrl = `${githubUrl}/compare/${baseBranch}...${branch}?expand=1`;
      console.log(chalk.green(`\n🔗 PR URL: ${chalk.cyan(prUrl)}`));
      return prUrl;
    } catch (error) {
      console.error(chalk.red(`✗ Failed to get PR URL: ${error}`));
      throw error;
    }
  }
}
