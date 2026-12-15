<!--
Spec template. Copy to docs/specs/<domain>.md, fill it in, delete every comment.

A spec is the contract for its domain: what the project does, and nothing else. It is
written before the code it describes, and once committed the code must match it. No dates,
no history, no rejected alternatives, no account of how it was verified: history lives in
git. Every rule must be checkable against the code. When the code and a committed spec
disagree, the code has a bug unless the user decides the spec is wrong.
-->

# <Domain>

<!-- One or two sentences: what this domain is, from the point of view of whoever uses it
(a visitor, a caller, an operator). Use the terms defined below and in the index. -->

## Terms

<!-- The vocabulary specific to this domain, as the code uses it. A term used by several
domains goes in the Terms of docs/specs/README.md instead, never in two specs.

Decode, don't decide: record what a word already means here, not what it should mean.
When the code and a term disagree, the code is right: fix the term. Renaming is a code
change, proposed like any other.

Each entry: one to three sentences on what it is, not what it does. `_Avoid_` (optional)
lists the vague or misleading words that point at it without naming it. Point to the
code when the entry is subtle. Only what is specific to the project: no general
programming concept, no rule (rules go in Behaviour). Delete the section if empty, and
list every term here by name in the index. -->

**Term**:
What it is, in one to three sentences.
_Avoid_: misleading word, other misleading word

## Where it lives

<!-- One line per file or folder, with its role. This is how spec-keeper finds the specs a
change touches, so list every file whose change would alter the behaviour below. -->

- `path/to/file`: role

## Behaviour

<!-- Rules in the present tense, with concrete values: exact messages, limits, defaults,
orderings, what happens on failure. Group them under ### subsections, one per surface
(a page, a command, an endpoint, a component).

Write rules, not intentions:
  Bad:  "Errors are handled gracefully."
  Good: "A failed fetch renders the card with `Fetch Error` in red; the build still passes."

A fact lives in one spec only; elsewhere, link to it: see [other.md](other.md). -->

### <Surface>

- Rule.

## Constraints

<!-- Invariants a change must not break, including the ones that live across files and
that no single file shows. Give a reason in one line only when the rule looks arbitrary
and would be undone without it. -->

- Invariant.

## Known limitations

<!-- Imperfections that are accepted, and open questions, each in one or two lines.
A limitation leaves this section when it is fixed or settled. Delete the section if empty. -->

- Limitation.
