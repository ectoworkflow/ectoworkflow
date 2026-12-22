# ectoworkflow

A workflow for Claude Code in which the specs are written before the code, and the code is checked against them before each commit. [FLOW.md](FLOW.md) describes the steps and what the hooks enforce.

## Install in a project

You need git and Node.js, and the project must be a git repository.

1. Copy `.claude/` and `FLOW.md` to the project root. Leave out `.claude/settings.local.json`, which holds your personal permissions. If the project already has a `.claude/settings.json`, merge the `outputStyle` and `hooks` keys into it.
2. Copy `.claude/templates/claude-md.md` to `CLAUDE.md` and fill it in. If the project already has a `CLAUDE.md`, add the `Commands` table: `spec-verifier` runs only the commands marked side-effect free.
3. Adapt `NOT_BEHAVIOUR` in `.claude/hooks/lib.mjs`: the paths whose changes need no spec.
4. Start a new Claude Code session and run `/onboard`.
5. If the project already has code, ask Claude to run `spec-keeper` in sync mode to write the first specs.

## What is in `.claude/`

| Path | Role |
|---|---|
| `skills/onboard` | Reports the state of the project at the start of a session |
| `skills/thinking` | Turns an intended change into reviewed specs |
| `agents/spec-keeper.md` | Writes `docs/specs/` |
| `agents/spec-verifier.md` | Checks the code against the specs |
| `agents/humanizer.md` | Rewrites prose that sounds generated |
| `hooks/` | The end-of-turn reminder, the commit gate and their tests |
| `output-styles/ecto.md` | The style of Claude's answers, turned on in `settings.json` |
| `templates/` | Starting points for a spec, the specs index and `CLAUDE.md` |

## Test the hooks

```
node --test .claude/hooks/hooks.test.mjs
```
