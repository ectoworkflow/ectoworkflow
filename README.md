<div align="center">

<img src="docs/assets/ectoworkflow.png" alt="ectoworkflow" width="420">

A spec-driven workflow for Claude Code: the specs are written before the code, and the code is checked against them before each commit.

</div>

## Why specs first

Claude Code can write a feature faster than you can read it. If the request was vague, you find out what Claude understood by reading the diff, once the code exists.

With spec-driven development, that discussion happens first. You agree on the behaviour in a short Markdown file, Claude writes the code to match it, and a separate agent compares the two. The spec is committed with the code, so the next session can read what the project is supposed to do.

## Flow

<img src="docs/assets/flow.png" alt="Diagram of the workflow. /onboard leads to /thinking, where spec-keeper writes docs/specs/, three Goldfish review the draft and humanizer polishes the specs. You approve the specs, the code is implemented against them, and spec-verifier compares the two. You decide what to fix, which leads back to the code. verify-gate lets the commit through only after a Conforms, and code and specs go into git together." width="100%">

## How it works

1. **`/onboard`** reads the project's rules, its specs and the state of the repository, then reports where things stand.
2. **`/thinking <change>`** asks you about the decisions that matter and has the `spec-keeper` subagent write the target behaviour in `docs/specs/`. Three subagents that have not seen the conversation then review the specs and the plan.
3. **You approve the specs**, and Claude writes the code.
4. **`spec-verifier`** checks the code against each rule that changed. You decide what to fix.
5. **The commit** goes through once the verdict is `Conforms`.

Two Claude Code hooks back this up. One reminds Claude when code changed and the specs did not. The other refuses a commit of behaviour changes that has not been verified. They catch oversights and can be bypassed on purpose: [FLOW.md](FLOW.md) says what they do and do not cover.

## Install

You need git and Node.js, and your project must be a git repository.

### As a plugin

From your project's root:

```
claude plugin marketplace add ectoworkflow/ectoworkflow
claude plugin install ectoworkflow@ectoworkflow --scope project
```

Keep `--scope project`: without it, the hooks run in all your projects.

Plugin commands carry the plugin's name: `/ectoworkflow:onboard` and `/ectoworkflow:thinking`. To also get the short, action-first answers of the `ecto` style, pick it in `/config` under **Output style**.

### By copy

Choose this to adapt the workflow to your project, for example to change which files need a spec (`NOT_BEHAVIOUR` in `.claude/hooks/lib.mjs`). Do not combine it with the plugin, or the hooks run twice.

1. Copy `.claude/` and `FLOW.md` to the project root, without `.claude/settings.local.json`. If you already have a `.claude/settings.json`, merge the `outputStyle` and `hooks` keys into it.
2. Copy `.claude/templates/claude-md.md` to `CLAUDE.md` and fill it in. If you already have a `CLAUDE.md`, add the `Commands` table to it: `spec-verifier` only runs the commands marked side-effect free.

### First session

Start a new Claude Code session and run `/onboard`. If the project already has code, ask Claude to run `spec-keeper` in sync mode to write the first specs.

## Credits

- The three-agent review follows the [Elephant and Goldfish](https://github.com/google/elephant-goldfish-model) model.
- The `humanizer` subagent contains [blader/humanizer](https://github.com/blader/humanizer) (MIT).
- The `ecto` output style is adapted from [ayghri/i-have-adhd](https://github.com/ayghri/i-have-adhd) (MIT).

## License

[MIT](LICENSE)
