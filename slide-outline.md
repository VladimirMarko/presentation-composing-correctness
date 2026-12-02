# Composing correctness: incremental slide outline

Working script for slides, not a rendered deck. Keep the previous frame's layout and reveal only the indicated change. Code is illustrative pseudocode throughout; no proof below has been machine-checked. The fuller [draft](README.md) remains material for a handout.

Start with the program. Keep the security motivation and Dijkstra quotation for the spoken introduction or handout. Speaker notes below are not slide text.

## 1. A function to inspect

```text
customSort(xs)
```

Is it correct?

## 2. Reveal the implementation

```text
function customSort(xs) {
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

*Speaker note:* Example thresholds, not performance advice. The complexity lives inside the calls: shifting elements, heap invariants, splitting, and merging. Assume terminating functions returning fresh lists of mathematical integers without changing their inputs. Local updates to a fresh copy are allowed; heap aliasing and integer overflow are outside this model.

## 3. Add the type

Keep the body; change only the first line:

```text
function customSort(xs: List<Int>): List<Int> {
```

Returning an empty list also satisfies this type.

## 4. Collapse the body into an arrow

```text
List<Int> ── customSort ──▶ List<Int>
```

Correct with respect to what?

*Speaker note:* The arrow hides implementation details. It does not establish correctness.

## 5. Add a reference

```text
List<Int> ── customSort ──▶ List<Int>

List<Int> ── bubbleSort ──▶ List<Int>
```

We want these to agree.

*Speaker note:* Choose bubble sort as an easier reference to inspect. Agreement with it is the contract for now; its own sorting correctness still needs justification.

## 6. Open the reference implementation

```text
function bubbleSort(xs: List<Int>): List<Int> {
  const ys = copy(xs);
  for (let end = length(ys) - 1; end > 0; end--) {
    for (let i = 0; i < end; i++) {
      if (ys[i] > ys[i + 1]) {
        const tmp = ys[i];
        ys[i] = ys[i + 1];
        ys[i + 1] = tmp;
      }
    }
  }
  return ys;
}
```

Smaller. But why does this sort?

*Speaker note:* Use zero-based indexed-list pseudocode; `copy` creates a fresh list. Each pass moves a largest remaining element to `end`. Establishing the loop invariants and preservation of all elements still takes a proof. Keep this question open until the specification slide.

## 7. State the agreement

Keep the arrows. Add:

```text
bubbleSort = customSort
```

Same result for every input.

*Speaker note:* This is mathematical equality of functions: for every `xs`, `bubbleSort(xs)` equals `customSort(xs)`. It is neither assignment nor a comparison of function pointers. We want the compiler to check a proof of this equality; we are not asking it to discover whether arbitrary programs are equivalent.

## 8. Expose the gap

Put the claim next to the implementation:

```text
// For every xs: bubbleSort(xs) == customSort(xs)
```

**The compiler ignores this comment.**

*Speaker note:* An assertion can check equality on an input we run. Our ordinary function signature cannot require a proof for every input. This is a limitation of the language and type system illustrated here, not a claim that all imperative languages lack verification tools.

## 9. Make the claim a type

Replace the comment with a proof obligation:

```text
customSortCorrect : ForEvery(xs, Equal(bubbleSort(xs), customSort(xs)))
```

Now the language must understand propositions as types.

*Speaker note:* We have crossed into proof-language pseudocode. `ForEvery` means “for every input”; `Equal` states equality of values. A dependent type can mention values such as `xs` and `customSort(xs)`.

## 10. Require a value of that type

Keep the declaration. Add:

**A proof is a value the checker accepts at this type.**

Curry–Howard: propositions as types, proofs as values.

*Speaker note:* Declaring the obligation has not discharged it. `true` is a Boolean, not a proof of this proposition.

## 11. Supply the component proofs

```text
insertionCorrect(xs) : Equal(bubbleSort(xs), insertionSort(xs))
heapCorrect(xs)      : Equal(bubbleSort(xs), heapSort(xs))
mergeCorrect(xs)     : Equal(bubbleSort(xs), mergeSort(xs))
```

Each component meets the same contract.

*Speaker note:* Assume these proofs have been supplied for every input. Their construction is outside this short presentation.

## 12. Follow the same branches

Show beside the implementation from slide 2:

```text
function customSortCorrect(xs) {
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

*Speaker note:* Within each branch, expanding `customSort(xs)` gives precisely the equation established by that component's proof. This is composition by choice.

## 13. Package the verified function

```text
VerifiedSort {
  impl:  customSort,
  spec:  bubbleSort,
  proof: customSortCorrect
}
```

Keep the implementation, its meaning, and their agreement together.

*Speaker note:* The proof field's type depends on `impl` and `spec`: for every input, `spec(xs)` equals `impl(xs)`. This sketches a dependent record, not an ordinary object whose fields can be swapped independently.

## 14. Change the implementation's representation

```text
Array<Int> ── customArraySort ──▶ Array<Int>

 List<Int> ───── bubbleSort ────▶ List<Int>
```

The two functions no longer have the same type.

*Speaker note:* Introduce an array-based variant, not a silent change to the list-based function we just verified. Direct function equality no longer states the desired contract. We need to say what the array represents and prove the new implementation meets that contract.

## 15. Interpret the input

```text
Array<Int> ── customArraySort ──▶ Array<Int>
     │
   toList
     ▼
 List<Int> ───── bubbleSort ────▶ List<Int>
```

An array represents the list of its elements.

## 16. Interpret the output

```text
Array<Int> ── customArraySort ──▶ Array<Int>
     │                              │
   toList                         toList
     ▼                              ▼
 List<Int> ───── bubbleSort ────▶ List<Int>
```

Now both routes produce a list from the same array.

## 17. State the new proof obligation

Keep the diagram. Add:

```text
toList(customArraySort(xs)) == bubbleSort(toList(xs))
```

For every input, both routes must agree: **the square commutes**.

*Speaker note:* As before, this equation requires a checked proof. The earlier list proof does not automatically establish it. If both representations were lists, the vertical arrows would be identities and this law would reduce to our original equality, with its sides reversed.

## 18. Package the general square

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

Package the interpretation maps, the two computations, and their agreement proof.

## 19. Add a second square

```text
A ── f ──▶ B ── g ──▶ C
│          │          │
a          b          c
▼          ▼          ▼
X ── F ──▶ Y ── G ──▶ Z
```

Each smaller square comes with its own proof.

*Speaker note:* These are shorter labels for slide 18: lowercase horizontal arrows are implementations, uppercase ones specifications, and vertical arrows interpretations. The shared middle interpretation must match.

## 20. Compose the proofs

Keep the two squares. Add one equality at a time:

```text
c(g(f(x)))
  == G(b(f(x)))       // right square
  == G(F(a(x)))       // left square
```

The outer rectangle commutes.

## 21. Name the structure

Keep the diagram. Add:

**Functions compose. Verified squares compose too.**

This is an arrow category.

*Speaker note:* A category has objects, arrows, identities, and associative composition. Here its objects are the vertical interpretation arrows; its morphisms are the squares. Branching needs additional structure for alternatives and case analysis.

## 22. Replace the reference algorithm

We proved agreement with those loops. What should the loops achieve?

Return to the array/list square; replace only `bubbleSort` with `sorted`.

```text
Array<Int> ── customArraySort ──▶ Array<Int>
     │                              │
   toList                         toList
     ▼                              ▼
 List<Int> ─────── sorted ──────▶ List<Int>
```

`sorted(xs)`: the unique ascending list with the same integers and multiplicities.

*Speaker note:* Recall bubble sort's definition from slide 6: comparing against it moved the question of sorting correctness to those loops. The specification now states the intended result independently of any loop. Prove that bubble sort meets it, then combine that proof with the array implementation's agreement proof. Replacing a label without this proof would change the contract without justification.

## 23. Free the specification from execution

Keep the square. Add:

**A specification need not be executable.**

*Speaker note:* Sorting is computable; its declarative definition merely avoids choosing an algorithm. Other specifications may use noncomputable definitions or infinite objects. That does not make an uncomputable function executable. An implementation still needs a suitable representation and contract; approximation may require a relation instead of equality.

## 24. Connect to the projects

Keep the square. Add:

**Felix / conaled: compose programs together with their correctness proofs.**

*Speaker note:* Felix develops categorical structure in Agda. conaled develops verified constructions and compilers in Lean with explicit preservation laws. The human obligation remains choosing the right specification. Source pointers and the fuller explanation are in the handout draft.
