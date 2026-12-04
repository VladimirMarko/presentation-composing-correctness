# Skill provenance

Copied from `.agents/skills` in the maintainer's private `nix-config` repository
at commit `a474313c8de1e70cd09759058549ec31482d9b4c`. The source revision is
recorded for maintainer reference; all files needed to use these skills are
included in this repository:

- `no-ai-slop` and `writing-for-agents` for prose and agent instructions.
- `implement` and `code-review`, including their shared review/collaboration files.
- `diagnosing-bugs` and its human-in-the-loop helper.
- `research` for source-backed investigations.
- `tdd` and `codebase-design`, including the design references used by TDD.

These are repository-local copies with their supporting resources and existing
invocation metadata. Implementation, review, debugging, and testing guidance
points to this presentation's development instructions instead of NixOS Host
configuration or an absent `CONTEXT.md`. Codebase-design terminology applies to
the deck's code, not to the mathematical vocabulary being taught.

When refreshing the copies, retain these adaptations and check local links;
do not overwrite them with references to the source repository's infrastructure.
