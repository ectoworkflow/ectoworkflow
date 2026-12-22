<!--
CLAUDE.md template. Copy to CLAUDE.md at the project root, fill it in, delete every comment.
Every agent of the workflow reads this file. Keep it short: only what the code does not show.
-->

# <Project>

<!-- One sentence: what the project is and who uses it. -->

## Commands

<!-- spec-verifier runs only the commands marked "yes": without one, it checks by reading alone.
"Side-effect free" means it writes nothing that matters, deploys nothing, and touches no shared
service or real data. Say what a "no" can break. -->

| Command | What it does | Side-effect free |
|---|---|---|
| `<test command>` | Runs the tests | yes |
| `<type-check command>` | Checks the types | yes |
| `<deploy command>` | Deploys to production | no: replaces the live version |

## Start of session

<!-- What /onboard must check: a dev server, containers. Delete the section if nothing. -->

- `<check>`: what to expect

## Pitfalls

<!-- What has already gone wrong, or surprises a newcomer. -->

- Pitfall.

## Never

- Forbidden action.
