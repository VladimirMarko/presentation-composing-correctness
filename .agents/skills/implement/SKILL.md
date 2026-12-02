---
name: implement
description: "Implement an authorized task from an issue, conversation or spec, including code, documentation, tooling and skills, with independent review and corrections."
---

Use this workflow for a task that fits one implementation-and-review loop.
Follow [host invocation policy](../writing-for-agents/SKILL-MECHANICS.md#using-a-skill-from-another-skill).
Work in the current checkout unless isolation is needed. Preserve unrelated
user changes. When an enclosing workflow already assigns implementation or
review, finish that assignment within its existing loop; do not start a duplicate.

## Establish scope

Read applicable AGENTS.md, its domain and tracker pointers, the issue and later
maintainer instructions. State the outcome and acceptance criteria. Record the
starting commit before edits, working-tree state and relevant untracked files.
Recover a known starting commit from work history when resuming existing work.
Keep this review base fixed across corrections and save the requirements used.
Resolve only ambiguities that affect acceptance; existing authorization persists.

Read the [review-and-fix procedure](../review-and-fix.md)
and the repository verification requirements before implementation.

## Implement and verify

Use [tdd](../tdd/SKILL.md) where appropriate or required by the task: write and run a failing test at the accepted public seam, implement the smallest passing change, then refactor with verification. For guidance-only tasks, use the prescribed reference and planning checks. An already accepted seam needs no new
approval. If a required seam or environment is missing, repair it where possible. Keep dependent work open when required validation cannot pass;
follow the repository's blocker and official-documentation requirements.

Use relevant standards while implementing. Record commands, outcomes and the
identity of validated inputs. Required verification cannot be silently replaced
by weaker tests. Follow the [presentation verification guidance](../../../DEVELOPMENT.md#verification-by-change), distinguishing flake evaluation, application builds, and browser/runtime checks. Never expose secrets. Use temporary Nix shells for missing one-off tools.

## Independent review and corrections

After required verification, commit locally. Give an independent reviewer the
fixed base and candidate SHAs, issue and later instructions, exact scope,
standards pointers and verification evidence. Ask it to use
[code-review](../code-review/SKILL.md), coordinating separate parallel Standards
and Spec subagents. The implementer fixes findings; the reviewer reassesses
them. Reuse the same coordinator and finding record across rounds when possible.

Repeat relevant verification, local commits and review until both axes pass on
the final committed revision. The shared procedure covers focused evidence-only
follow-ups, matching-outcome reuse and blocked results. No iteration limit,
missing reviewer or skipped axis counts as approval.

## Deliver

Commit the reviewed work to the current branch unless the task specifies another delivery path. Follow explicit user and repository delivery instructions; this skill does not impose a push, direct-master or PR policy. Record the reviewed revision, verification and both review outcomes. Update or close tracker scope only when authorized and its acceptance criteria are met.

Report the change, validation and reviewed revision. If the user requested a
supervising/originating-agent final intent review, perform it before delivery
and route any resulting corrections through the existing reviewer.
