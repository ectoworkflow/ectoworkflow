// The gate around spec-verifier. Three entry points:
//
//   node verify-gate.mjs record <conforms|fails>
//     Run by spec-verifier as its last action. Stores the verdict with a fingerprint of the
//     working tree, and opens an exchange: until the user's next message, no file is edited
//     and nothing is committed.
//
//   UserPromptSubmit hook: the user has answered, the exchange closes.
//
//   PreToolUse hook (Edit, Write, MultiEdit, NotebookEdit, Bash, PowerShell): blocks edits during the
//   exchange, and blocks any git commit of behaviour changes unless the last verdict was
//   "conforms" on exactly the current working tree.
//
// The gate prevents oversights; it does not stop a deliberate bypass. A shell command that
// writes a file (`echo ... > app.js`) passes during the exchange, and so does a commit made
// through a git alias or a script.
//
// A block exits with code 2: the tool call is cancelled and stderr goes back to Claude.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { changedPaths, fingerprint, isBehaviour, readPayload, statePath } from "./lib.mjs"

const VERDICT = statePath("verdict")
const EXCHANGE = statePath("exchange")

// `git commit` with any global options before the subcommand (-C path, -c key=value, --no-pager).
const VALUE = String.raw`(?:"[^"]*"|'[^']*'|[^\s"'])+`
const OPTION = String.raw`(?:(?:-[Cc]|--git-dir|--work-tree|--namespace|--config-env)\s+${VALUE}|(?!-[Cc]\s)--?[\w-]+(?:=${VALUE})?)`
const COMMIT = new RegExp(String.raw`(?:^|[\s;&|({"'\\/])git(?:\.exe)?["']?(?:\s+${OPTION})*\s+commit(?![\w-])`)

function block(message) {
  process.stderr.write(message)
  process.exit(2)
}

if (process.argv[2] === "record") {
  const verdict = process.argv[3]
  if (!["conforms", "fails"].includes(verdict)) {
    console.error("usage: node verify-gate.mjs record <conforms|fails>")
    process.exit(1)
  }
  writeFileSync(VERDICT, JSON.stringify({ verdict, fingerprint: fingerprint() }))
  writeFileSync(EXCHANGE, verdict)
  console.log(
    `Recorded "${verdict}". Until the user's next message, file edits and commits are blocked: ` +
      "the main session must present the verdict and every finding, then end its turn.",
  )
  process.exit(0)
}

const payload = await readPayload()

if (payload.hook_event_name === "UserPromptSubmit") {
  rmSync(EXCHANGE, { force: true })
  process.exit(0)
}

if (payload.hook_event_name !== "PreToolUse") process.exit(0)

const tool = payload.tool_name
const command = ["Bash", "PowerShell"].includes(tool) ? String(payload.tool_input?.command ?? "") : ""
const isCommit = COMMIT.test(command)
const isEdit = ["Edit", "Write", "MultiEdit", "NotebookEdit"].includes(tool)

if (!isEdit && !isCommit) process.exit(0)

if (existsSync(EXCHANGE)) {
  block(
    "spec-verifier has just reported. Present its verdict and every finding to the user, each " +
      "with your recommendation, then end your turn. No file is edited and nothing is committed " +
      "until the user answers.",
  )
}

if (!isCommit) process.exit(0)

let behaviour
try {
  behaviour = changedPaths().filter(isBehaviour)
} catch {
  process.exit(0)
}
if (behaviour.length === 0) process.exit(0)

const recorded = existsSync(VERDICT) ? JSON.parse(readFileSync(VERDICT, "utf8")) : null
if (!recorded) {
  block("No spec-verifier verdict for these changes. Run the spec-verifier subagent before committing.")
}
if (recorded.verdict !== "conforms") {
  block("The last spec-verifier verdict was not \"Conforms\". Fix the findings the user accepted, then run spec-verifier again.")
}
if (recorded.fingerprint !== fingerprint()) {
  block("The working tree changed since spec-verifier said \"Conforms\". Run it again before committing.")
}
