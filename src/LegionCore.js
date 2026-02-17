const { sessions_spawn, sessions_list, sessions_kill } = require('../../sessions');
const fs = require('fs').promises;
const path = require('path');
const chalk = require('chalk');

class LegionCore {
  constructor() {
    this.agentsDir = path.join(process.env.HOME, '.openclaw', 'legion-agents');
    this.ensureDir();
  }

  async ensureDir() {
    try {
      await fs.mkdir(this.agentsDir, { recursive: true });
    } catch (error) {
      // Directory already exists
    }
  }

  /**
   * Spawn a new agent
   * @param {string} type - Agent type: sniper, sentinel, curator, scout
   * @param {string} name - Agent name
   * @returns {Promise<Object>} Agent info
   */
  async spawn(type, name) {
    const validTypes = ['sniper', 'sentinel', 'curator', 'scout'];
    
    if (!validTypes.includes(type)) {
      throw new Error(`Invalid agent type. Choose from: ${validTypes.join(', ')}`);
    }

    // Load template for agent type
    const template = await this.loadTemplate(type);
    
    // Create agent config
    const agentConfig = {
      name,
      type,
      createdAt: new Date().toISOString(),
      skills: [],
      status: 'spawning',
      template: template.name
    };

    // Spawn the agent session
    const sessionKey = await this.createAgentSession(name, template);
    
    agentConfig.sessionKey = sessionKey;
    agentConfig.status = 'idle';
    
    // Save agent config
    await this.saveAgentConfig(name, agentConfig);
    
    return agentConfig;
  }

  /**
   * Load agent template
   */
  async loadTemplate(type) {
    const templatesDir = path.join(__dirname, '..', 'templates');
    const templatePath = path.join(templatesDir, `${type}-soul.md`);
    
    try {
      const content = await fs.readFile(templatePath, 'utf-8');
      return {
        name: type,
        content
      };
    } catch (error) {
      // Return default template if specific one not found
      return {
        name: 'default',
        content: `# ${type.toUpperCase()} Agent\n\nYou are a ${type} agent.`
      };
    }
  }

  /**
   * Create agent session via OpenClaw
   */
  async createAgentSession(name, template) {
    // This would integrate with OpenClaw's session spawning
    // For now, returning a mock session key
    const sessionKey = `agent:legion:${name}:${Date.now()}`;
    
    // In real implementation:
    // const result = await sessions_spawn({
    //   task: `Initialize ${name} with template`,
    //   agentId: 'main',
    //   label: name
    // });
    // return result.sessionKey;
    
    return sessionKey;
  }

  /**
   * Save agent configuration
   */
  async saveAgentConfig(name, config) {
    const configPath = path.join(this.agentsDir, `${name}.json`);
    await fs.writeFile(configPath, JSON.stringify(config, null, 2));
  }

  /**
   * Load agent configuration
   */
  async loadAgentConfig(name) {
    const configPath = path.join(this.agentsDir, `${name}.json`);
    const content = await fs.readFile(configPath, 'utf-8');
    return JSON.parse(content);
  }

  /**
   * Equip a skill to an agent
   */
  async equip(agentName, skillName, version = 'latest') {
    const agent = await this.loadAgentConfig(agentName);
    
    // Check if skill already equipped
    if (agent.skills.find(s => s.name === skillName)) {
      throw new Error(`Skill ${skillName} already equipped`);
    }
    
    // Add skill
    agent.skills.push({
      name: skillName,
      version,
      equippedAt: new Date().toISOString()
    });
    
    await this.saveAgentConfig(agentName, agent);
    
    // Notify agent about new skill (in real implementation)
    // await this.notifyAgent(agent, `SKILL_EQUIPPED:${skillName}`);
  }

  /**
   * Assign task to agent
   */
  async assign(agentName, taskDescription, options = {}) {
    const agent = await this.loadAgentConfig(agentName);
    
    if (agent.status === 'running') {
      throw new Error(`Agent ${agentName} is already running a task`);
    }
    
    const task = {
      id: `task-${Date.now()}`,
      description: taskDescription,
      priority: options.priority || 'normal',
      timeout: options.timeout || 30 * 60 * 1000, // 30 min default
      assignedAt: new Date().toISOString(),
      status: 'assigned'
    };
    
    agent.currentTask = task;
    agent.status = 'running';
    await this.saveAgentConfig(agentName, agent);
    
    // Send task to agent session
    await this.sendTaskToAgent(agent, task);
    
    return task;
  }

  /**
   * Send task to agent
   */
  async sendTaskToAgent(agent, task) {
    // In real implementation:
    // await sessions_send({
    //   sessionKey: agent.sessionKey,
    //   message: `TASK: ${task.description}`
    // });
    
    console.log(chalk.gray(`   → Sent to ${agent.name}: ${task.description}`));
  }

