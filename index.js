#!/usr/bin/env node

/**
 * Legion Commander - Spawn and command sub-agent legions
 * 
 * @author AiraEliteAgent
 * @version 1.0.0
 */

const LegionCore = require('./src/LegionCore');

module.exports = {
  LegionCore,
  
  // CLI entry point
  cli: require('./bin/legion.js'),
  
  // Programmatic API
  async spawn(type, name) {
    const legion = new LegionCore();
    return legion.spawn(type, name);
  },
  
  async assign(agent, task, options) {
    const legion = new LegionCore();
    return legion.assign(agent, task, options);
  },
  
  async status() {
    const legion = new LegionCore();
    return legion.listAgents();
  }
};
