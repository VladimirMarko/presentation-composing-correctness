# Read-Only Collaboration

When a skill delegates read-only analysis:

1. Call `spawn_agent` with `fork_turns` set to `none` and put every required input in the task message.
2. Ask the agent to return only its report and leave files, branches, and commit history unchanged.
3. Call `wait_agent` until every spawned agent has returned its final report.

For independent tasks, start every agent before the first `wait_agent` call so the tasks run concurrently.
