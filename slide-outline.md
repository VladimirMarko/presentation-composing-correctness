# Composing correctness: opening script

An incremental talk script, through the introduction of the specification. **Screen** describes the visible reveal; **Say** is suggested spoken text. Keep diagram positions fixed between reveals. Place laws below diagrams, outside the arrows. The fuller [draft](handout.md) remains handout material. Later composition material is deferred to the continuation.

The initial language is familiar pseudocode. Lean excerpts are marked separately; they assume the named sorting implementations have been translated into Lean. They are not a standalone verified development. In particular, `sorry` deliberately leaves a proof unfinished.

## 1. The aim

**Screen**

> Software that obviously has no bugs, rather than software with no obvious bugs.

**Say**

We keep finding exploitable bugs in software. We'd like stronger grounds for trusting what we ship. How can we work toward that without making programming unbearable?

Let's start with a code review.

*Presenter note:* This is an aspiration. The concrete guarantee developed here will be correctness relative to a stated specification and assumptions, not absence of every possible bug.

## 2. Meet the code under review

**Screen**

```text
function customSort(xs, key) {
```

**Say**

Someone has implemented a function. Maybe a colleague; maybe an agent. For familiarity, let's say it's supposed to sort a list of records by an integer key, such as tasks by priority.

Call the element type `T`. We choose a function `key: T → Int` that tells us which integer to compare for each element.

Let's have a look.

*Presenter note:* Keep `key` explicit in signatures and calls through slide 6. Slide 7 will announce the convention for suppressing this argument. `Int` describes the comparison key, not the elements being rearranged.

## 3. Open the definition

**Screen**

```text
function customSort(xs, key) {
  const n = length(xs);
  if (n < 32) {
    return insertionSort(xs, key);
  } else if (n < 4096) {
    return heapSort(xs, key);
  } else {
    return mergeSort(xs, key);
  }
}
```

**Say**

Oh dear. Someone has tried to be clever. We now have three algorithms and some thresholds to choose between them.

Let's put aside whether this is faster. Is it even correct?

*Presenter note:* The thresholds are illustrative. The complexity lies inside the calls: shifting elements, heap invariants, splitting, and merging. Assume terminating functions returning fresh lists without changing their inputs, with a pure, total key function returning mathematical integers. Local mutation of a fresh copy is allowed; aliasing and overflow are outside this model.

## 4. Ask the type checker

**Screen**

Add the signature, then hide the body:

```text
function customSort(xs: List<T>, key: T → Int): List<T>
```

**Say**

Maybe a checked type can help. We give it a list of values of type `T` and a function that computes an integer key for each value. It returns a list of values of the same type.

That's something. But how much?

## 5. Try the wrong implementations

**Screen**

Keep the signature. Reveal these possible bodies one at a time:

```text
return [];
```

```text
return xs;
```

**Say**

Returning an empty list satisfies the type. So does returning the input unchanged.

The type checker has checked what we asked. We haven't asked enough.

## 6. Try tests

**Screen**

```text
const key = task => task.priority;
const urgent = {name: "urgent", priority: 1};
const normal = {name: "normal", priority: 2};
const later  = {name: "later",  priority: 3};
assert(customSort([later, urgent, normal], key) == [urgent, normal, later]);
```

Then reveal:

> “Program testing can be used to show the presence of bugs, but never to show their absence!”
>
> Edsger W. Dijkstra

**Say**

We could write tests. And we should: this test catches both of those mistakes.

But passing our selected examples doesn't establish the claim for every input. We want an argument that covers the cases we didn't run, too.

