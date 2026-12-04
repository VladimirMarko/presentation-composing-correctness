# Working on this presentation

This repository teaches correctness through a presentation and Lean examples.
Keep the talk script, projected content, and speaker notes consistent, and
distinguish illustrative Lean with `sorry` from checked proofs.

## Task guidance

- At the start of an assignment, read [README.md](README.md) for the project
  overview and file roles. Recover the task scope, existing work, and any active
  implementation or review loop before editing or delegating.
- Before changing presentation content, diagrams, or Lean examples, read the
  [presentation conventions](DEVELOPMENT.md#presentation-conventions) and
  [presentation versions](versions.md), then the affected script and renderer.
- Before running project commands or changing tooling, read the
  [development environment](DEVELOPMENT.md#development-environment).
  Use the Nix/direnv environment for project commands.
- Before choosing validation, read
  [verification by change](DEVELOPMENT.md#verification-by-change).
- Before writing prose, use [no-ai-slop](.agents/skills/no-ai-slop/SKILL.md).
  Before editing agent instructions or skills, also use
  [writing-for-agents](.agents/skills/writing-for-agents/SKILL.md). Keep this
  entry point compact, with explicit reading triggers for situational guidance.
- For debugging, research, or codebase design, use the repository-local skills
  when their stated triggers apply. Their provenance and local adaptations are
  recorded in [.agents/SOURCES.md](.agents/SOURCES.md).

## Implementation and completion

For implementation, including documentation and tooling, use
[implement](.agents/skills/implement/SKILL.md), with its independent Standards
and Spec review. Continue an assigned implementation or review loop rather than
starting another; planning and read-only investigation do not start a loop.

TDD is mandatory for non-content work. Before implementing it, use
[tdd](.agents/skills/tdd/SKILL.md) and the
[scope rules](DEVELOPMENT.md#tdd-scope). Content-only work follows the applicable
content checks and independent review.

Before finishing an implementation assignment, complete the implement workflow's
validation, local commit, and review requirements. Report the reviewed revision,
verification results, and both review outcomes. Publication follows the user's
authorized delivery scope.
