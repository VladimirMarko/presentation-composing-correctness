# Composing correctness in five minutes

Eight static slides. Estimated pacing: 4:40 plus 20 seconds spare; rehearse to
confirm. Lean blocks are checked against their source. The reference-proof exercise in
examples/ReferenceExercise.lean deliberately contains one labelled sorry;
examples/Slides.lean contains the completed combinator proofs with no holes. Mathematical text is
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
def AgreesWithReference (key : T → Int) : Prop :=
  customSort (key) = bubbleSort (key)
```

```lean
theorem customSort_agrees (key : T → Int) : AgreesWithReference (key) := by
  sorry
```

**Say**

We want equality for every input, not only the inputs we happened to test.
AgreesWithReference takes a key function and gives us a proposition type. A
value of that type is a proof that the functions agree.

The theorem underneath asks us to construct such a proof. Sorry is an unfinished
hole: Lean warns but accepts it, so this is not yet a verified theorem. Remove
the hole and supply evidence; Lean checks the evidence. Defining the proposition
alone does not establish it.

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

## 6. Package the proof behind an interface

Target: 2:45–3:15.

```lean
structure Rep where
  Runtime : Type
  Meaning : Type
  decode : Runtime → Meaning

structure Square (A B : Rep) where
  impl : A.Runtime → B.Runtime
  spec : A.Meaning → B.Meaning
  commutes : ∀ x, B.decode (impl (x)) = spec (A.decode (x))
```

**Say**

A representation connects runtime data to its meaning. A square packages an
implementation, a specification, and a proof of their compatibility. A and B
can be different representations; sorting is just one instance.

Here is the useful part: after the compiler checks the proof, users of this
package do not need to inspect its body. They need its type, which tells them
exactly what it establishes. The proof can be long; the interface stays small.

## 7. Compose through the checked interface

Target: 3:15–4:10.

```tex
\begin{gathered}
\mathit{left},\mathit{right}:\operatorname{Square}\,A\,B\qquad
\mathit{sameSpec}:\mathit{left.spec}=\mathit{right.spec}\\[0.3em]
\mathit{result}=\operatorname{choose}(\mathit{test},\mathit{left},\mathit{right},\mathit{sameSpec}):\operatorname{Square}\,A\,B\\[0.3em]
\mathit{result.spec}=\mathit{left.spec}\\[0.3em]
\mathit{result.impl}(x)=\begin{cases}
\mathit{left.impl}(x)&\text{if }\mathit{test}(x)\\
\mathit{right.impl}(x)&\text{otherwise}
\end{cases}
\end{gathered}
```

**Say**

These are the types we need to combine two squares. The test selects a branch;
both squares connect the same representations. We also supply evidence that
their specifications agree, because matching input and output types alone do
not mean they perform the same job.

Choose returns another square, including its commuting proof. Its public laws
also tell us which computation it builds: the specification stays the same, and
the implementation selects the requested branch. Those equations are themselves
types of checked proofs. We use them without opening their proof bodies, either
component proof, or the combinator's proof. This is encapsulation applied to
correctness arguments.

Someone must establish the component laws and verify the combinator once. After
that, every caller can build on those interfaces without reviewing those proofs
again. The full implementation is in the companion file, not on this slide.

## 8. Build customSort and its proof together

Target: 4:10–4:40.

```lean
def verifiedSort :=
  choose (fun (xs : Array T) => xs.size < 16)
    (insertionSquare) (mergeSquare) (sameSpec)
```

```text
(verifiedSort.impl (xs)).toList = sortSpec (xs.toList)
```

**Say**

Both sorting packages specify sortSpec, so their agreement is immediate.
Supply them and the size test. The result contains our adaptive implementation
and its commuting proof. We have assembled a larger correct program without
opening either sorting proof.

The result has the same generic Square interface. Another combinator can use
it in exactly the same way, without inspecting the proof we just constructed.
That is the bottom-up approach behind Felix and conaled: checked components
whose correctness arguments remain encapsulated as the program grows.
