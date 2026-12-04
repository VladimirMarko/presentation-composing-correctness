# Correctness that composes: IPA version

Twenty-one slides, including a controlled bubble-sort animation. Planned delivery: 14:40 plus 20 seconds for a question or
pacing variation; rehearse to confirm. Pause to read and trace the code and diagrams.
Lean blocks match checked companion excerpts. Only the labelled reference exercise
contains a sorry; sorting correctness and specification existence remain explicit
assumptions. The archived extended opening is unchanged.

## 1. Correctness that composes

Target: 0:00–1:00.

**Say**

We want stronger assurance than passing tests. Our question is how to compose
programs while retaining the correctness arguments for their parts.

This talk is for programmers who have not used proof assistants. We will begin
with a code review, make the sorting contract explicit, and connect code to
that contract with a commuting square. Then we will compose two squares and
assess what this approach establishes and what work remains.

The emphasis is reuse of checked proofs. The example is deliberately small
enough to follow on the slides. It is not a demonstration of a completed,
verified sorting library.

## 2. Imagine reviewing this function

Target: 1:00–1:35.

**Say**

Imagine a colleague or an agent has submitted a function called customSort.
We are reviewing records with integer priorities: perhaps jobs waiting to run.
The key function reads a record's priority.

Correct with respect to what? The name suggests sorting, but a name is not a
contract. Keep that question in mind as we open the definition. For now, all we
have is an intention and some code to inspect.

## 3. An optimized sorting function?

Target: 1:35–2:15.

```lean
def customSort (key : T → Int) (xs : Array T) : Array T :=
  if xs.size < 16 then
    insertionSort (key) (xs)
  else
    mergeSort (key) (xs)
```

**Say**

For small arrays, use insertion sort; otherwise, use merge sort. To justify
customSort, we need the correctness of both algorithms and the fact that both
branches satisfy the same contract.

Set performance aside. Do both branches return the right answer?
Read the if and the two calls. Lean writes function arguments with a space
before parentheses and uses := for a definition. There is no need to learn the
whole language to follow this example.

## 4. A type checks the shape of the answer

Target: 2:15–2:35.

```lean
#check (customSort : (T → Int) → Array T → Array T)
```

**Say**

Hide the body and look at the type. Given an integer key function and an array
of records, the result is another array of the same record type. Take a moment
to read the signature. What does it actually promise?

## 5. These definitions have the same type

Target: 2:35–3:00.

```lean
def customSort (key : T → Int) (xs : Array T) : Array T :=
  #[]
```

```lean
def customSort (key : T → Int) (xs : Array T) : Array T :=
  xs
```

```lean
def customSort (key : T → Int) (xs : Array T) : Array T :=
  xs ++ xs
```

**Say**

These are three alternative definitions, not three sorting algorithms. The first
returns an empty array, the second returns the input unchanged, and the third
duplicates every record. Lean accepts each at this type. We need to specify more
than the types of the input and output.

## 6. Tests give examples; we need a general claim

Target: 3:00–3:45.

**Say**

Tests can expose mistakes. We should use them, including boundary cases such as
empty arrays, duplicate keys, and the branch threshold. But a selection of
passing examples does not establish an equation for every possible input.

Dijkstra wrote this in 1969. His observation motivates the next step. We want a universal claim, and
a proof the checker can inspect. This complements testing; it does not establish
that we chose the right requirements or modeled every part of a deployed system.

