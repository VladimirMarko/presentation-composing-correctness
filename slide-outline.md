# Composing correctness: opening script

An incremental talk script, through the introduction of the specification. **Screen** describes the visible reveal; **Say** is suggested spoken text. Keep diagram positions fixed between reveals. The fuller [draft](README.md) remains handout material. Later composition material is deferred to the continuation.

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
customSort(xs)
```

**Say**

Someone has implemented a function. Maybe a colleague; maybe an agent. For familiarity, let's say it's supposed to sort a list of integers.

Let's have a look.

## 3. Open the definition

**Screen**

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

**Say**

Oh dear. Someone has tried to be clever. We now have three algorithms and some thresholds to choose between them.

Let's put aside whether this is faster. Is it even correct?

*Presenter note:* The thresholds are illustrative. The complexity lies inside the calls: shifting elements, heap invariants, splitting, and merging. Assume terminating functions on mathematical integers, returning fresh lists without changing their inputs. Local mutation of a fresh copy is allowed; aliasing and overflow are outside this model.

## 4. Ask the type checker

**Screen**

Add the signature, then hide the body:

```text
function customSort(xs: List<Int>): List<Int>
```

**Say**

Maybe a checked type can help. We give it a list of integers, and it returns a list of integers.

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
assert(customSort([3, 1, 2]) == [1, 2, 3]);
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

```text
A ─── customSort ───▶ B

A ─── bubbleSort ───▶ B
```

`A = B = List<Int>`

**Say**

What if we write a second program that does the same job, but is easy to analyze?

What's an easy sort? Bubble sort: two nested loops. That sounds manageable.

*Presenter note:* First collapse `customSort` into the top arrow, then reveal the reference below it. The arrows summarize input and output types; they make no correctness claim yet.

## 8. Open the reference

**Screen**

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

**Say**

Oh dear. Even this takes some thought. Are the bounds right? Does it preserve duplicates? Why do those passes leave the whole list sorted?

Maybe we can read it carefully and convince ourselves. Let's use it as our reference for now. How do we connect our custom implementation to it?

*Presenter note:* Zero-based indexed-list pseudocode; `copy` creates a fresh list. Each pass moves a largest remaining element to `end`. Empty and singleton lists require no passes. These observations are not a checked correctness proof.

## 9. State the agreement

**Screen**

Return to the same two arrows. Add the equation between them:

```text
A ─── customSort ───▶ B

 customSort = bubbleSort

A ─── bubbleSort ───▶ B
```

**Say**

We can require that these functions are equal: they return the same result for every input.

We aren't requiring the same code or the same execution time. We're specifying the behavior we want to preserve.

*Presenter note:* Equality here is mathematical equality of functions, not assignment or equality of function pointers. This is the first of the two diagram versions.

## 10. A comment cannot enforce it

**Screen**

```text
// For every xs: customSort(xs) == bubbleSort(xs)
```

**Say**

We can write that in a comment. We can put tests underneath it. But the compiler ignores the comment, and the tests still cover only the inputs we try.

We want to write this claim in the language and require a checked justification before we accept the program.

## 11. Enter Lean

**Screen**

Show the same definition and obligation in Lean:

```lean
def customSort (xs : List Int) : List Int :=
  if xs.length < 32 then
    insertionSort (xs)
  else if xs.length < 4096 then
    heapSort (xs)
  else
    mergeSort (xs)

theorem customSort_eq_bubbleSort :
    customSort = bubbleSort := by
  sorry
