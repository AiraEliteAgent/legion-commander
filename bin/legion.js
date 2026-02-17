#!/usr/bin/env node

const { Command } = require('commander');
const chalk = require('chalk');
const LegionCore = require('../src/LegionCore');

const program = new Command();
const legion = new LegionCore();

program
  .name('legion')
  .description('Command your agent legion')
  .version('1.0.0');

// Spawn command
program
  .command('spawn <type>')
  .description('Spawn a new agent')
  .option('-n, --name <name>', 'Agent name')
  .option('-c, --count <count>', 'Number of agents to spawn', '1')
  .action(async (type, options) => {
    try {
      const count = parseInt(options.count);
      console.log(chalk.blue(`⚔️  Spawning ${count} ${type}(s)...`));
      
      for (let i = 0; i < count; i++) {
        const agentName = options.name || `${type}-${Date.now()}-${i}`;
        const agent = await legion.spawn(type, agentName);
        console.log(chalk.green(`✅ Spawned: ${agent.name}`));
        console.log(chalk.gray(`   Session: ${agent.sessionKey}`));
      }
    } catch (error) {
      console.error(chalk.red(`❌ Failed to spawn: ${error.message}`));
      process.exit(1);
    }
  });

// Equip command
program
  .command('equip <agent> <skill>')
  .description('Equip a skill to an agent')
  .option('-v, --version <version>', 'Skill version', 'latest')
  .action(async (agentName, skillName, options) => {
    try {
      console.log(chalk.blue(`📦 Equipping ${skillName} to ${agentName}...`));
      await legion.equip(agentName, skillName, options.version);
      console.log(chalk.green(`✅ Equipped ${skillName}`));
    } catch (error) {
      console.error(chalk.red(`❌ Failed to equip: ${error.message}`));
    }
  });

// Assign command
program
  .command('assign <agent> <task>')
  .description('Assign a task to an agent')
  .option('-p, --priority <priority>', 'Task priority', 'normal')
  .option('-t, --timeout <timeout>', 'Timeout in minutes', '30')
  .option('-d, --detach', 'Run in background', false)
  .action(async (agentName, taskDescription, options) => {
    try {
      console.log(chalk.blue(`🎯 Assigning task to ${agentName}...`));
      const task = await legion.assign(agentName, taskDescription, {
        priority: options.priority,
        timeout: parseInt(options.timeout) * 60 * 1000,
        detach: options.detach
      });
      console.log(chalk.green(`✅ Task assigned: ${task.id}`));
      if (!options.detach) {
        console.log(chalk.gray('   Waiting for completion...'));
        const result = await legion.waitForTask(task.id);
        console.log(chalk.green(`✅ Task completed!`));
        console.log(result);
      }
    } catch (error) {
      console.error(chalk.red(`❌ Task failed: ${error.message}`));
    }
  });

// Mission command (high-level)
program
  .command('mission <name>')
  .description('Execute a mission with multiple agents')
  .option('-a, --agents <count>', 'Number of agents', '3')
  .option('-t, --type <type>', 'Agent type', 'sniper')
  .option('--auto', 'Auto-assign tasks based on mission type', false)
  .action(async (missionName, options) => {
    try {
      const config = {
        agentCount: parseInt(options.agents),
        agentType: options.type,
        autoAssign: options.auto
      };
      
      console.log(chalk.blue(`🚀 Starting mission: ${missionName}`));
      console.log(chalk.gray(`   Agents: ${config.agentCount} x ${config.agentType}`));
      
      const result = await legion.executeMission(missionName, config);
      
      console.log(chalk.green(`✅ Mission completed!`));
      console.log(chalk.gray(`   Duration: ${result.duration}ms`));
      console.log(chalk.gray(`   Results: ${result.results.length}`));
    } catch (error) {
      console.error(chalk.red(`❌ Mission failed: ${error.message}`));
    }
  });

// Status command
program
  .command('status')
  .description('Show legion status')
  .option('-w, --watch', 'Watch mode', false)
  .action(async (options) => {
    try {
      if (options.watch) {
        console.log(chalk.blue('👁️  Watching legion status (Ctrl+C to exit)...'));
        setInterval(async () => {
          console.clear();
          await showStatus();
        }, 5000);
      } else {
        await showStatus();
      }
    } catch (error) {
      console.error(chalk.red(`❌ Error: ${error.message}`));
    }
  });

async function showStatus() {
  const agents = await legion.listAgents();
  
  console.log(chalk.bold('\n⚔️  LEGION STATUS\n'));
  
  if (agents.length === 0) {
    console.log(chalk.gray('No active agents'));
    return;
  }
  
  const tableData = agents.map(agent => ({
    Name: agent.name,
    Type: agent.type,
    Status: agent.status === 'running' ? chalk.green('🟢 Running') : 
            agent.status === 'idle' ? chalk.yellow('🟡 Idle') :
            chalk.red('🔴 Failed'),
    Task: agent.currentTask || '-',
    Uptime: agent.uptime
  }));
  
  console.table(tableData);
  console.log(chalk.gray(`\nTotal: ${agents.length} agents`));
}

// Heal command
program
  .command('heal <agent>')
  .description('Restart a failed agent')
  .action(async (agentName) => {
    try {
      console.log(chalk.blue(`🏥 Healing ${agentName}...`));
      await legion.heal(agentName);
      console.log(chalk.green(`✅ ${agentName} healed and restarted`));
    } catch (error) {
      console.error(chalk.red(`❌ Failed to heal: ${error.message}`));
    }
  });

// Kill command
program
  .command('kill <agent>')
  .description('Terminate an agent')
  .option('-f, --force', 'Force kill without saving state', false)
  .action(async (agentName, options) => {
    try {
      console.log(chalk.yellow(`💀 Killing ${agentName}...`));
      await legion.kill(agentName, { force: options.force });
      console.log(chalk.green(`✅ ${agentName} terminated`));
    } catch (error) {
      console.error(chalk.red(`❌ Failed to kill: ${error.message}`));
    }
  });

// List command
program
  .command('list')
  .alias('ls')
  .description('List all agents')
  .option('-t, --type <type>', 'Filter by type')
  .action(async (options) => {
    try {
      const agents = await legion.listAgents(options.type);
      console.log(chalk.bold(`\n📋 AGENTS (${agents.length})\n`));
      agents.forEach(agent => {
        console.log(`${chalk.cyan(agent.name)} ${chalk.gray(`(${agent.type})`)}`);
        console.log(`   Status: ${agent.status}`);
        console.log(`   Skills: ${agent.skills?.join(', ') || 'None'}`);
        console.log();
      });
    } catch (error) {
      console.error(chalk.red(`❌ Error: ${error.message}`));
    }
  });

program.parse();