Source: [E. W. Dijkstra, Notes on Structured Programming, EWD249, p. 7](https://www.cs.utexas.edu/~EWD/transcriptions/EWD02xx/EWD249/EWD249.html).

## 7. Bubble sort should be simple, right?

Target: 3:45–4:15.

**Say**

Maybe we can compare our function with a reference that is easy to understand.
Press Play. The numbers are keys; the colors distinguish the records. Compare
neighbors and swap if the right key is greater. Repeat until a full pass makes
no swaps. Equal keys keep their input order.

The idea is simple. Now let us see what happens when we write the indices and
loop bounds.

## 8. Start with a reference implementation

Target: 4:15–4:45.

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

The same adjacent swaps, but now we must get the bounds right. This version
uses a fixed number of passes and skips the sorted suffix, instead of stopping
after a pass with no swaps.

The exclamation mark denotes indexing that can panic; the bounds here keep both
indices valid. We still need to justify the loops and preservation of records.
The reference makes the comparison precise, but it needs a correctness argument
too.

## 9. State the claim; supply its proof

Target: 4:45–5:30.

```lean
def AgreesWithReference (key : T → Int) : Prop :=
  customSort (key) = bubbleSort (key)
```

```lean
theorem customSort_agrees (key : T → Int) : AgreesWithReference (key) := by
  sorry
```

**Say**

We want customSort and bubbleSort to agree for every array, with the same key.
A comment can say this. Tests can compare examples. Lean lets us state the
equation as a proposition and ask for a proof of that proposition.

AgreesWithReference takes a key function and returns a proposition type.
The theorem below needs a value of that type: a proof. This connection between
propositions and types is the Curry–Howard correspondence.

Sorry is a deliberately unfinished hole. Lean warns but accepts it, so this
example is not a verified theorem. Remove the hole and supply a proof; Lean
checks the proof. Defining the claim alone establishes nothing.

## 10. Agreement still leaves questions

Target: 5:30–6:00.

**Say**

Even if we finish customSort_agrees, we have only shown that two implementations
agree. We still need to establish that bubble sort returns the right records in
the right order.

Stability is another requirement: do equal-key records keep their input order?
That is not obvious just from the implementation.

And our functions sort from high to low. Someone expecting the usual ascending
order could use either function incorrectly. Agreement would preserve that
surprise too. Let us state the intended behavior directly.

## 11. What exactly should sorting mean?

Target: 6:00–6:35.

```lean
[("🟥", 1), ("🟦", 2), ("🟨", 2)]
```

```lean
[("🟨", 2), ("🟦", 2), ("🟥", 1)]
```

```lean
[("🟦", 2), ("🟨", 2), ("🟥", 1)]
```

**Say**

Specify the result rather than another algorithm. Keep the same records, with
the same multiplicities, and place their keys in descending order.

The records here are strings containing colored squares, paired with integer
priorities. The key reads the second component of each pair.

There is still a choice. The blue and yellow records both have priority two.
Either order is sorted and preserves the records. If we also require stability,
their input order must be preserved. That picks one of the two outputs.

We choose stability so that the entire output list is uniquely determined.
The key remains an explicit argument.

## 12. One specification, written in Lean

Target: 6:35–7:25.

```lean
noncomputable def sortSpec (key : T → Int) (xs : List T) : List T :=
  theUnique (fun ys =>
    sameValues (xs) (ys) ∧
    descending (key) (ys) ∧
    stable (key) (xs) (ys))
```

**Say**

Read the three conditions line by line. SameValues preserves records and counts.
Descending compares their integer keys. Stable preserves the input order within
each equal-key group.

TheUnique selects the unique result satisfying those conditions. It is a
generic logical helper, not another sorting algorithm. Its use requires an
existence-and-uniqueness proof; the companion makes that an explicit assumption.

Noncomputable means this definition supplies no executable sorting procedure.
It describes the answer we want. A computable implementation can satisfy this
specification without evaluating the specification at runtime.

## 13. Two representations, one correctness law

Target: 7:25–8:35.

```tex
\operatorname{toList}\circ\operatorname{customSort}(key)
=\operatorname{sortSpec}(key)\circ\operatorname{toList}
```

```tex
(f\circ g)(x)\mathrel{:=}f(g(x))
```

**Say**

Our implementation uses arrays; our specification uses lists. We need to say how
those representations correspond. Each vertical arrow turns an array into a list.

Follow the upper route: sort the array, then convert it to a list. Follow the
lower route: convert the input, then apply the specification. The square commutes
when both routes give the same result for every input. Pause and trace each route.

The circle means function composition. Its definition is below the law:
apply the right-hand function first. Key is explicit on both sorting arrows.

This is the correctness claim we want. The picture records the implementations,
representations, and comparison in one place; it does not prove the claim by itself.

## 14. Package the proof behind an interface

Target: 8:35–9:45.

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

```tex
\operatorname{ofNat}\circ\operatorname{succ}=(+1)\circ\operatorname{ofNat}
```

**Say**

Generalize the sorting picture. A Rep contains a runtime type, a meaning type,
and a decoder. A Square contains two functions and a proof connecting them.

Beside the code is a different example: increment a natural number, then
interpret it as an integer; or interpret it first and add one. Point to the
types, the decoder arrows, and the two horizontal functions while reading
their corresponding fields.

The second equation states the same law using composition, as on the previous
slide. Here (+1) means the function that adds one.

The proof is a field too. Once it has been checked, users need its type, not its
implementation. This is an ordinary software interface idea applied to proofs.

These labels describe one comparison. In a longer chain, the lower function of
one square can be the upper function of another; they are not permanent roles.

## 15. Our sorting square

Target: 9:45–10:40.

```lean
def listRep (T : Type) : Rep where
  Runtime := Array T
  Meaning := List T
  decode := Array.toList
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

Now instantiate the generic records. ListRep says that arrays are represented
by lists, with toList as the decoder. That accounts for both vertical arrows.

SortSquare fills in customSort, sortSpec, and the required sortCorrect proof.
The key argument is shared by the two functions and their proof. Walk from
each field to its arrow in the diagram.

We have packaged the obligation, not made it disappear. SortCorrect is an
explicit input in the companion; the sorting algorithm has not been proved
here. Once supplied, later composition uses its type without inspecting its body.

## 16. Add one small operation

Target: 10:40–11:20.

```lean
def maybeHead (xs : Array T) : Option T :=
  xs[0]?
```

**Say**

MaybeHead returns the first array element, or none when the array is empty.
Option T makes that empty case visible in the type.

Its list counterpart is List.head?. Both return the same optional record, so
the output decoder is identity. The two adjacent squares share the middle
array-to-list conversion.

The head square and its proof are checked in the companion. The new operation
is small enough to understand independently. We now have the pieces needed to
sort and then select the first record.

## 17. Compose squares, including their proofs

Target: 11:20–12:20.

```lean
#check (compose : Square B C → Square A B → Square A C)
```

**Say**

Functions compose when their types match. Categories organize objects and
arrows with compatible composition and identities. Here our objects are
representations, and our arrows are these squares.

Read the type: a square from B to C, followed in the argument list by one from
A to B, produces a square from A to C. This follows the same right-to-left
order as function composition.

The combinator composes the upper functions and the lower functions. It builds
the outer commuting proof from the two existing proofs. We do not ask every
caller to reproduce that argument. Point to the matching middle vertical arrow,
then trace the outside of the combined diagram.

## 18. The result is another checked square

Target: 12:20–13:00.

```lean
noncomputable def greatest (key : T → Int) :
    Square (listRep T) (optionRep T) :=
  compose (maybeHeadSquare) (sortSquare (key))
```

**Say**

Greatest composes the sorting square with the head square. Its result type is
another Square: the program, its specification, and the proof travel together.

Descending stable sorting means the result is the earliest record with greatest
key, or none on empty input. Sorting is not the fastest way to find a maximum;
it is a small example of reusing already specified behavior.

The output is ready for another composition. Given checked pieces, the larger
correctness argument is assembled along with the larger program.

## 19. Run the implementation

Target: 13:00–13:35.

```lean
def greatestImpl (key : T → Int) : Array T → Option T :=
  maybeHead ∘ customSort (key)
```

**Say**

The full square contains a noncomputable specification. This ordinary function
is its executable implementation, reduced to sorting followed by maybeHead.

The companion checks that greatestImpl equals greatest's impl field by unfolding
definitions, using rfl. No new sorting proof or correctness argument is needed.
The examples use integers as records and the identity key function. The companion
checks the nonempty and empty cases by execution too.

This slide shows the result of extraction explicitly. It does not claim that
Lean automatically compiles any projection from a noncomputable package.
More general extraction machinery is a separate library question.

## 20. Conclusion: compose the program and its proof

Target: 13:35–13:55.

**Say**

The approach is to state the contract, package code with a checked proof, and
compose the resulting squares. Clients can reuse proofs without reopening their
bodies. We should also ask what adopting this approach costs.

## 21. Critical reflection

Target: 13:55–14:40.

**Say**

Composition lets us reuse checked proofs, and the executable projection agrees
with the square. Those benefits come with costs.

We still need to write many proofs. Adopting the approach also means rebuilding
or adapting existing code and libraries around squares; it is not a feature we
can simply switch on.

Lean adds another difficulty. A square can contain a noncomputable specification
alongside executable code, but extracting that code comfortably requires more
machinery. We want the verified structure without making ordinary execution
awkward.

Finally, a checked proof does not establish that we chose the right specification.
We still need to review whether it captures the intended requirements.
