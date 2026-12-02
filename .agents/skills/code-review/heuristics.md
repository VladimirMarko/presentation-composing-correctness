# Review heuristics

Use these smells to investigate, not as automatic violations. Explain a concrete
consequence and a remedy suited to the language. Repository standards govern.

- **Mysterious Name:** obscures the role; use the established domain vocabulary.
- **Duplicated Code:** creates inconsistent maintenance; share logic only when it improves use.
- **Feature Envy:** depends on another module's representation; consider its interface or placement.
- **Data Clumps / Primitive Obsession:** values lack a useful shared invariant; bundle only when the structure earns its caller cost.
- **Repeated Switches:** duplicated case analysis drifts; inspect whether one shared operation would prevent it.
- **Shotgun Surgery / Divergent Change:** changes expose avoidable coupling or unrelated responsibilities.
- **Speculative Generality:** unused machinery adds obligations without serving the spec or architecture.
- **Message Chains:** callers traverse representation details that a stable interface could hide.
- **Middle Man:** delegation costs more than the interface benefit it supplies.
- **Refused Bequest:** inherited obligations do not fit the structure; consider composition when the mismatch is concrete.

Pattern matches alone are not findings. Preserve abstractions that the spec or
accepted architecture requires, and respect the issue's verification seam.
