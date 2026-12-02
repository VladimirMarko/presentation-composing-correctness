# Working on this presentation

Read [README.md](README.md) for the file roles and commands, and
[DEVELOPMENT.md](DEVELOPMENT.md) for environment setup and change-specific checks.
Use the Nix/direnv environment for project commands.

Keep the talk script, projected content, and speaker notes consistent. Code
blocks and notes come from `slide-outline.md`; projected prose and reveal order
also live in `src/slides.js`. `handout.md` is an earlier draft, not a substitute
for the current slide requirements. Keep laws below diagrams and diagram
positions stable through incremental reveals. Preserve the distinction between
illustrative Lean with `sorry` and a checked proof.

For implementation, including documentation and tooling, use
[implement](.agents/skills/implement/SKILL.md), with its independent Standards
and Spec review. Scope verification to the actual change as described in
`DEVELOPMENT.md`. Continue an existing review loop rather than starting another.

Before writing prose, use [no-ai-slop](.agents/skills/no-ai-slop/SKILL.md).
For agent instructions or skills, also use
[writing-for-agents](.agents/skills/writing-for-agents/SKILL.md).
Other repository-local skills cover debugging, research, test-driven work,
and codebase design; use them when their stated triggers apply. Their source
and local adaptations are recorded in [.agents/SOURCES.md](.agents/SOURCES.md).