```

Highlight `sorry` and label it **proof missing**.

**Say**

Lean lets us write the equation as a theorem. The part after `by` must justify it.

For now, `sorry` says we've left that part unfinished. Lean warns us, but allows us to continue working. It is not a proof, and this isn't verified yet.

*Presenter note:* This excerpt assumes definitions of the four named component/reference functions. Parentheses around arguments are retained for familiarity. Lean accepts `sorry` even for false claims; completed verification must exclude it and other untrusted assumptions. See the [official Lean reference on `sorry`](https://lean-lang.org/doc/reference/latest/Tactic-Proofs/Tactic-Reference/#sorry).

## 12. Supply evidence, not just the claim

**Screen**

Keep the theorem. Add:

**Lean checks a proof. It does not decide every equation.**

**Say**

There is no general algorithm that can always decide whether two arbitrary programs compute the same function. Writing the equation doesn't make Lean discover the answer.

We have to give it a proof. Automation can help construct that proof, but the result still has to pass the checker.

*Presenter note:* Avoid promising that Lean detects every false claim automatically. Without admissions, an incomplete or invalid proof is rejected; a true statement may still be difficult to prove. Curry–Howard and the details of proof composition can wait for the continuation.

## 13. Notice the two obligations

**Screen**

1. Prove `customSort = bubbleSort`.
2. Establish that `bubbleSort` actually sorts.

**Say**

So now we have two problems. We need to prove that our custom implementation agrees with the reference. And we still haven't established that the reference is correct.

Correct with respect to what? So far, we've only moved that question to another piece of code.

## 14. Say what sorting means

**Screen**

Reveal the requirements separately:

- The output is in nondecreasing order.
- It contains the same integers, with the same multiplicities.

**Say**

To write proofs, we need logic. Lean already gives us that. So let's use it to say what sorting means, without writing another sorting algorithm.

The output must be ordered. And it must preserve the elements, including duplicates. Requiring order alone would allow our empty-list implementation again.

## 15. Define the specification

**Screen**

```lean
def specOfSort (input output : List Int) : Prop :=
  output.Pairwise (fun a b => a ≤ b) ∧
  input.Perm output
```

**Say**

`Prop` means this is a proposition. The first part says that earlier elements are no greater than later ones. The second says that the output is a permutation of the input. The symbol in the middle means “and.”

This describes the result. It doesn't tell us how to compute it.

*Presenter note:* This Lean definition uses `List.Pairwise` and `List.Perm`. A permutation preserves multiplicities, unlike equality of sets. Inputs are lists of integers, so stability among distinct records with equal keys is not part of this contract.

## 16. Turn that description into a specification arrow

**Screen**

```text
spec(xs) = the unique ys such that specOfSort(xs, ys)
```

**Say**

For any finite list of integers, there is exactly one nondecreasing permutation. We can call that result `spec(xs)`.

Now we have a mathematical function describing the answer, without choosing a sorting algorithm.

*Presenter note:* Existence and uniqueness need proofs in a formal development. `specOfSort` is a two-argument predicate; `spec` is the function characterized by it. They are not interchangeable. The displayed definition is mathematical notation, not Lean code or a claimed completed construction. This sorting function is computable even though this description does not supply an algorithm.

## 17. Replace the custom arrow with the specification

**Screen**

Use the same layout as slide 9. Replace the top arrow first, then reveal the vertical identities:

```text
A ─────── spec ───────▶ B
│                      │
id                     id
▼                      ▼
A ──── bubbleSort ────▶ B
```

Then add the required law:

```text
id(spec(xs)) = bubbleSort(id(xs))
```

**Say**

Our reference implementation now has a purpose stated independently of its loops.

The two routes through this diagram must agree. That's what it means for the square to commute. Here the vertical arrows do nothing, so the law is simply `spec = bubbleSort`.

We still have to prove that law. Once we have both proofs, `customSort = bubbleSort` and `bubbleSort = spec`, we can connect the custom code to the specification.

*Presenter note:* `A = B = List<Int>` as before, and `id(xs) = xs`. This is the requested second diagram version, with `spec` replacing `customSort` above the reference. Equality is symmetric, so either orientation gives the same obligation. The square is a new view of the equation, not an additional correctness guarantee; nonidentity interpretation maps and compositional reuse will motivate its general form later.

**To be continued:** package implementations with their proofs, compose branch and sequencing proofs, and generalize the square to different representations.
