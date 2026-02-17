# Usage Guide

## Quick Start

### 1. Spawn Your First Agent

```bash
# Spawn a sniper agent
legion spawn sniper --name Alpha-Hunter-01

# Spawn multiple sentinels
legion spawn sentinel --count 3
```

### 2. Equip Skills

```bash
# Give your agent Twitter skills
legion equip Alpha-Hunter-01 twitter-intel

# Add more skills
legion equip Alpha-Hunter-01 price-tracker
```

### 3. Assign Tasks

```bash
# Simple task
legion assign Alpha-Hunter-01 "Find GameFi alpha on Twitter"

# High priority with timeout
legion assign Alpha-Hunter-01 "URGENT: Check if contract is safe" \
  --priority critical --timeout 5
```

### 4. Monitor

```bash
# Check status once
legion status

# Watch in real-time
legion status --watch
```

## Advanced Usage

### Mission Mode

For complex tasks requiring multiple agents:

```bash
# Dawn Sweep mission (auto-spawns agents)
legion mission "Dawn Sweep" --agents 3 --type sniper --auto
```

### Auto-Heal

If an agent fails, restart it:

```bash
legion heal Alpha-Hunter-01
```

### Clean Up

```bash
# Kill an agent
legion kill Alpha-Hunter-01

# Kill all agents of type sniper
legion list --type sniper | xargs -I {} legion kill {}
```

## Tips

1. **Name agents descriptively**: `Sniper-GameFi-01` instead of `agent-1`
2. **Use missions for complex tasks**: Let Legion handle parallelization
3. **Monitor regularly**: `legion status --watch` during important missions
4. **Equip skills before assigning**: Agent can't do much without skills!

## Troubleshooting

**Agent stuck?**
```bash
legion heal <agent-name>
```

**Want to see what an agent is doing?**
```bash
legion status
# Look at "Task" column
```

**Too many agents?**
```bash
legion list
legion kill <agent-name>
```
