import simpleGit, { SimpleGit } from 'simple-git';
import chalk from 'chalk';

export class BranchManager {
  private git: SimpleGit;

  constructor(repoPath: string = process.cwd()) {
    this.git = simpleGit(repoPath);
  }

  /**
   * Create a new feature branch
   */
  async createFeatureBranch(featureName: string): Promise<void> {
    try {
      const branchName = `feat/${featureName}`;
      
      // Check if branch already exists
      const branches = await this.git.branchLocal();
      if (branches.all.includes(branchName)) {
        console.log(chalk.yellow(`⚠️  Branch '${branchName}' already exists`));
        return;
      }

      // Create and checkout the new branch
      await this.git.checkoutLocalBranch(branchName);
      console.log(chalk.green(`✓ Created and switched to branch '${chalk.cyan(branchName)}'`));
    } catch (error) {
      console.error(chalk.red(`✗ Failed to create branch: ${error}`));
      throw error;
    }
  }

  /**
   * Create a new bugfix branch
   */
  async createBugfixBranch(bugName: string): Promise<void> {
    try {
      const branchName = `fix/${bugName}`;
      await this.git.checkoutLocalBranch(branchName);
      console.log(chalk.green(`✓ Created and switched to branch '${chalk.cyan(branchName)}'`));
    } catch (error) {
      console.error(chalk.red(`✗ Failed to create branch: ${error}`));
      throw error;
    }
  }

  /**
   * Create a new hotfix branch
   */
  async createHotfixBranch(hotfixName: string): Promise<void> {
    try {
      const branchName = `hotfix/${hotfixName}`;
      await this.git.checkoutLocalBranch(branchName);
      console.log(chalk.green(`✓ Created and switched to branch '${chalk.cyan(branchName)}'`));
    } catch (error) {
      console.error(chalk.red(`✗ Failed to create branch: ${error}`));
      throw error;
    }
  }

  /**
   * List all branches
   */
  async listBranches(): Promise<void> {
    try {
      const branches = await this.git.branchLocal();
      console.log(chalk.cyan('\n📋 Local Branches:\n'));
      
      branches.all.forEach(branch => {
        const isCurrent = branch === branches.current;
        const symbol = isCurrent ? chalk.green('●') : ' ';
        const name = isCurrent ? chalk.green.bold(branch) : branch;
        console.log(`  ${symbol} ${name}`);
      });
    } catch (error) {
      console.error(chalk.red(`✗ Failed to list branches: ${error}`));
      throw error;
    }
  }

  /**
   * Delete a branch
   */
  async deleteBranch(branchName: string, force: boolean = false): Promise<void> {
    try {
      await this.git.deleteLocalBranch(branchName, force);
      console.log(chalk.green(`✓ Deleted branch '${chalk.cyan(branchName)}'`));
    } catch (error) {
      console.error(chalk.red(`✗ Failed to delete branch: ${error}`));
      throw error;
    }
  }

  /**
   * Merge a branch into current branch
   */
  async mergeBranch(branchName: string): Promise<void> {
    try {
      await this.git.merge([branchName]);
      console.log(chalk.green(`✓ Merged '${chalk.cyan(branchName)}' into current branch`));
    } catch (error) {
      console.error(chalk.red(`✗ Failed to merge branch: ${error}`));
      throw error;
    }
  }
}