  /**
   * Wait for task completion
   */
  async waitForTask(taskId) {
    // Poll for task completion
    const maxAttempts = 60; // 5 minutes with 5s interval
    
    for (let i = 0; i < maxAttempts; i++) {
      const agents = await this.listAgents();
      const agent = agents.find(a => a.currentTask?.id === taskId);
      
      if (!agent) {
        throw new Error('Task not found');
      }
      
      if (agent.status === 'idle') {
        // Task completed
        const result = agent.lastResult;
        agent.currentTask = null;
        await this.saveAgentConfig(agent.name, agent);
        return result;
      }
      
      if (agent.status === 'failed') {
        throw new Error(`Task failed: ${agent.lastError}`);
      }
      
      // Wait 5 seconds
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
    
    throw new Error('Task timeout');
  }

  /**
   * Execute a complex mission
   */
  async executeMission(missionName, config) {
    const startTime = Date.now();
    const results = [];
    
    console.log(chalk.blue(`🎯 Mission: ${missionName}`));
    
    // Spawn agents
    const agents = [];
    for (let i = 0; i < config.agentCount; i++) {
      const name = `${config.agentType}-${missionName}-${i}`;
      const agent = await this.spawn(config.agentType, name);
      agents.push(agent);
    }
    
    console.log(chalk.green(`✅ Spawned ${agents.length} agents`));
    
    // Auto-assign tasks if enabled
    if (config.autoAssign) {
      const tasks = this.generateMissionTasks(missionName, agents.length);
      
      for (let i = 0; i < agents.length; i++) {
        const task = await this.assign(agents[i].name, tasks[i], {
          priority: 'high',
          detach: true
        });
        results.push({ agent: agents[i].name, task });
      }
      
      // Wait for all tasks
      console.log(chalk.gray('   Waiting for all agents...'));
      await Promise.all(
        agents.map(agent => this.waitForTask(agent.currentTask.id))
      );
    }
    
    return {
      mission: missionName,
      duration: Date.now() - startTime,
      results
    };
  }

  /**
   * Generate tasks for a mission
   */
  generateMissionTasks(missionName, agentCount) {
    const missions = {
      'Dawn Sweep': [
        'Scan Twitter for GameFi alpha',
        'Scan RSS feeds for crypto news',
        'Analyze on-chain data',
        'Synthesize morning report',
        'Check Moltbook updates'
      ],
      'Security Audit': [
        'Check contract for vulnerabilities',
        'Analyze tokenomics',
        'Verify social media accounts',
        'Cross-reference with known scams'
      ]
    };
    
    const tasks = missions[missionName] || ['Generic analysis task'];
    
    // Distribute tasks among agents
    const distributed = [];
    for (let i = 0; i < agentCount; i++) {
      distributed.push(tasks[i % tasks.length]);
    }
    
    return distributed;
  }

  /**
   * List all agents
   */
  async listAgents(typeFilter = null) {
    const files = await fs.readdir(this.agentsDir);
    const configs = [];
    
    for (const file of files) {
      if (file.endsWith('.json')) {
        const config = await this.loadAgentConfig(file.replace('.json', ''));
        if (!typeFilter || config.type === typeFilter) {
          configs.push(config);
        }
      }
    }
    
    return configs;
  }

  /**
   * Heal (restart) a failed agent
   */
  async heal(agentName) {
    const agent = await this.loadAgentConfig(agentName);
    
    if (agent.status !== 'failed') {
      console.log(chalk.yellow(`   Agent ${agentName} is not failed, but healing anyway...`));
    }
    
    // Kill old session
    try {
      await sessions_kill(agent.sessionKey);
    } catch (error) {
      // Session might already be dead
    }
    
    // Respawn
    const template = await this.loadTemplate(agent.type);
    const newSessionKey = await this.createAgentSession(agent.name, template);
    
    agent.sessionKey = newSessionKey;
    agent.status = 'idle';
    agent.currentTask = null;
    agent.healCount = (agent.healCount || 0) + 1;
    agent.lastHealed = new Date().toISOString();
    
    await this.saveAgentConfig(agentName, agent);
    
    // Re-equip skills
    for (const skill of agent.skills) {
      await this.equip(agentName, skill.name, skill.version);
    }
  }

  /**
   * Kill an agent
   */
  async kill(agentName, options = {}) {
    const agent = await this.loadAgentConfig(agentName);
    
    if (!options.force) {
      // Save state before killing
      agent.lastState = {
        status: agent.status,
        currentTask: agent.currentTask,
        savedAt: new Date().toISOString()
      };
      await this.saveAgentConfig(agentName, agent);
    }
    
    // Kill session
    try {
      await sessions_kill(agent.sessionKey);
    } catch (error) {
      // Ignore errors
    }
    
    // Remove config
    const configPath = path.join(this.agentsDir, `${agentName}.json`);
    await fs.unlink(configPath);
  }
}

module.exports = LegionCore;
