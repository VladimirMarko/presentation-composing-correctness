# Review and fix

Use a fixed starting revision and an immutable candidate for each round. Follow
AGENTS.md, DEVELOPMENT.md, relevant agent docs and ADRs, and the task's verification
requirements. This procedure adds no repository-wide TDD or delivery policy.

## Capture

Record the starting SHA and task scope before edits. Keep that base throughout
corrections. Normally commit task changes locally and resolve the candidate SHA.
Preserve unrelated work. For a requested WIP review, capture all scoped tracked
and untracked files using a temporary index and a synthetic commit descended
from the starting-state base. Do not change the real index or checkout. Keep
that object reachable until review finishes. Record exclusions and any initial
uncommitted changes; ask if ownership cannot be established. Never pass a moving
working tree as an immutable candidate.

Save the requirements and validation evidence with candidate identity. Use
`git show <candidate>:<path>` or an isolated snapshot to read reviewed files.
Review both the diff and relevant unchanged consumers. Required unavailable
checks block passing; report what remains unverified. Flake evaluation and
application builds are separate from browser/runtime checks under DEVELOPMENT.md.

## Correct and reassess

The implementer applies standards while working. An independent coordinator
uses code-review to dispatch read-only Standards and Spec reviewers; reviewers
report findings without fixing files. Review assignments stay inside this loop:
reviewers do not invoke implement or recursively commission another review.

Keep stable finding IDs, evidence, proposed correction and disposition across
rounds. Fix findings, rerun affected checks, capture the new candidate, and have
both axes reassess the final candidate, including unresolved findings and the
correction delta. Reuse valid evidence only when its inputs and coverage remain
unchanged, explaining that limit. Both axes must pass the same final candidate;
skipped or blocked reviews are not approval. Follow the task’s delivery rules.

## Reuse

Reuse a completed review only when base, candidate, scope, requirements and
validation coverage match. Report its provenance. A focused evidence-only
follow-up may reuse unaffected findings but must assess the changed evidence
and preserve blocked results until required verification is established.
