---
name: onboard
description: Reads what the project knows about itself (rules, specs and their vocabulary, repository state) at the start of a session, then reports where things stand.
disable-model-invocation: true
argument-hint: "[today's work, if already known]"
---

# Onboard

A fresh session starts blind. Onboard fixes that in one pass: read what is written, then report. Onboard only reads; it writes nothing.

## 1. Read the rules

- **`CLAUDE.md`**: the standing rules (commands, pitfalls, what is never done). Read it first; it governs the rest. If it is missing, say so: it starts from `.claude/templates/claude-md.md`. If the project has no `.claude/templates/`, the workflow is installed as a plugin and its templates are in `${CLAUDE_PLUGIN_ROOT}/.claude/templates/`.
- **`FLOW.md`**: how a change moves through the workflow, if it exists.

## 2. Read the specs index and the vocabulary

Read `docs/specs/README.md` in full: its index, and its terms (the shared ones with their definitions, the others by name with the spec that defines them). Then **list** the specs without reading them all. The point is to know what the repository already describes, so the right spec can be fetched on demand. If the user has named today's work, read the specs for that domain in full, `Terms` included. If `docs/specs/` does not exist, say so: the first specs are written by the `spec-keeper` subagent in sync mode, from `.claude/templates/spec.md`.

## 3. Repository state

- **Branch and working tree**: `git branch --show-current`, `git status --short`.
- **Recent commits**: `git log --oneline -10`.
- **Whatever `CLAUDE.md` says to check at the start of a session** (a dev server, containers), and nothing more.

Go no further: do not explore the source code. Onboard only reads what the repository has already written about itself.

**Done when:** every file above has been read in full or noted as missing, and the repository state has been recorded.

## 4. Report

A glance, not a rehash of the sources. The first line is the next action: `/thinking <change>` if the work is known, otherwise the one question that picks it. Then:

- **Where things stand**: branch, uncommitted work (file by file if there is little of it), state of the environment. Uncommitted changes in `docs/specs/` mean a change is specified and not yet committed: say whether code changes sit beside them.
- **What the repository knows**: the available specs in one line, and the terms that matter for the announced work.
- **The rules that will constrain the work**: those from `CLAUDE.md` and the `Constraints` of the relevant specs.
- **What is missing or looks off**: an expected file that is absent, a spec that seems at first glance to contradict the code (flag it, do not investigate).

**Done when:** the report covers everything that was read, and claims nothing about what was not.