*Presenter note:* Quote source: [Dijkstra, *Structured programming*, §2.1](https://www.cs.utexas.edu/~EWD/transcriptions/EWD02xx/EWD268.html). The point here is the limit of sampling, not a rejection of testing or exhaustive checks on finite domains.

## 7. Choose a reference

**Screen**

Before drawing the arrows, reveal this notation convention:

**Fix `T` and `key: T → Int`. From here on, omit the repeated `key` argument.**

```text
customSort(xs) means customSort(xs, key)
```

Then collapse the function into an arrow and add the reference:

```text
List<T> ─── customSort ───▶ List<T>

List<T> ─── bubbleSort ───▶ List<T>
```

**Say**

Let's choose the element type and key function once. From now on, every sorting implementation and specification uses that same key, so we won't keep passing it on screen. A call to `key(x)` still means computing an element's key; we are only hiding the repeated parameter.

What if we write a second program that does the same job, but is easy to analyze?

What's an easy sort? Bubble sort: two nested loops. That sounds manageable.

*Presenter note:* The notation convention specializes each function to one fixed key; it does not remove the key from the API or claim independence from it. It applies to `bubbleSort`, the component sorts, `sortContract`, and `sortSpec` too. Read subsequent definitions in an enclosing scope containing this key. The arrows now have type `List<T> → List<T>` and make no correctness claim yet. The argument can be repeated for any choice of key, but each displayed equation uses the same fixed one on both sides.

## 8. Open the reference

**Screen**

```text
function bubbleSort(xs: List<T>): List<T> {
  const ys = copy(xs);
  for (let end = length(ys) - 1; end > 0; end--) {
    for (let i = 0; i < end; i++) {
      if (key(ys[i]) > key(ys[i + 1])) {
        const tmp = ys[i];
        ys[i] = ys[i + 1];
        ys[i + 1] = tmp;
      }
    }
  }
  return ys;
}
```

**Say**

Oh dear. Even this takes some thought. Are the bounds right? Does it preserve duplicates? Why do those passes leave the whole list sorted?

Maybe we can read it carefully and convince ourselves. Let's use it as our reference for now. How do we connect our custom implementation to it?

*Presenter note:* Zero-based indexed-list pseudocode; `copy` creates a fresh list. Each pass moves an element with a largest remaining key to `end`. Empty and singleton lists require no passes. These observations are not a checked correctness proof.

## 9. State the agreement

**Screen**

Return to the same two arrows. Add the equation below the diagram:

```text
List<T> ─── customSort ───▶ List<T>

List<T> ─── bubbleSort ───▶ List<T>
```

```text
customSort = bubbleSort
```

**Say**

We can require that these functions are equal: they return the same result for every input.

We aren't requiring the same code or the same execution time. We're specifying the behavior we want to preserve.

*Presenter note:* Equality here is mathematical equality of functions, not assignment or equality of function pointers. This is the first of the two diagram versions.

## 10. Name the general pattern

**Screen**

Start with the concrete signatures, then replace their labels:

```text
customSort: List<T> → List<T>       custom:    A → B
bubbleSort: List<T> → List<T>       reference: A → B
```

```text
A ───── custom ─────▶ B

A ──── reference ───▶ B
```

```text
custom = reference
```

**Say**

Nothing about this comparison requires lists or sorting. We have an implementation and a reference with the same input and output types.

Let's call those types `A` and `B`, and the functions `custom` and `reference`. In our sorting example, both `A` and `B` are `List<T>`; `T` still names the individual elements. For another problem, `A` and `B` could be different types.

*Presenter note:* This is a generalization, not a renaming of the element type. Return to the sorting names for the concrete proof obligation on the next slides.

## 11. A comment cannot enforce it

**Screen**

```text
// For every xs: customSort(xs) == bubbleSort(xs)
```

**Say**

We can write that in a comment. We can put tests underneath it. But the compiler ignores the comment, and the tests still cover only the inputs we try.

We want to write this claim in the language and require a checked justification before we accept the program.

## 12. Enter Lean

**Screen**

Show the same obligation in Lean:

```lean
theorem customSort_eq_bubbleSort :
    customSort = bubbleSort := by
  sorry
```

Highlight `sorry` and label it **proof missing**.

**Say**

Lean lets us write the equation as a theorem. The part after `by` must justify it.

For now, `sorry` says we've left that part unfinished. Lean warns us, but allows us to continue working. It is not a proof, and this isn't verified yet.

*Presenter note:* This excerpt assumes `customSort` and `bubbleSort` have type `List T → List T` for the fixed `T` and `key`. Lean accepts `sorry` even for false claims; completed verification must exclude it and other untrusted assumptions. See the [official Lean reference on `sorry`](https://lean-lang.org/doc/reference/latest/Tactic-Proofs/Tactic-Reference/#sorry).

## 13. Supply evidence, not just the claim

**Screen**

Keep the theorem. Add:

**Lean checks a proof. It does not decide every equation.**

**Say**

There is no general algorithm that can always decide whether two arbitrary programs compute the same function. Writing the equation doesn't make Lean discover the answer.

We have to give it a proof. Automation can help construct that proof, but the result still has to pass the checker.

*Presenter note:* Avoid promising that Lean detects every false claim automatically. Without admissions, an incomplete or invalid proof is rejected; a true statement may still be difficult to prove. Curry–Howard and the details of proof composition can wait for the continuation.

## 14. Notice the two obligations

**Screen**

1. Prove `customSort = bubbleSort`.
2. Establish that `bubbleSort` actually sorts.

**Say**

So now we have two problems. We need to prove that our custom implementation agrees with the reference. And we still haven't established that the reference is correct.

Correct with respect to what? So far, we've only moved that question to another piece of code.

## 15. Say what sorting means

**Screen**

Reveal the requirements separately:

- The output is in nondecreasing order of `key`.
- It contains the same values, with the same multiplicities.

**Say**

To write proofs, we need logic. Lean already gives us that. So let's use it to say what sorting means, without writing another sorting algorithm.

The output must be ordered by key. And it must preserve the actual records, including duplicates. Requiring order alone would allow our empty-list implementation again.

## 16. Define the first contract

**Screen**

```lean
def sortContract (input output : List T) : Prop :=
  output.Pairwise (fun x y => key x ≤ key y) ∧
  input.Perm output
```

**Say**

`Prop` means this is a proposition. The first part says that earlier elements have keys no greater than later ones. The second says that the output is a permutation of the input. The symbol in the middle means “and.”

This describes acceptable results. It doesn't tell us how to compute them.

*Presenter note:* Lean context: `variable {T : Type} (key : T → Int)`. Lean makes `key` a parameter of `sortContract`; as with the implementations, the presentation treats it as fixed. `Perm` preserves the values themselves and their multiplicities, not merely their integer keys. Keep `sortContract` for this sorting-specific predicate, `sortSpec` for the sorting-specific function introduced later, and `spec` for its generic role.

## 17. Discover the missing decision

**Screen**

```text
// Same task-priority key as before.

input:  [{name: "email", priority: 1}, {name: "call", priority: 1}]

output: [email, call]   ✓
output: [call, email]   ✓
```

Both outputs satisfy `sortContract`.

**Say**

These tasks have the same priority, but they are different tasks. Our contract permits either order.

That may be exactly what we want. But if their original order matters, we haven't said so. Writing the specification has exposed a decision we need to make.

*Presenter note:* `email` and `call` abbreviate the two records above. Agreement with bubble sort is stronger than this first contract: the displayed bubble sort never swaps equal-key neighbors, so it preserves their order. A conventional heap sort need not do so. Therefore the earlier custom/reference equality is an obligation that might be false, not a theorem we have established.

## 18. Add stability if it is required

**Screen**

Add one requirement:

**Values with equal keys keep their input order.**

Then refine the same definition by adding its final clause:

```lean
def sortContract (input output : List T) : Prop :=
  output.Pairwise (fun x y => key x ≤ key y) ∧
  input.Perm output ∧
  ∀ k : Int,
    output.filter (fun x => key x == k) =
    input.filter (fun x => key x == k)
```

**Say**

This is stable sorting. Pick any key and look only at the records with that key. Their sequence must be unchanged.

Neither version is universally the right contract. The first allows either order for ties; the second preserves it. For the rest of this example, let's use the stable version.

*Presenter note:* This replaces the earlier definition; do not load both under the same Lean name. The equality of filtered lists states stability without choosing a second ordering on `T`. Component algorithms must meet the chosen contract; the dispatcher's proof cannot repair an unstable branch. The example shown does not establish those proofs.

## 19. Introduce the sorting specification function

**Screen**

```text
sortSpec(xs) = the unique ys satisfying sortContract(xs, ys)
```

`sortContract`: which results are acceptable.

`sortSpec`: the uniquely determined stable result.

**Say**

With stability included, every input has exactly one acceptable output. We can call it `sortSpec(xs)`.

Both names belong to our sorting example. The contract states the requirements; the function names the result. We needed that distinction because the first contract allowed several results, while the stable contract determines one.

*Presenter note:* Existence and uniqueness need proofs in a formal development. The displayed definition is mathematical notation, not Lean code or a claimed completed construction. This sorting function is computable even though the description does not supply an algorithm. If we keep the weaker contract, use a relation describing allowed outputs instead of claiming that it determines a unique function; that extension can wait for the continuation.

## 20. Replace the custom arrow with the sorting specification

**Screen**

Return to the concrete layout from slide 9. Replace the top arrow first, then reveal the vertical identities:

```text
List<T> ───── sortSpec ─────▶ List<T>
   │                           │
   id                          id
   ▼                           ▼
List<T> ──── bubbleSort ────▶ List<T>
```

Then add the required law:

```text
id(sortSpec(xs)) = bubbleSort(id(xs))
```

**Say**

Our reference implementation now has a purpose stated independently of its loops.

The two routes through this diagram must agree. That's what it means for the square to commute. Here the vertical arrows do nothing, so the law is simply `sortSpec = bubbleSort`.

We still have to prove it. Once we have both proofs, `customSort = bubbleSort` and `bubbleSort = sortSpec`, we can connect the custom code to the stable sorting specification.

## 21. Generalize the names together

**Screen**

Recall the generalization from slide 10, now including the specification:

| Sorting example | General role |
|---|---|
| `List<T>` as input | `A` |
| `List<T>` as output | `B` |
| `customSort` | `custom` |
| `bubbleSort` | `reference` |
| `sortSpec` | `spec` |

Replace the labels in the same square:

```text
A ─────── spec ───────▶ B
│                      │
id                     id
▼                      ▼
A ──── reference ────▶ B
```

**Say**

`sortSpec` describes sorting. `spec` names the role that any specification function can play. Likewise, `A` and `B` name whole input and output types; they don't replace our element type `T`.

The pattern is independent of sorting. We have computations and a law connecting them. Next, we can ask how to build larger verified programs from smaller ones.

*Presenter note:* `id(x) = x`. This is the requested second diagram version, with `spec` replacing `custom` above `reference`. The square is a new view of the equation, not an additional correctness guarantee; nonidentity interpretation maps and compositional reuse will motivate its general form later.

**To be continued:** package implementations with their proofs, compose branch and sequencing proofs, and generalize the square to different representations.
