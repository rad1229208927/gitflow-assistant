import simpleGit, { SimpleGit } from 'simple-git';
import chalk from 'chalk';
import { execSync } from 'child_process';

export type VersionLevel = 'major' | 'minor' | 'patch' | 'prerelease';

export class VersionManager {
  private git: SimpleGit;

  constructor(repoPath: string = process.cwd()) {
    this.git = simpleGit(repoPath);
  }

  /**
   * Get current version from package.json
   */
  getCurrentVersion(): string {
    try {
      const fs = require('fs');
      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf-8'));
      return packageJson.version || '0.0.0';
    } catch (error) {
      console.error(chalk.red(`✗ Failed to read version: ${error}`));
      return '0.0.0';
    }
  }

  /**
   * Parse semver version
   */
  private parseVersion(version: string): { major: number; minor: number; patch: number; prerelease?: string } {
    const match = version.match(/^v?(\d+)\.(\d+)\.(\d+)(?:-(.+))?$/);
    if (!match) {
      return { major: 0, minor: 0, patch: 0 };
    }
    return {
      major: parseInt(match[1]),
      minor: parseInt(match[2]),
      patch: parseInt(match[3]),
      prerelease: match[4]
    };
  }

  /**
   * Bump version
   */
  bumpVersion(level: VersionLevel, prereleaseId?: string): string {
    try {
      const current = this.getCurrentVersion();
      const parsed = this.parseVersion(current);
      let newVersion: string;

      switch (level) {
        case 'major':
          newVersion = `${parsed.major + 1}.0.0`;
          break;
        case 'minor':
          newVersion = `${parsed.major}.${parsed.minor + 1}.0`;
          break;
        case 'patch':
          newVersion = `${parsed.major}.${parsed.minor}.${parsed.patch + 1}`;
          break;
        case 'prerelease':
          const preNum = parsed.prerelease ? 
            parseInt(parsed.prerelease.replace(/^[a-z]+\.?/, '')) || 0 : 0;
          const preType = prereleaseId || 'beta';
          newVersion = `${parsed.major}.${parsed.minor}.${parsed.patch}-${preType}.${preNum + 1}`;
          break;
        default:
          newVersion = current;
      }

      console.log(chalk.green(`✓ Version bumped: ${chalk.cyan(current)} → ${chalk.cyan(newVersion)}`));
      return newVersion;
    } catch (error) {
      console.error(chalk.red(`✗ Failed to bump version: ${error}`));
      throw error;
    }
  }

  /**
   * Update version in package.json
   */
  updatePackageVersion(newVersion: string): void {
    try {
      const fs = require('fs');
      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf-8'));
      packageJson.version = newVersion;
      fs.writeFileSync('package.json', JSON.stringify(packageJson, null, 2) + '\n');
      console.log(chalk.green('✓ Updated package.json'));
    } catch (error) {
      console.error(chalk.red(`✗ Failed to update package.json: ${error}`));
      throw error;
    }
  }

  /**
   * Create a git tag
   */
  async createTag(version: string, message?: string): Promise<void> {
    try {
      const tagName = `v${version}`;
      const tagMessage = message || `Release version ${version}`;
      
      await this.git.addTag(tagName);
      console.log(chalk.green(`✓ Created tag ${chalk.cyan(tagName)}`));
    } catch (error) {
      console.error(chalk.red(`✗ Failed to create tag: ${error}`));
      throw error;
    }
  }

  /**
   * List all tags
   */
  async listTags(): Promise<void> {
    try {
      const tags = await this.git.tags();
      
      console.log(chalk.cyan('\n📋 Git Tags:\n'));
      
      if (tags.all.length === 0) {
        console.log(chalk.gray('  No tags found'));
        return;
      }

      tags.all.forEach((tag, index) => {
        console.log(`  ${index + 1}. ${chalk.cyan(tag)}`);
      });
    } catch (error) {
      console.error(chalk.red(`✗ Failed to list tags: ${error}`));
      throw error;
    }
  }

  /**
   * Delete a tag
   */
  async deleteTag(tagName: string, remote: boolean = false): Promise<void> {
    try {
      const tag = tagName.startsWith('v') ? tagName : `v${tagName}`;
      
      // Delete local tag using raw git command
      await this.git.raw(['tag', '-d', tag]);
      console.log(chalk.green(`✓ Deleted local tag ${chalk.cyan(tag)}`));

      if (remote) {
        const remotes = await this.git.getRemotes();
        if (remotes.length > 0) {
          await this.git.push(['--delete', 'origin', tag]);
          console.log(chalk.green(`✓ Deleted remote tag ${chalk.cyan(tag)}`));
        }
      }
    } catch (error) {
      console.error(chalk.red(`✗ Failed to delete tag: ${error}`));
      throw error;
    }
  }

  /**
   * Push tags to remote
   */
  async pushTags(remote: string = 'origin'): Promise<void> {
    try {
      await this.git.pushTags(remote);
      console.log(chalk.green(`✓ Pushed all tags to ${chalk.cyan(remote)}`));
    } catch (error) {
      console.error(chalk.red(`✗ Failed to push tags: ${error}`));
      throw error;
    }
  }

  /**
   * Full release workflow
   */
  async release(level: VersionLevel, message?: string, push: boolean = true): Promise<string> {
    try {
      console.log(chalk.cyan('\n🚀 Starting release process...\n'));

      // Bump version
      const newVersion = this.bumpVersion(level);
      
      // Update package.json
      this.updatePackageVersion(newVersion);
      
      // Commit version change
      await this.git.add('package.json');
      await this.git.commit(`chore: release version ${newVersion}`);
      
      // Create tag
      await this.createTag(newVersion, message);
      
      // Push to remote
      if (push) {
        await this.git.push();
        await this.git.pushTags();
        console.log(chalk.green('✓ Pushed to remote'));
      }

      console.log(chalk.green(`\n🎉 Release ${chalk.cyan('v' + newVersion)} completed!\n`));
      return newVersion;
    } catch (error) {
      console.error(chalk.red(`✗ Release failed: ${error}`));
      throw error;
    }
  }
}
