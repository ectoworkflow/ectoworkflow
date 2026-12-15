<!--
Specs index template. Copy to docs/specs/README.md, fill it in, delete every comment.
-->

# Specs

<!-- One sentence that introduces the project. -->

What the project does, by domain. The specs are written before the code, and the code must match them.

## Index

<!-- One line per spec: link, then what it covers, in the order a newcomer should read them. -->

- [<domain>.md](<domain>.md): what it covers

## Terms

<!-- The project's vocabulary in two parts. Same entry format as the Terms of a spec
(see .claude/templates/spec.md). -->

### Shared terms

<!-- Terms used by several domains, defined here in full. If this list grows long, the
project is missing a domain-model spec. Delete the subsection if empty. -->

**Term**:
What it is, in one to three sentences.
_Avoid_: misleading word

### Terms by domain

<!-- Every term defined in a spec, by name only, with a link to the spec that defines it.
No definition here: it lives in the spec. -->

- **Term**: [<domain>.md](<domain>.md)

## Format

Every spec follows the same outline: one sentence stating its subject, `## Terms`
(the domain's vocabulary, omitted if empty), `## Where it lives` (files and their role),
`## Behaviour` (rules in the present tense, concrete values), `## Constraints` (invariants
not to break) and `## Known limitations` (accepted imperfections, omitted if empty).

## Maintenance

- A spec describes what the project does, and only that: no dates, no history, no rejected
  alternatives, no account of verification.
- A behaviour change is specified first: the affected spec is rewritten in place and approved
  before the code changes, and both are committed together.
- A fact lives in a single spec; the others link to it. A term is defined once: in its
  domain's spec, or in Shared terms if several domains use it.
- When the code and a committed spec disagree, the code has a bug, unless the user decides
  the spec is wrong: then the spec changes first, through the same review as any change.
- A reason is written only when a rule looks arbitrary and would be undone without it, in
  one line.
- An open question goes in the `Known limitations` of the spec concerned, and leaves when
  it is settled.
