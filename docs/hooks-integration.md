# Hooks Integration

The extension can consume agent lifecycle events from a newline-delimited JSON
file. Configure Cursor hooks to append events to the file configured by
`minigames.hooksEventSourcePath` (default: `.cursor/minigames-events.log`).

## Event Format

Each line must be valid JSON with an `event` field:

```json
{"event":"sessionStart"}
{"event":"subagentStart"}
{"event":"subagentStop"}
{"event":"sessionEnd"}
```

Supported events:

- `sessionStart`
- `sessionEnd`
- `subagentStart`
- `subagentStop`
- `stop`

## Lifecycle Source

- `minigames.lifecycleSource = hooks` uses file-based event ingestion.
  The extension activates on startup (`onStartupFinished`), so hooks mode works without first running a command.
- `minigames.lifecycleSource = manual` disables hooks and uses command-based control:
  - `Mini-Games: Set Agent Running (Manual)`
  - `Mini-Games: Set Agent Finished (Manual)`
  - `Mini-Games: Set Agent Unknown (Manual)`

