# Composing correctness in five minutes

Eight static slides. Estimated pacing: 4:40 plus 20 seconds spare; rehearse to
confirm. Lean blocks are checked in examples/Slides.lean. Mathematical text is
labelled separately. Primitive sorting proofs and specification existence are
explicit inputs, not proved here. The archived longer opening is unchanged.

## 1. Is this sorting function correct?

Target: 0:00–0:25.

```lean
def customSort (key : T → Int) (xs : Array T) : Array T :=
  if xs.size < 16 then
    insertionSort (key) (xs)
  else
    mergeSort (key) (xs)
```

**Say**

We want stronger assurance than passing tests. Imagine reviewing this function.
It uses insertion sort for small inputs and merge sort otherwise. That is a real
strategy; sixteen is an illustrative threshold, not a measured optimum.

T is the type of our records. The key function gives each record an integer
priority. We want descending order. Lean spells a call with a space and
parentheses, and uses := for a definition. Is this function correct?

## 2. Start with a reference implementation

Target: 0:25–0:50.

```lean
def bubbleSort [Inhabited T] (key : T → Int)
    (xs : Array T) : Array T := Id.run do
  let mut ys := xs
  for pass in [0:xs.size] do
    for i in [0:xs.size - 1 - pass] do
      if key (ys[i]!) < key (ys[i + 1]!) then
        ys := ys.swapIfInBounds (i) (i + 1)
  return ys
```

**Say**

Correct with respect to what? We could compare it with bubble sort. This is
actual Lean: mutable local storage and two loops. Swap adjacent values whenever
the next priority is higher. Equal priorities stay in input order.

The exclamation marks mean checked indexing that can panic if out of bounds;
these loop bounds keep both indices valid. We still owe a correctness argument.

## 3. State the claim in Lean

Target: 0:50–1:25.

```lean
def agreesWithReference (key : T → Int) : Prop :=
  customSort (key) = bubbleSort (key)
```

**Say**

We want equality for every input, not only the inputs we happened to test.
Prop means a mathematical statement. This definition gives a name to the claim
that the two functions agree. Defining the claim does not make it true.

We must supply a proof, which Lean checks. Lean does not decide arbitrary program
equivalence. If our implementation is wrong, we cannot supply a sound proof of
this statement. The next step is to make the statement itself easier to inspect.

## 4. Replace the reference with a specification

Target: 1:25–2:05.

```tex
\begin{gathered}
\operatorname{sortSpec}(x)=\text{the unique }y\text{ such that}\\[0.5em]
\operatorname{sameValues}(x,y)\;\land\;\operatorname{descending}(y)\;\land\;\operatorname{stable}(x,y)
\end{gathered}
```

```lean
def sortContract (key : T → Int) (xs ys : List T) : Prop :=
  sameValues (xs) (ys) ∧
  descending (key) (ys) ∧
  stable (key) (xs) (ys)
```

**Say**

We still have to justify bubble sort. Since we already need logic, describe
sorting directly: preserve the records, order their keys, and preserve input
order for ties. Without that last requirement, two tasks with equal priority
could appear in either order.

The mathematics names the unique output. The Lean definition below it says when
an output is acceptable: the three readable conditions joined by “and”. The
helper definitions spell out permutations, pairwise key order, and preservation
of the sequence at each key. Existence and uniqueness still need justification.
Fix key from here on: sortSpec and every component square use that same key.

## 5. Connect implementation and specification

Target: 2:05–2:45.

```tex
\operatorname{toList}\circ\operatorname{customSort}(key)
=\operatorname{sortSpec}\circ\operatorname{toList}
```

```text
(customSort (key) (xs)).toList = sortSpec (xs.toList)
```

```tex
(f\circ g)(x)=f(g(x))
```

**Say**

Our implementation uses arrays and our specification uses lists. The vertical
arrows translate between those representations. Go across and down: run the
array algorithm, then read the result as a list. Go down and across: read the
input as a list, then apply the specification.

The circle means function composition: apply the right-hand function first.
The compact equation states equality of the two routes; the next line is the
same law at an input. That is a commutative square. We have
written the obligation for the whole dispatcher. To establish it, we will
build from checked squares for its two components.

## 6. Package each component with its proof

Target: 2:45–3:15.

```lean
structure SortSquare (sortSpec : List T → List T) where
  impl : Array T → Array T
  proof : ∀ xs, (impl (xs)).toList = sortSpec (xs.toList)
```

**Say**

This is a small Lean data structure. The specification is a parameter of its
type; the fields hold the implementation and its proof. Both component packages
have the type SortSquare sortSpec, so they promise exactly the same result.

The proof field states the square's law for every input. We must supply the
insertion-sort proof and the merge-sort proof. These are the local obligations.
This sorting-specific interface keeps the example small; conaled uses general
representation maps and input and output types.

## 7. Choose between two checked squares

Target: 3:15–4:10.

```lean
def choose (test : Array T → Bool)
    (left right : SortSquare sortSpec) : SortSquare sortSpec where
  impl := fun xs =>
    if test (xs) then left.impl (xs) else right.impl (xs)
  proof := by
    intro xs
    by_cases h : test (xs) = true
    · simpa [h] using left.proof (xs)
    · simpa [h] using right.proof (xs)
```

**Say**

The combinator receives a test and two checked squares with the same specification.
Its implementation chooses a branch. Its proof makes the same case split:
if the test is true, use the left proof; otherwise use the right proof.

The two dots mark the cases. The last lines tell Lean to simplify the chosen
branch and use its existing proof. There is no new sorting argument here.

This is conditional composition, not sequential execution of both algorithms.
Because either branch satisfies the same specification, the size test can
change without changing the promised result. The combinator itself is proved
once and can be reused.

## 8. Build customSort and its proof together

Target: 4:10–4:40.

```lean
def verifiedSort : SortSquare sortSpec :=
  choose (sortSpec) (fun xs => xs.size < 16) (insertionSquare) (mergeSquare)
```

```text
(verifiedSort.impl (xs)).toList = sortSpec (xs.toList)
```

**Say**

Supply the size test and the two component squares. The result packages our
adaptive implementation with its correctness proof. The checked companion file
shows that this gives the original customSort law, assuming the component proofs.

That is the bottom-up approach behind Felix and conaled: construct larger
programs using combinators that also construct their proofs. Conaled's general
case-split operation is called copair; this example specializes the idea to two
implementations of one specification. Correctness remains relative to the
specification we actually wrote.
