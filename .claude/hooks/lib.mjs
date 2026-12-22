// Shared by the workflow's hooks: what counts as behaviour, what changed, where state lives.
import { execSync } from "node:child_process"
import { createHash } from "node:crypto"
import { lstatSync, readFileSync, readlinkSync } from "node:fs"
import { join, resolve } from "node:path"

// Every changed path counts as behaviour except these. Adapt the list to the project.
export const NOT_BEHAVIOUR = [
  /^docs\//,
  /^\.claude(-plugin)?\//,
  /^(CLAUDE|FLOW|README)\.md$/,
  /^(\.gitignore|LICENSE)$/,
]

export const root = process.env.CLAUDE_PROJECT_DIR || process.cwd()

// stderr is captured so that git's warnings never mix with a hook's message to Claude.
export function git(args, cwd = root) {
  return execSync(`git ${args}`, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: "pipe" })
}

// Uncommitted paths. Porcelain v1: two status columns, a space, then the path
// (a rename reads "old -> new").
export function changedPaths() {
  return git("status --porcelain --untracked-files=all")
    .split("\n")
    .filter(Boolean)
    .map((line) => line.slice(3).split(" -> ").pop().replace(/^"|"$/g, ""))
}

export const isBehaviour = (path) => !NOT_BEHAVIOUR.some((re) => re.test(path))

// State files live in the git directory, so they never show up as changes.
export function statePath(name) {
  return join(resolve(root, git("rev-parse --git-dir").trim()), `ecto-${name}`)
}

// A hash of every changed or untracked file kept by `include`: its path and its content on
// disk. The index plays no part, so `git add` leaves it unchanged; any edit changes it.
export function fingerprint(include = () => true) {
  const top = git("rev-parse --show-toplevel").trim()
  const list = (args) => git(args, top).split("\0").filter(Boolean)
  let tracked
  try {
    tracked = list("diff HEAD --name-only --no-renames -z")
  } catch {
    tracked = list("ls-files -z") // no commit yet
  }
  const paths = new Set([...tracked, ...list("ls-files --others --exclude-standard -z")])
  const hash = createHash("sha256")
  for (const path of [...paths].filter(include).sort()) {
    const content = contentOf(join(top, path))
    hash.update(`${path}\0${content.length}\0`)
    hash.update(content)
  }
  return hash.digest("hex")
}

function contentOf(file) {
  const stat = lstatSync(file, { throwIfNoEntry: false })
  if (!stat) return "deleted"
  if (stat.isSymbolicLink()) return readlinkSync(file)
  if (stat.isDirectory()) return git("rev-parse HEAD", file) // submodule or nested repository
  return readFileSync(file)
}

export async function readPayload() {
  let input = ""
  for await (const chunk of process.stdin) input += chunk
  return input.trim() ? JSON.parse(input) : {}
}
