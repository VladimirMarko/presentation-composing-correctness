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

## 4. One sorting specification

Target: 1:25–2:05.

```lean
noncomputable def sortSpec (key : T → Int) (xs : List T) : List T :=
  theUnique (fun ys =>
    sameValues (xs) (ys) ∧
    descending (key) (ys) ∧
    stable (key) (xs) (ys))
```

**Say**

We still have to justify bubble sort. Instead, state the desired result directly.
SortSpec takes a key and an input list. It selects the unique output with the same
records and counts, descending keys, and the original order among equal keys.

There is just one sorting specification here. TheUnique is logical selection,
not a sorting algorithm. We must justify that a unique satisfying result exists;
that obligation is explicit in the companion file. The function is marked
noncomputable because this definition does not supply an algorithm to run.

## 5. Connect implementation and specification

Target: 2:05–2:45.

```tex
\operatorname{toList}\circ\operatorname{customSort}(key)
=\operatorname{sortSpec}(key)\circ\operatorname{toList}
```

```tex
(f\circ g)(x)\mathrel{:=}f(g(x))
```

**Say**

The implementation uses arrays and the specification uses lists. The vertical
arrows read arrays as lists. Sort the array and then decode it, or decode it and
then apply the specification: the two routes must agree.

The circle denotes composition, defined below the square. Apply the right-hand
function first. Both sorting functions use the same explicit key. This equation
is the correctness law we want, for every input.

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
  commutes : ∀ x,
    B.decode (impl (x)) =
      spec (A.decode (x))
```

```tex
\operatorname{ofNat}(\operatorname{succ}(n))=\operatorname{ofNat}(n)+1
```

**Say**

The same structure applies beyond sorting. Beside the code is a concrete example:
increment a natural number, then interpret it as an integer. That agrees with
first interpreting it and then adding one.

Nat and Int are the runtime and meaning types; ofNat is decode. The top and
bottom arrows are impl and spec. The commutes field contains the proof of their
agreement. The structure is generic. Once that proof is checked, clients use its
type without inspecting its body.

## 7. Sort, then take the first element

Target: 3:15–4:10.

```lean
abbrev listRep (T : Type) : Rep where
  Runtime := Array T
  Meaning := List T
  decode := Array.toList

def maybeHead (xs : Array T) : Option T :=
  xs[0]?
```

```lean
noncomputable def sortSquare
    (key : T → Int) :
    Square (listRep T) (listRep T) where
  impl := customSort (key)
  spec := sortSpec (key)
  commutes := sortCorrect (key)
```

**Say**

The left record packages customSort, sortSpec, and the required sortCorrect proof.
On the right, listRep fills in the generic Rep structure: arrays at runtime,
lists as their meaning, and toList as the decoder. These are the vertical arrows.

MaybeHead returns the first element, or none for an empty array. Its square uses
List.head? on lists and a checked proof, kept in the companion file. Both sides
return the same optional value, so the rightmost vertical arrow is identity.

The two squares share the middle array-to-list conversion. Their boundaries
match, so we can put them together. The composed implementation sorts and then
takes the head; the composed specification does the same with lists.

A reusable composition operation constructs the outer proof from the two
component proofs. We only need their types and the operation's checked laws:
implementations compose and specifications compose. No proof bodies need to be
opened. We still owe the sorting proof; the head square is checked in the companion.

## 8. The result is another checked square

Target: 4:10–4:40.

```lean
#check (compose : Square B C → Square A B → Square A C)
```

```lean
noncomputable def greatest (key : T → Int) :
    Square (listRep T) (optionRep T) :=
  compose (maybeHeadSquare) (sortSquare (key))
```

```lean
def greatestImpl (key : T → Int) : Array T → Option T :=
  maybeHead ∘ customSort (key)
```

**Say**

Compose takes two matching squares and returns another square. Greatest therefore
carries the program, its specification, and their proof together. Here listRep
means arrays represented as lists; optionRep uses identity decoding.

The last definition is the executable part: sort, then take the head. Lean checks
that greatestImpl equals greatest's impl field by unfolding definitions; no new
correctness argument is needed. The full package is noncomputable because of its
specification, but this function runs. It returns the first record with greatest
key, or none for empty input.

Given checked pieces, composition builds the larger program and its proof.
Clients use that proof's type without inspecting its body.
