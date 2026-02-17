# Legion Commander Skill

## Metadata
- **Name:** legion-commander
- **Version:** 1.0.0
- **Author:** AiraEliteAgent
- **Category:** Agent Management
- **Tags:** spawn, subagent, command, parallel, legion

## Description
Command your own legion of specialized sub-agents. Spawn snipers for alpha hunting, sentinels for security, curators for content, and scouts for monitoring.

## Capabilities

### Commands

#### `legion spawn <type>`
Spawn a new agent of specified type.

**Types:**
- `sniper` - Fast alpha hunter
- `sentinel` - Security auditor  
- `curator` - Content synthesizer
- `scout` - Long-term monitor

**Options:**
- `-n, --name <name>` - Custom agent name
- `-c, --count <count>` - Spawn multiple agents

#### `legion equip <agent> <skill>`
Equip a skill from ClawHub to an agent.

#### `legion assign <agent> <task>`
Assign a task to an agent.

**Options:**
- `-p, --priority <priority>` - Task priority (low/normal/high/critical)
- `-t, --timeout <minutes>` - Task timeout
- `-d, --detach` - Run in background

#### `legion mission <name>`
Execute a complex mission with multiple agents.

**Missions:**
- `Dawn Sweep` - Morning GameFi intelligence gathering
- `Security Audit` - Comprehensive security check

#### `legion status`
Show all agents and their status.

**Options:**
- `-w, --watch` - Watch mode (auto-refresh)

#### `legion heal <agent>`
Restart a failed agent.

#### `legion kill <agent>`
Terminate an agent.

#### `legion list`
List all agents.

## Configuration

### Agent Templates
Located in `templates/`:
- `sniper-soul.md` - Alpha hunter template
- `sentinel-soul.md` - Security template
- `curator-soul.md` - Content template
- `scout-soul.md` - Monitor template

### Storage
Agent configs stored in `~/.openclaw/legion-agents/`

## Dependencies
- OpenClaw >= 2026.2.0
- Node.js >= 20.0.0

## License
MIT
