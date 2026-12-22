<div align="center">

<img src="docs/assets/ectoworkflow.png" alt="ectoworkflow" width="480">

A workflow for Claude Code in which the specs are written before the code, and the code is checked against them before each commit.

</div>

## Flow

<img src="docs/assets/flow.png" alt="Diagram of the workflow. /onboard leads to /thinking, where spec-keeper writes docs/specs/, three Goldfish review the draft and humanizer polishes the specs. You approve the specs, the code is implemented against them, and spec-verifier compares the two. You decide what to fix, which leads back to the code. verify-gate lets the commit through only after a Conforms, and code and specs go into git together." width="100%">
