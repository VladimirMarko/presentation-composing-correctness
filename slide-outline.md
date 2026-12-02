# Composing correctness in five minutes

Eight static slides. Estimated pacing: 4:40, with 20 seconds spare; rehearse to
confirm. The longer opening remains in `extended-outline.md` and `?extended=1`.
All code in this short talk is illustrative pseudocode, not a checked implementation.

## 1. Is this sorting function correct?

Target: 0:00–0:25.

```text
customSort(xs: List<T>, key: T → Int): List<T> {
  if (length(xs) < 16) return insertionSort(xs, key);
  if (looksNearlySorted(xs, key)) return repairRuns(xs, key);
  return mergeRuns(splitAndSort(xs, key), key);
}
```

**Say**

We want stronger assurance than passing tests. Imagine reviewing this sorting
function from a colleague or an agent. Someone tried to be clever. Does it even
sort correctly? Correct with respect to what?

Think of tasks with an integer priority. Fix the element type T and the key
function now; from the next slide, we omit the repeated key argument everywhere.
We want highest priority first.

## 2. Start with a reference implementation

Target: 0:25–0:50.

```text
bubbleSort(xs) {
  ys = copy(xs);
  for (end = length(ys) - 1; end > 0; end--) {
    for (i = 0; i < end; i++) {
      if (key(ys[i]) < key(ys[i + 1])) swap(ys, i, i + 1);
    }
  }
  return ys;
}
```

**Say**

We could compare it with a reference implementation: bubble sort. This copies
the input and swaps adjacent values into descending order. Equal keys stay in
input order. It is simpler, although the loops still take some thought.
We want our custom function to produce exactly the same result, for every input.

## 3. Make the compiler check the claim

Target: 0:50–1:25.

```text
customSort = bubbleSort
```

```text
agreement: Proof(customSort = bubbleSort)
```

**Say**

We could write this equation in a comment and put tests underneath. Tests can
find counterexamples, but testing selected inputs does not prove the equation
for all inputs. We need a language such as Lean or Agda where this claim can
have a compiler-checked proof.

There is no general algorithm that decides arbitrary program equivalence.
We supply evidence and the checker verifies it. This declaration shows the
proof we owe; it is not itself a proof. Our custom implementation might fail it.

## 4. Replace the reference with a specification

Target: 1:25–2:05.

```text
sortSpec(xs) = the unique ys such that:
  ys contains exactly the same values as xs, with multiplicities;
  keys in ys are nonincreasing;
  equal-key values retain their input order.
```

```text
customSort = sortSpec
```

**Say**

We still have to justify bubble sort. Since proofs already require logic, use
that logic to say what sorting means directly: preserve the values, put higher
keys first, and preserve input order for ties.

Without the last clause, two different tasks with the same priority could appear
in either order. With it, there is one specified result. Existence and uniqueness
need justification too. This is a mathematical specification, not another loop
to inspect. We now owe a proof against this specification.

## 5. Different representations give us a square

Target: 2:05–2:45.

```text
toList(customSort(xs)) = sortSpec(toList(xs))
```

**Say**

An optimized implementation might use arrays while the specification uses lists.
The functions no longer have the same type, so plain equality will not do.
The vertical arrows translate representations.

Go across and then down: sort the array and read it as a list. Go down and then
across: read the input as a list and apply the specification. The results must
agree for every input. That is all a commutative square means.

From here, customSort names an array implementation. We require its proof;
we have not proved the earlier dispatcher correct.

## 6. Package the square and its proof

Target: 2:45–3:15.

```text
sort = checkedSquare({
  impl: customSort,  spec: sortSpec,
  inputView: toList, outputView: toList,
  proof: sortCorrect
})
```

**Say**

Package the implementation, specification, representation maps, and evidence of
this law together. The constructor checks that the proof has the required type.
Here sortCorrect is a required proof, not a placeholder that earns correctness.

This is one small building block. The interface exposes everything needed to
combine it with another checked block. The same structure works for arbitrary
input and output types, not only sorting.

## 7. Compose sort with maybeHead

Target: 3:15–4:10.

```text
toList(customSort(xs)) = sortSpec(toList(xs))
maybeHead(ys) = maybeHeadSpec(toList(ys))
```

```text
maybeHead(customSort(xs))
  = maybeHeadSpec(toList(customSort(xs)))  // head proof
  = maybeHeadSpec(sortSpec(toList(xs)))   // sort proof
```

**Say**

Now add a checked maybeHead: return the first element, or None if empty. Its
specification does the same for lists. Both return the same optional value type,
so that last vertical arrow is identity: leave the result unchanged.

Call this second package maybeHeadSquare. The squares share the same middle
representation map, so they fit together.
The outer program sorts and then takes the head. The outer specification does
the same on lists.

Its proof is two substitutions. Apply the head proof to the sorted array.
Then use the sort proof inside maybeHeadSpec. These are exactly the two local
laws we already supplied. Composition constructs the proof of the outer square.

## 8. Build greatest from the checked pieces

Target: 4:10–4:40.

```text
greatest = compose(maybeHeadSquare, sort)
```

```text
greatest.impl(xs) = greatest.spec(toList(xs))
```

**Say**

The combinator returns a new package: implementation, specification, and proof.
For this example it returns None for empty input, otherwise the earliest input
value with the greatest key. It need not be the fastest way to find that value.

This is the bottom-up approach behind Felix and conaled: prove the small pieces,
then use combinators that build larger programs and their correctness proofs
together. Functions compose; these proof-carrying squares compose too. The
result is correctness with respect to the specification we actually wrote.
