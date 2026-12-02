# Composing correctness: incremental slide outline

Working script for slides, not a rendered deck. Keep the previous frame's layout and reveal only the indicated change. Code is illustrative pseudocode throughout; no proof below has been machine-checked. The fuller [draft](README.md) remains material for a handout.

Start with the program. Keep the security motivation and Dijkstra quotation for the spoken introduction or handout. Speaker notes below are not slide text.

## 1. A function

```text
sort(xs)
```

Is it correct?

## 2. Reveal the implementation

```text
function sort(xs) {
  const n = length(xs);
  if (n < 32) {
    return insertionSort(xs);
  } else if (n < 4096) {
    return heapSort(xs);
  } else {
    return mergeSort(xs);
  }
}
```

Three algorithms. Three sets of details to get right.

*Speaker note:* Example thresholds, not performance advice. The complexity lives inside the calls: shifting elements, heap invariants, splitting, and merging. Assume pure, terminating functions returning fresh lists of mathematical integers; we are not modeling mutation or overflow.

## 3. Add the type

Keep the body; change only the first line:

```text
function sort(xs: List<Int>): List<Int> {
```

Returning an empty list also satisfies this type.

## 4. Collapse the body into an arrow

```text
List<Int> ───── sort ─────▶ List<Int>
```

Correct with respect to what?

*Speaker note:* The arrow hides implementation details. It does not establish correctness.

## 5. Add a reference

```text
List<Int> ───── sort ─────▶ List<Int>

List<Int> ── bubbleSort ──▶ List<Int>
```

We want these to agree.

*Speaker note:* Choose bubble sort as an easier reference to inspect. Agreement with it is the contract for now; its own sorting correctness still needs justification.

## 6. Connect the inputs

```text
List<Int> ───── sort ─────▶ List<Int>
    │
    id
    ▼
List<Int> ── bubbleSort ──▶ List<Int>
```

```text
id(xs) = xs
```

Both computations receive the same input.

## 7. Connect the outputs

```text
List<Int> ───── sort ─────▶ List<Int>
    │                         │
    id                        id
    ▼                         ▼
List<Int> ── bubbleSort ──▶ List<Int>
```

Now we can compare the two routes.

## 8. Require the square to commute

Keep the square. Add:

```text
// For every xs:
// id(sort(xs)) == bubbleSort(id(xs))
```

Both routes must give the same result.

*Speaker note:* This is the commutative law. Drawing the square alone did not assert or prove it.

## 9. Expose the gap

Keep the square and simplify its comment:

```text
// For every xs: sort(xs) == bubbleSort(xs)
```

**The compiler ignores this comment.**

*Speaker note:* An assertion can check equality on an input we run. Our ordinary function signature cannot require a proof for every input. This is a limitation of the language and type system illustrated here, not a claim that all imperative languages lack verification tools.

## 10. Make the claim a type

Replace the comment with a proof obligation:

```text
sortCorrect : ForEvery(xs, Equal(sort(xs), bubbleSort(xs)))
```

Now the language must understand propositions as types.

*Speaker note:* We have crossed into proof-language pseudocode. `ForEvery` means “for every input”; `Equal` states equality of values. A dependent type can mention values such as `xs` and `sort(xs)`.

## 11. Require a value of that type

Keep the declaration. Add:

**A proof is a value the checker accepts at this type.**

Curry–Howard: propositions as types, proofs as values.

*Speaker note:* Declaring the obligation has not discharged it. `true` is a Boolean, not a proof of this proposition.

## 12. Supply the component proofs

```text
insertionCorrect(xs) : Equal(insertionSort(xs), bubbleSort(xs))
heapCorrect(xs)      : Equal(heapSort(xs), bubbleSort(xs))
mergeCorrect(xs)     : Equal(mergeSort(xs), bubbleSort(xs))
```

Each component meets the same contract.

*Speaker note:* Assume these proofs have been supplied for every input. Their construction belongs in the handout, not this reveal.

## 13. Follow the same branches

Show beside the implementation from slide 2:

```text
function sortCorrect(xs) {
  const n = length(xs);
  if (n < 32) {
    return insertionCorrect(xs);
  } else if (n < 4096) {
    return heapCorrect(xs);
  } else {
    return mergeCorrect(xs);
  }
}
```

Select the algorithm. Select its proof.

*Speaker note:* Within each branch, expanding `sort(xs)` gives precisely the equation established by that component's proof. This is composition by choice.

## 14. Package the square

```text
VerifiedSort {
  impl:  sort,
  spec:  bubbleSort,
  proof: sortCorrect
}
```

Keep the implementation, its meaning, and their agreement together.

*Speaker note:* The proof field's type depends on `impl` and `spec`. This sketches a dependent record, not an ordinary object whose fields can be swapped independently.

## 15. Generalize the vertical arrows

```text
Concrete A ─── impl ───▶ Concrete B
     │                       │
  decodeA                 decodeB
     ▼                       ▼
 Meaning A ─── spec ───▶  Meaning B
```

```text
decodeB(impl(x)) == spec(decodeA(x))
```

For arrays representing lists, `decode` could be `toList` instead of `id`.

*Speaker note:* Package these interpretation maps too. This is the general square behind our sorting-specific record.

## 16. Add a second square

```text
A ── f ──▶ B ── g ──▶ C
│          │          │
a          b          c
▼          ▼          ▼
X ── F ──▶ Y ── G ──▶ Z
```

Each smaller square comes with its own proof.

*Speaker note:* These are shorter labels for slide 15: lowercase horizontal arrows are implementations, uppercase ones specifications, and vertical arrows interpretations. The shared middle interpretation must match.

## 17. Compose the proofs

Keep the two squares. Add one equality at a time:

```text
c(g(f(x)))
  == G(b(f(x)))       // right square
  == G(F(a(x)))       // left square
```

The outer rectangle commutes.

## 18. Name the structure

Keep the diagram. Add:

**Functions compose. Verified squares compose too.**

This is an arrow category.

*Speaker note:* A category has objects, arrows, identities, and associative composition. Here its objects are the vertical interpretation arrows; its morphisms are the squares. Branching needs additional structure for alternatives and case analysis.

## 19. Replace the reference algorithm

Return to the sorting square; replace only `bubbleSort` with `sorted`.

```text
List<Int> ───── sort ─────▶ List<Int>
    │                         │
    id                        id
    ▼                         ▼
List<Int> ───── sorted ───▶ List<Int>
```

`sorted(xs)`: the unique ascending list with the same integers and multiplicities.

*Speaker note:* Prove that bubble sort meets this specification, then combine that proof with our existing one. Replacing a label without this proof would change the contract without justification.

## 20. Free the specification from execution

Keep the square. Add:

**A specification need not be executable.**

*Speaker note:* Sorting is computable; its declarative definition merely avoids choosing an algorithm. Other specifications may use noncomputable definitions or infinite objects. That does not make an uncomputable function executable. An implementation still needs a suitable representation and contract; approximation may require a relation instead of equality.

## 21. Connect to the projects

Keep the square. Add:

**Felix / conaled: compose programs together with their correctness proofs.**

*Speaker note:* Felix develops categorical structure in Agda. conaled develops verified constructions and compilers in Lean with explicit preservation laws. The human obligation remains choosing the right specification. Source pointers and the fuller explanation are in the handout draft.
