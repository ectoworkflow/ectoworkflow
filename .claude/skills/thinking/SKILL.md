---
name: thinking
description: Grills an idea or a planned change, writes the target behaviour into docs/specs/ before any code, then has three context-free agents review the specs and the plan. Use when the user is shaping a feature, a behaviour change or a design decision and it should be challenged before building; when they describe what they want to build or change, ask "what do you think of this approach", "is this a good idea" or "how should we do X", or want a plan grilled, stress-tested or reviewed; or before implementing anything that changes behaviour described in docs/specs/. Not for questions about existing code, typo-level edits, refactors with no behaviour change, or work whose specs were already approved.
argument-hint: "[the intended change, if the conversation has not already stated it]"
---

# Thinking

The spec comes first. `/thinking` turns an intended change into the specs the code will have to match, has them reviewed by three fresh pairs of eyes, and stops before any code is written. The method comes from the **Elephant and Goldfish** model ([google/elephant-goldfish-model](https://github.com/google/elephant-goldfish-model)): you are the _Elephant_, you hold the context of the project and the conversation, and you propose the work. The _Goldfish_ are fresh subagents with no history: they read only the specs, the plan and the repository, so they catch everything those assume without saying.

The user decides; you stress-test. Lead with what is weak, missing or risky, and state the trade-offs. No compliments, no apologies. Every message names the step you are on (`step 2 of 5: specs written`) and ends with the one thing the user has to do next.

Two things come out of `/thinking`: the **spec changes**, written in `docs/specs/` and left uncommitted, which become the contract once the user approves them; and a **plan**, a throwaway file in the scratchpad that says how the code will get there.

If the user did not type `/thinking` themselves, open with one line saying you are starting it and on what change, so they can stop you. Then carry on without waiting.

## 1. Frame

Establish the intended change: the argument, otherwise what the conversation has stated.

Run `git status --short docs/specs/`. If the specs already have uncommitted changes, say so and ask whether they belong to this change before going further: the review reads every uncommitted spec change as part of it.

Read what surrounds the change: the specs for the affected domains (`docs/specs/`), their `Terms`, `Constraints` and `Known limitations`, the shared terms in `docs/specs/README.md`, the rules in `CLAUDE.md`, and the affected code.

**Facts are your job**: establish the load-bearing facts before recommending anything, without asking the user for them. **Decisions are the user's**: grill them on the ones that change the work, one question at a time, each with your recommendation so that a "yes" accepts it, and follow each answer to the next decision it opens. A change that contradicts a spec is a decision: say so explicitly.

When a domain word turns out to be ambiguous, settle it against the code: decode what it already means here, don't decide what it should mean. Name the candidates so the user can point (*"an entry: is that a `Project`, an `Article` or a `Concept`?"*), and where two notions touch, invent the edge case that separates them. The settled term goes into the specs at step 2.

**Done when:** you can state the target behaviour rule by rule without leaving any decision open, and the user agrees on the substance.

## 2. Specify and plan

**The specs.** Launch the `spec-keeper` subagent in *specify* mode. Tell it the target behaviour, spec by spec and section by section in the outline of `.claude/templates/spec.md` (`Terms`, `Where it lives`, `Behaviour`, `Constraints`, `Known limitations`), plus any new or changed term and which spec or the index it belongs to. Write rules with concrete values, so that the code can later be checked against each one. Check its report against what was agreed.

**The plan.** Write `plan-<slug>.md` in the session scratchpad, with no implementation code:

- **The request**: what is wanted, criterion by criterion, and what stays out of scope.
- **The work**: every file to create, modify or delete (generated files and assets included), with what changes, and which spec rule it serves.
- **Verification**: the exact commands taken from `CLAUDE.md`, what to look for in their output, and what only CI or a deployment can verify.
- **Delivery**: how to split it into commits, if that is not obvious.

Write it for a reader who has seen none of the conversation: context that is not in it will not be reviewed.

**Done when:** the spec changes are in `docs/specs/`, the plan exists, and the user has the plan's full path and the list of spec files changed.

## 3. Three-agent review

Launch one fresh subagent per lens in [references/goldfish.md](references/goldfish.md), all in parallel with the Agent tool. Give each one only what that file prescribes: the plan's path and its lens. The Goldfish find the spec changes themselves, in the working tree. Never a summary of the conversation: the context missing from the specs and the plan is exactly what the review must expose. If no subagent tool is available, stop and say so: a review in this context is not a Goldfish review.

Merge the reports: remove duplicates, keep the originating lens, sort by severity (`Blocking`, `Major`, `Minor`).

**Done when:** all three lenses have reported and the merged list is ready.

## 4. Resolve

Present the findings numbered and grouped by severity, `Blocking` first, all of them. Each one leads with your recommendation in one line (accept and how to change the work, or reject and why), then the finding itself. Apply what the user accepts: spec changes through `spec-keeper` in *specify* mode, plan changes directly. If the work has changed shape, rerun the relevant lenses on the new version.

Then launch the `humanizer` subagent on every spec file changed, so the contract the user approves is the text that will be committed.

**Done when:** no `Blocking` finding is open, the user has ruled on every `Major` one, and the specs have been through humanizer.

## 5. Stop

Hand over the list of spec files changed (the user reads them with `git diff HEAD -- docs/specs/`), the plan's full path, the rejected findings with their reasons, and a size for the implementation in concrete units (files, rough time). End on the one line that moves forward: "Say *implement* to start." Then **stop**: implementation starts only on the user's explicit go-ahead, and that go-ahead approves the specs as written.

If the user drops the change instead, offer to restore `docs/specs/` with git, and do it only on their yes.

Once implementation starts, the specs are the contract:

- The code changes until it does what the specs say. A spec rule that turns out wrong or impossible is a decision for the user, not a silent edit: stop, ask, and change the spec through `spec-keeper` only on their answer.
- When the code is done, launch the `spec-verifier` subagent. When it returns, present its verdict and every finding to the user, grouped by verdict, each with your recommendation (fix the code for `Unimplemented` and `Contradicted`; specify or remove for `Unspecified`), and **end your turn**. A hook blocks file edits and commits until the user answers.
- Fix only what the user accepted, then run `spec-verifier` again. The loop is always: verifier, exchange with the user, fixes.
- A commit of behaviour changes goes through only after a `Conforms` on the exact current working tree: a hook refuses it otherwise, and any edit after the verdict means running the verifier again. Then propose the commit: code and specs together.
