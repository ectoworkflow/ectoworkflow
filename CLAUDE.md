# ectoworkflow

A spec-first workflow for Claude Code, made to be copied into other projects. Everything it installs lives in `.claude/`, plus `FLOW.md`.

## Commands

| Command | What it does | Side-effect free |
|---|---|---|
| `node --test .claude/hooks/hooks.test.mjs` | Tests the hooks in temporary repositories | yes |

## Pitfalls

- `.claude/` does not count as behaviour (`NOT_BEHAVIOUR` in `.claude/hooks/lib.mjs`), so the hooks do not guard changes to the workflow itself. Run the tests after touching a hook.
- The hooks use Node's standard library only: the projects that receive them may have no `package.json`.
- Shell tools are named in two places: the matcher in `.claude/settings.json` and `verify-gate.mjs`. Change both together.

## Never

- Never put a rule specific to one project in `.claude/`: it goes in that project's `CLAUDE.md`.
