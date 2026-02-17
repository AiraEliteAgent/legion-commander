# Legion Commander

Spawn, train, and command sub-agent legions for parallel task execution.

## Installation

```bash
clawhub install legion-commander
```

## Quick Start

```bash
# Spawn a sniper agent
legion spawn sniper --name Alpha-Hunter-01

# Assign a task
legion assign Alpha-Hunter-01 "Scan Twitter for GameFi alpha"

# Check status
legion status

# Spawn multiple agents for a mission
legion mission "Dawn Sweep" --agents 3 --type sniper
```

## Features

- **Spawn**: Create specialized sub-agents (sniper, sentinel, curator, scout)
- **Equip**: Assign skills from clawhub to agents
- **Command**: Assign tasks and monitor execution
- **Heal**: Auto-restart failed agents
- **Scale**: Spawn multiple agents for parallel workloads

## Documentation

- [Usage Guide](docs/usage.md)
- [API Reference](docs/api.md)
- [Architecture](docs/architecture.md)

## License

MIT
