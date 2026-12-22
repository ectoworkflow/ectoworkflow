# How a change moves through the workflow

1. **Start the session**: `/onboard` reads the rules, the specs index and the repository state, then reports where things stand.
2. **Specify**: `/thinking <change>` settles the decisions with you, has `spec-keeper` write the target behaviour in `docs/specs/`, and has three agents without context review the specs and the plan. It stops before any code.
3. **Approve**: read the specs with `git diff HEAD -- docs/specs/`, then say *implement*.
4. **Implement**: the code changes until it does what the specs say. If a rule turns out to be wrong, you decide what replaces it.
5. **Verify**: `spec-verifier` checks the code against each changed rule. Claude presents the findings and waits for your answer. Any fix means another verification.
6. **Commit**: code and specs together, after a `Conforms`.

A change that does not alter behaviour (refactor, comment, formatting) skips steps 2 and 3. It still needs a `Conforms` before the commit.

## What the hooks enforce

- **End of turn** (`spec-check.mjs`): if behaviour files changed and `docs/specs/` did not, Claude has to deal with it before stopping. The reminder comes once for a given set of changes.
- **After a verdict** (`verify-gate.mjs`): the edit tools and commits are blocked until your next message.
- **Commit** (`verify-gate.mjs`): a commit of behaviour changes is refused unless the last verdict is `Conforms` and no file has changed since. `git add` does not count as a change.

The hooks prevent oversights. They do not stop a deliberate bypass: a shell command can still write a file while Claude waits for your answer, and a commit made through a git alias or a script is not recognised. Commits you make in your own terminal are not checked.

Every path counts as behaviour except those in `NOT_BEHAVIOUR`, in `.claude/hooks/lib.mjs`.
