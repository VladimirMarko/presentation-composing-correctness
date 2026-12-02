import Std

/- Supporting executable algorithms. The talk hides these bodies, not their meaning.
   The wrappers use lists internally; no array-performance claim is made. -/
namespace Presentation
variable {T : Type}

def insertBy (key : T → Int) (x : T) : List T → List T
  | [] => [x]
  | y :: ys => if key (x) ≥ key (y) then x :: y :: ys
               else y :: insertBy (key) (x) (ys)

def insertionList (key : T → Int) : List T → List T
  | [] => []
  | x :: xs => insertBy (key) (x) (insertionList (key) (xs))

def insertionSort (key : T → Int) (xs : Array T) : Array T :=
  (insertionList (key) (xs.toList)).toArray

def mergeSort (key : T → Int) (xs : Array T) : Array T :=
  (xs.toList.mergeSort (fun x y => key (x) ≥ key (y))).toArray

-- BEGIN 1-0
def customSort (key : T → Int) (xs : Array T) : Array T :=
  if xs.size < 16 then
    insertionSort (key) (xs)
  else
    mergeSort (key) (xs)
-- END 1-0

-- BEGIN 2-0
def bubbleSort [Inhabited T] (key : T → Int)
    (xs : Array T) : Array T := Id.run do
  let mut ys := xs
  for pass in [0:xs.size] do
    for i in [0:xs.size - 1 - pass] do
      if key (ys[i]!) < key (ys[i + 1]!) then
        ys := ys.swapIfInBounds (i) (i + 1)
  return ys
-- END 2-0

-- A named proposition; defining it supplies no proof of its truth.
section Reference
variable [Inhabited T]
-- BEGIN 3-0
def agreesWithReference (key : T → Int) : Prop :=
  customSort (key) = bubbleSort (key)
-- END 3-0
end Reference

-- Formal counterpart of the mathematical requirements on slide 4.
def sameValues (xs ys : List T) : Prop := xs.Perm (ys)

def descending (key : T → Int) (ys : List T) : Prop :=
  ys.Pairwise (fun x y => key (x) ≥ key (y))

def stable (key : T → Int) (xs ys : List T) : Prop :=
  ∀ k, ys.filter (fun x => key (x) == k) = xs.filter (fun x => key (x) == k)

-- BEGIN 4-1
def sortContract (key : T → Int) (xs ys : List T) : Prop :=
  sameValues (xs) (ys) ∧
  descending (key) (ys) ∧
  stable (key) (xs) (ys)
-- END 4-1

-- Existence and uniqueness are obligations, not established by this file.
noncomputable def specification (key : T → Int)
    (existsUnique : ∀ xs, ∃ ys, sortContract (key) (xs) (ys) ∧
      ∀ zs, sortContract (key) (xs) (zs) → zs = ys)
    (xs : List T) : List T :=
  Classical.choose (existsUnique (xs))

-- Standard Lean composition notation, and the equivalence of the two slide laws.
theorem composition_apply {A B C : Type} (f : B → C) (g : A → B) (x : A) :
    (f ∘ g) (x) = f (g (x)) := rfl

theorem square_forms (key : T → Int) (sortSpec : List T → List T) :
    (Array.toList ∘ customSort (key) = sortSpec ∘ Array.toList) ↔
    (∀ xs, (customSort (key) (xs)).toList = sortSpec (xs.toList)) := by
  constructor
  · intro h xs; exact congrFun (h) (xs)
  · intro h; exact funext (h)

section Squares
variable (sortSpec : List T → List T)

-- BEGIN 6-0
structure SortSquare (sortSpec : List T → List T) where
  impl : Array T → Array T
  proof : ∀ xs, (impl (xs)).toList = sortSpec (xs.toList)
-- END 6-0

-- Both branches share the specification in their type. The runtime test may be
-- arbitrary: no specification-level test is needed when either branch suffices.
-- BEGIN 7-0
def choose (test : Array T → Bool)
    (left right : SortSquare sortSpec) : SortSquare sortSpec where
  impl := fun xs =>
    if test (xs) then left.impl (xs) else right.impl (xs)
  proof := by
    intro xs
    by_cases h : test (xs) = true
    · simpa [h] using left.proof (xs)
    · simpa [h] using right.proof (xs)
-- END 7-0

variable (insertionSquare mergeSquare : SortSquare sortSpec)
-- BEGIN 8-0
def verifiedSort : SortSquare sortSpec :=
  choose (sortSpec) (fun xs => xs.size < 16) (insertionSquare) (mergeSquare)
-- END 8-0

-- Branch implementations and their correctness are supplied as explicit inputs.
-- The theorem below establishes the dispatcher from those inputs, for every xs.
variable (key : T → Int)
variable (insertionCorrect : ∀ xs,
  (insertionSort (key) (xs)).toList = sortSpec (xs.toList))
variable (mergeCorrect : ∀ xs,
  (mergeSort (key) (xs)).toList = sortSpec (xs.toList))

def certifiedInsertion : SortSquare sortSpec :=
  ⟨insertionSort (key), insertionCorrect⟩
def certifiedMerge : SortSquare sortSpec :=
  ⟨mergeSort (key), mergeCorrect⟩

include insertionCorrect mergeCorrect
theorem customSort_correct (xs : Array T) :
    (customSort (key) (xs)).toList = sortSpec (xs.toList) := by
  simpa [verifiedSort, choose, certifiedInsertion, certifiedMerge, customSort] using (verifiedSort (sortSpec)
    (certifiedInsertion (sortSpec) (key) (insertionCorrect))
    (certifiedMerge (sortSpec) (key) (mergeCorrect))).proof (xs)

end Squares

-- Executable regression examples only; these are not universal sorting proofs.
#guard customSort (id) (#[]) = #[]
#guard customSort (id) (#[3, 1, 3, 2]) = #[3, 3, 2, 1]
#guard customSort (id) (((List.range 20).map (Int.ofNat)).toArray) =
  ((List.range 20).reverse.map (Int.ofNat)).toArray
#guard customSort (Prod.snd) (#[("first", 2), ("low", 1), ("second", 2)]) =
  #[("first", 2), ("second", 2), ("low", 1)]
#guard customSort (fun _ : Nat => 0) ((List.range 16).toArray) = (List.range 16).toArray
#guard bubbleSort (id) (#[3, 1, 3, 2]) = #[3, 3, 2, 1]
#guard bubbleSort (id) (#[] : Array Int) = #[]
end Presentation
