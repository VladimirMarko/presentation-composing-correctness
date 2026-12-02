Consider a security fix: we add a regression test, patch the bug, and ship. The test covers the case we found. What establishes that the same property holds for every input?

Dijkstra put the limitation this way:

> “Program testing can be used to show the presence of bugs, but never to show their absence!”

— [Edsger W. Dijkstra, *Structured programming*](https://www.cs.utexas.edu/~EWD/transcriptions/EWD02xx/EWD268.html)

Formal verification lets us state a property and prove that a program satisfies it. Felix and conaled explore how to make those correctness proofs **compose along with our programs**.

Start with a function:

```text
sort : List Int → List Int
sort xs =
  let n = length xs
  if n < 32 then
    insertionSort xs
  else if n < 4096 then
    heapSort xs
  else
    mergeSort xs
```

This is illustrative pseudocode for an adaptive sort. The thresholds are example choices, not performance recommendations. Behind these three calls are different algorithms, with shifting elements, heap invariants, recursive splitting, and merging. Understanding the dispatcher does not establish that all those details are correct.

Is it correct?

The question is incomplete: **correct with respect to what?**

Its type gives us one contract: it takes a list of integers and returns a list of integers. Returning the input unchanged satisfies that type. So does returning an empty list.

Its name suggests a stronger contract, but the type checker does not know what “sort” means.

We could choose a simple reference implementation, such as bubble sort, and ask for:

```text
for every xs: sort xs = bubbleSort xs
```

Testing checks this equation on selected inputs. A proof establishes it for every input covered by the statement. Of course, we still need to establish that bubble sort expresses the sorting behavior we wanted.

How do we put that proof into a program?

The **Curry–Howard correspondence** gives us a useful connection: propositions can be expressed as types, and proofs as values of those types. A dependent type can mention a particular value, such as our implementation.

In illustrative pseudocode:

```text
VerifiedSort {
  run   : List Int → List Int
  proof : for every xs, run xs = bubbleSort xs
}
```

The proof field contains a machine-checkable justification of the equation. Filling it with `true` is insufficient. The checker verifies that the supplied proof establishes precisely the required proposition.

Suppose we already have proofs for each component, all using the same reference:

```text
insertionCorrect xs : insertionSort xs = bubbleSort xs
heapCorrect xs      : heapSort xs      = bubbleSort xs
mergeCorrect xs     : mergeSort xs     = bubbleSort xs
```

The overall proof follows the same branches as the implementation:

```text
sortCorrect xs : sort xs = bubbleSort xs
sortCorrect xs =
  let n = length xs
  if n < 32 then
    insertionCorrect xs
  else if n < 4096 then
    heapCorrect xs
  else
    mergeCorrect xs
```

In each branch, expanding `sort` under that branch's condition leaves exactly the equation proved by the selected component. These are proof sketches in pseudocode; they are not machine-checked code in this document. The component proofs are assumed here and must be supplied in a verified implementation.

We can package `sort` and `sortCorrect` together as a `VerifiedSort`. The hard work of proving heap and merge invariants stays inside their component proofs. Changing the thresholds preserves correctness because every branch meets the same contract for every input. Whether the new thresholds improve performance is a separate question.

This is composition through **choice**. Sequencing operations is another form of composition; the commutative square makes its proof just as reusable.

Now suppose our implementation uses arrays while the reference uses lists. We cannot compare their outputs directly. We need to say what an array *means* as a list:

```text
Array Int ───── fastSort ─────▶ Array Int
    │                              │
  toList                         toList
    │                              │
    ▼                              ▼
 List Int ──── bubbleSort ────▶ List Int
```

There are two routes from the top left to the bottom right:

- Run the implementation, then interpret its output.
- Interpret its input, then run the reference.

Correctness says that both routes produce the same result:

```text
toList(fastSort xs) = bubbleSort(toList xs)
```

This is a **commutative square**. “Commutative” means that the result agrees whichever route we take.

We can package this pattern independently of sorting:

```text
Representation {
  Concrete : Type
  Meaning  : Type
  decode   : Concrete → Meaning
}

Square(A, B) {
  impl  : A.Concrete → B.Concrete
  spec  : A.Meaning  → B.Meaning
  proof : for every x,
          B.decode(impl x) = spec(A.decode x)
}
```

The `decode` function need not reconstruct everything about the implementation. It tells us which meaning the correctness claim preserves.

Now place two squares next to each other:

```text
A.Concrete ── f.impl ──▶ B.Concrete ── g.impl ──▶ C.Concrete
     │                       │                       │
  A.decode                B.decode                C.decode
     │                       │                       │
     ▼                       ▼                       ▼
 A.Meaning ── f.spec ──▶  B.Meaning ── g.spec ──▶  C.Meaning
```

If both smaller squares commute, the outer rectangle commutes. The entire argument is substitution:

```text
C.decode(g.impl(f.impl x))
  = g.spec(B.decode(f.impl x))       -- g's proof
  = g.spec(f.spec(A.decode x))       -- f's proof
```

We have composed the implementations, the specifications, **and their correctness proofs**. The intermediate representation must match; once it does, this composition needs no new application-specific argument.

That brings us to category theory.

Functions have identities and associative composition. A category captures that structure: objects, arrows called *morphisms*, and laws for composing them. Functions are one example. Here, our verified squares are another.

In the **arrow category**, the objects are interpretation arrows such as `decode : Concrete → Meaning`. The morphisms between those objects are commutative squares. Composition is the pasting operation we just used. To model branching as well, we add structure for alternatives and case analysis. The adaptive sort illustrates why that structure is useful: each possible branch preserves the same meaning.

We can also stack squares vertically: prove that optimized code agrees with a reference implementation, then prove that the reference agrees with a mathematical specification. Together they connect the optimized code to that specification.

Finally, the specification need not itself be an algorithm.

For sorting, we can describe the result as “the unique ascending list containing exactly the same integers, with the same multiplicities.” This states what the result is without choosing how to compute it.

More generally, a mathematical specification can use noncomputable definitions, exact real numbers, or infinite objects. Proofs can reason about these without executing them. This does not make an uncomputable function executable: an implementation still needs a computable representation and an appropriate correctness contract. Approximation may require a relation, such as an error bound, instead of equality.

[Felix](/home/vlad/Code/felix/src/Felix/Construct/Arrow.agda) develops this categorical structure in Agda. [conaled](/home/vlad/Code/conaled/Squares.lean) develops verified constructions in Lean, including the representation and square packages above. Its compilers interpret programs through operations with explicit preservation laws, so larger correctness results follow from the laws of their components.

The specification still needs human scrutiny: proving the wrong contract will not prevent the bug we care about. The architectural promise is that, once we have the right contracts and local proofs, **building a larger program can also build its correctness proof**.
