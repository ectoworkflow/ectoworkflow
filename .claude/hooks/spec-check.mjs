// Stop hook: refuse to end a turn while behaviour files changed and docs/specs/ did not.
// The same changes are reported once: the reminder returns only when a behaviour file changes again.
// The second stop (stop_hook_active) always goes through, so the hook can never loop.
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { changedPaths, fingerprint, isBehaviour, readPayload, statePath } from "./lib.mjs"

const payload = await readPayload()
if (payload.stop_hook_active) process.exit(0)

let paths
try {
  paths = changedPaths()
} catch {
  process.exit(0)
}

const behaviour = paths.filter(isBehaviour)
const specsTouched = paths.some((path) => path.startsWith("docs/specs/"))

if (behaviour.length > 0 && !specsTouched) {
  const REPORTED = statePath("spec-check")
  const current = fingerprint(isBehaviour)
  if (existsSync(REPORTED) && readFileSync(REPORTED, "utf8") === current) process.exit(0)
  writeFileSync(REPORTED, current)
  console.log(
    JSON.stringify({
      decision: "block",
      reason:
        `Uncommitted behaviour files changed but docs/specs/ did not: ${behaviour.join(", ")}. ` +
        "Specs come before code here. If these changes alter what the project does, stop and ask " +
        "the user: either specify the change first (the thinking skill), or, if they accept the code " +
        "as it is, run the spec-keeper subagent in sync mode, then the humanizer subagent on the spec " +
        "files it lists. If nothing here alters behaviour (refactor, comment, formatting), say so in " +
        "one line instead.",
    }),
  )
}
