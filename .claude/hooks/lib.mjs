// Shared by the workflow's hooks: what counts as behaviour, what changed, where state lives.
import { execSync } from "node:child_process"
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { join, resolve } from "node:path"

// Every changed path counts as behaviour except these. Adapt the list to the project.
export const NOT_BEHAVIOUR = [
  /^docs\//,
  /^\.claude\//,
  /^(CLAUDE|FLOW|README)\.md$/,
  /^\.gitignore$/,
]

export const root = process.env.CLAUDE_PROJECT_DIR || process.cwd()

export function git(args) {
  return execSync(`git ${args}`, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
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

// A hash of the whole working tree against HEAD, untracked files included: any edit after
// a verification changes it.
export function fingerprint() {
  const hash = createHash("sha256")
  try {
    hash.update(git("diff HEAD --binary"))
  } catch {
    hash.update(git("diff --cached --binary"))
  }
  for (const path of git("ls-files --others --exclude-standard -z").split("\0").filter(Boolean).sort()) {
    hash.update(`\0${path}\0`)
    hash.update(readFileSync(join(root, path)))
  }
  return hash.digest("hex")
}

export async function readPayload() {
  let input = ""
  for await (const chunk of process.stdin) input += chunk
  return input.trim() ? JSON.parse(input) : {}
}
