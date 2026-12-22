// Runs the real hooks against temporary git repositories: node --test .claude/hooks/hooks.test.mjs
import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"

const HOOKS = import.meta.dirname

function repo(t) {
  const dir = mkdtempSync(join(tmpdir(), "ecto-"))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const git = (...args) => execFileSync("git", args, { cwd: dir, stdio: "pipe" })
  const hook = (name, payload, ...args) =>
    spawnSync(process.execPath, [join(HOOKS, name), ...args], {
      cwd: dir,
      env: { ...process.env, CLAUDE_PROJECT_DIR: dir },
      input: JSON.stringify(payload),
      encoding: "utf8",
    })
  git("init", "-q")
  git("config", "user.email", "test@example.com")
  git("config", "user.name", "test")
  mkdirSync(join(dir, "docs/specs"), { recursive: true })
  writeFileSync(join(dir, "docs/specs/a.md"), "rule\n")
  writeFileSync(join(dir, "app.js"), "1\n")
  git("add", "-A")
  git("commit", "-qm", "base")
  return {
    git,
    append: (path, text) => appendFileSync(join(dir, path), text),
    remove: (path) => rmSync(join(dir, path)),
    run: (command, tool = "Bash") =>
      hook("verify-gate.mjs", { hook_event_name: "PreToolUse", tool_name: tool, tool_input: { command } }).status,
    record: (verdict) => assert.equal(hook("verify-gate.mjs", {}, "record", verdict).status, 0),
    answer: () => hook("verify-gate.mjs", { hook_event_name: "UserPromptSubmit" }),
    stop: (payload = {}) => hook("spec-check.mjs", payload).stdout,
  }
}

test("every form of git commit needs a verdict", (t) => {
  const r = repo(t)
  r.append("app.js", "2\n")
  for (const command of [
    "git commit -m x",
    "git add -A && git commit -m x",
    "git -C . commit",
    "git -C 'a b' commit",
    "git -c a=b commit",
    'git -c user.name="a b" commit',
    "git --no-pager commit",
    "git --git-dir=.git --work-tree . commit",
    "git.exe commit",
    '& "C:\\Program Files\\Git\\bin\\git.exe" commit',
    'bash -c "git commit"',
  ]) {
    assert.equal(r.run(command), 2, command)
    assert.equal(r.run(command, "PowerShell"), 2, `PowerShell: ${command}`)
  }
  for (const command of ["git log --grep commit", "git status", "git commit-graph write", "git -C commit status"]) {
    assert.equal(r.run(command), 0, command)
  }
})

test("the settings send PowerShell to the gate", () => {
  const settings = JSON.parse(readFileSync(join(HOOKS, "../settings.json"), "utf8"))
  assert.match("PowerShell", new RegExp(`^(${settings.hooks.PreToolUse[0].matcher})$`))
})

// Only the workflow's own repository has a plugin manifest: a project that copied .claude/ skips this.
const MANIFEST = join(HOOKS, "../../.claude-plugin/plugin.json")
test("the plugin declares the same hooks as the settings", { skip: !existsSync(MANIFEST) }, () => {
  const summary = (file) =>
    Object.entries(JSON.parse(readFileSync(file, "utf8")).hooks).map(([event, [{ matcher, hooks }]]) => {
      const { command, args = [], timeout } = hooks[0]
      return [event, matcher, [command, ...args].join(" ").match(/[\w-]+\.mjs/)[0], timeout]
    })
  assert.deepEqual(summary(MANIFEST), summary(join(HOOKS, "../settings.json")))
})

test("a commit without behaviour changes passes", (t) => {
  const r = repo(t)
  r.append("docs/specs/a.md", "more\n")
  assert.equal(r.run("git commit -am x"), 0)
})

test("staging keeps a Conforms, editing cancels it", (t) => {
  const r = repo(t)
  r.append("app.js", "2\n")
  r.append("new file é.js", "1\n")
  r.record("conforms")
  r.answer()
  assert.equal(r.run("git commit -m x"), 0)
  r.git("add", "-A")
  assert.equal(r.run("git commit -m x"), 0)
  r.append("new file é.js", "2\n")
  assert.equal(r.run("git commit -m x"), 2)
})

test("deleting a file cancels a Conforms", (t) => {
  const r = repo(t)
  r.append("app.js", "2\n")
  r.record("conforms")
  r.answer()
  r.remove("app.js")
  assert.equal(r.run("git commit -am x"), 2)
})

test("a failed verdict refuses the commit", (t) => {
  const r = repo(t)
  r.append("app.js", "2\n")
  r.record("fails")
  r.answer()
  assert.equal(r.run("git commit -am x"), 2)
})

test("edits and commits wait for the user's answer", (t) => {
  const r = repo(t)
  r.append("app.js", "2\n")
  r.record("conforms")
  assert.equal(r.run("", "Edit"), 2)
  assert.equal(r.run("git commit -am x", "PowerShell"), 2)
  r.answer()
  assert.equal(r.run("", "Edit"), 0)
})

test("the spec reminder comes once per set of changes", (t) => {
  const r = repo(t)
  assert.equal(r.stop(), "")
  r.append("app.js", "2\n")
  assert.equal(r.stop({ stop_hook_active: true }), "")
  assert.match(r.stop(), /"block"/)
  assert.equal(r.stop(), "")
  r.git("add", "-A")
  assert.equal(r.stop(), "")
  r.append("app.js", "3\n")
  assert.match(r.stop(), /"block"/)
  r.append("docs/specs/a.md", "more\n")
  assert.equal(r.stop(), "")
})

test("the hooks work before the first commit", (t) => {
  const r = repo(t)
  r.git("update-ref", "-d", "HEAD")
  r.record("conforms")
  r.answer()
  assert.equal(r.run("git commit -m x"), 0)
  r.append("app.js", "2\n")
  assert.equal(r.run("git commit -m x"), 2)
})
