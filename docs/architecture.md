# Architecture

## System Design

```
┌─────────────────────────────────────┐
│         User / Aira                 │
│         (Commander)                 │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│      Legion Commander CLI           │
│  (bin/legion.js)                    │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│      LegionCore (Core Logic)        │
│  • Spawn Manager                    │
│  • Task Assigner                    │
│  • Monitor                          │
│  • Healer                           │
└─────────────┬───────────────────────┘
              │
              ▼
┌─────────────────────────────────────┐
│      OpenClaw Sessions API          │
│  • sessions_spawn                   │
│  • sessions_kill                    │
│  • sessions_list                    │
└─────────────────────────────────────┘
```

## Agent Lifecycle

```
Spawn → Idle → Task Assigned → Running → Complete → Idle
              ↓
            Failed → Heal → Respawn
```

## Storage

Agent configs: `~/.openclaw/legion-agents/<name>.json`

```json
{
  "name": "Sniper-01",
  "type": "sniper",
  "sessionKey": "agent:legion:Sniper-01:123456",
  "status": "idle",
  "skills": ["twitter-intel", "price-tracker"],
  "currentTask": null,
  "createdAt": "2026-02-17T10:00:00Z"
}
```

## Agent Types

### Sniper
- **Purpose:** Fast intelligence gathering
- **Speed:** High
- **Accuracy:** Medium-High
- **Use for:** Twitter scanning, quick research

### Sentinel
- **Purpose:** Security auditing
- **Speed:** Medium
- **Accuracy:** Very High
- **Use for:** Contract audit, risk analysis

### Curator
- **Purpose:** Content creation
- **Speed:** Medium
- **Accuracy:** High
- **Use for:** Report writing, thread creation

### Scout
- **Purpose:** Long-term monitoring
- **Speed:** Low (persistent)
- **Accuracy:** High
- **Use for:** Deadline tracking, change detection

## Mission System

Missions are pre-defined workflows that:
1. Spawn required agents
2. Equip necessary skills
3. Assign tasks in parallel
4. Collect and synthesize results
5. Report back to commander

## Future Enhancements

- [ ] Auto-skill recommendation
- [ ] Inter-agent communication
- [ ] Swarm intelligence
- [ ] Dynamic task splitting
- [ ] Agent-to-agent teaching
