# ectoworkflow

A spec-first workflow for Claude Code, installed in other projects as a plugin or by copy. Everything it installs lives in `.claude/`, plus `FLOW.md`. `.claude-plugin/` only points to those files.

## Commands

| Command | What it does | Side-effect free |
|---|---|---|
| `node --test .claude/hooks/hooks.test.mjs` | Tests the hooks in temporary repositories | yes |
| `claude plugin validate .` | Checks the plugin and marketplace manifests | yes |

## Pitfalls

- `.claude/` does not count as behaviour (`NOT_BEHAVIOUR` in `.claude/hooks/lib.mjs`), so the hooks do not guard changes to the workflow itself. Run the tests after touching a hook.
- The hooks use Node's standard library only: the projects that receive them may have no `package.json`.
- Hooks are declared twice: in `.claude/settings.json` (copy) and `.claude-plugin/plugin.json` (plugin). A test compares them. Shell tools are also named in `verify-gate.mjs`: change all three together.
- A new agent must be added to `agents` in `.claude-plugin/plugin.json`, which lists files one by one.

## Never

- Never put a rule specific to one project in `.claude/`: it goes in that project's `CLAUDE.md`.
