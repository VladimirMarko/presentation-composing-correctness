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
def AgreesWithReference (key : T → Int) : Prop :=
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

-- BEGIN 6-0
structure Rep where
  Runtime : Type
  Meaning : Type
  decode : Runtime → Meaning

structure Square (A B : Rep) where
  impl : A.Runtime → B.Runtime
  spec : A.Meaning → B.Meaning
  commutes : ∀ x, B.decode (impl (x)) = spec (A.decode (x))
-- END 6-0

variable {A B : Rep}
-- Either implementation may be chosen only when their specifications agree.
-- BEGIN 7-0
def choose (test : A.Runtime → Bool) (left right : Square A B)
    (sameSpec : left.spec = right.spec) : Square A B where
  impl := fun x => if test (x) then left.impl (x) else right.impl (x)
  spec := left.spec
  commutes := by
    intro x
    by_cases h : test (x) = true
    · simpa [h] using left.commutes (x)
    · simpa [h, sameSpec] using right.commutes (x)
-- END 7-0

-- Public interface laws: clients can use these without unfolding choose.
theorem choose_spec (test : A.Runtime → Bool) (left right : Square A B)
    (sameSpec : left.spec = right.spec) :
    (choose (test) (left) (right) (sameSpec)).spec = left.spec := rfl

theorem choose_impl (test : A.Runtime → Bool) (left right : Square A B)
    (sameSpec : left.spec = right.spec) (x : A.Runtime) :
    (choose (test) (left) (right) (sameSpec)).impl (x) =
      if test (x) then left.impl (x) else right.impl (x) := rfl

-- Sorting is an instance of the generic representation, not a separate structure.
abbrev listRep (T : Type) : Rep := ⟨Array T, List T, Array.toList⟩

section Sorting
variable (insertionSquare mergeSquare : Square (listRep T) (listRep T))
variable (sameSpec : insertionSquare.spec = mergeSquare.spec)
-- BEGIN 8-0
def verifiedSort :=
  choose (fun (xs : Array T) => xs.size < 16)
    (insertionSquare) (mergeSquare) (sameSpec)
-- END 8-0

variable (sortSpec : List T → List T) (key : T → Int)
variable (insertionCorrect : ∀ xs,
  (insertionSort (key) (xs)).toList = sortSpec (xs.toList))
variable (mergeCorrect : ∀ xs,
  (mergeSort (key) (xs)).toList = sortSpec (xs.toList))

def certifiedInsertion : Square (listRep T) (listRep T) :=
  ⟨insertionSort (key), sortSpec, insertionCorrect⟩
def certifiedMerge : Square (listRep T) (listRep T) :=
  ⟨mergeSort (key), sortSpec, mergeCorrect⟩

include insertionCorrect mergeCorrect
theorem customSort_correct (xs : Array T) :
    (customSort (key) (xs)).toList = sortSpec (xs.toList) := by
  simpa [verifiedSort, choose, certifiedInsertion, certifiedMerge, customSort, listRep] using
    (verifiedSort
      (certifiedInsertion (sortSpec) (key) (insertionCorrect))
      (certifiedMerge (sortSpec) (key) (mergeCorrect)) (rfl)).commutes (xs)
end Sorting

-- A non-sorting instance checks that the interface permits different input and
-- output carriers and non-identity representation maps.
abbrev counted : Rep := ⟨Nat, Int, Int.ofNat⟩
abbrev logical : Rep := ⟨Bool, Prop, fun b => b = true⟩
def alwaysTrue : Square counted logical where
  impl := fun _ => true
  spec := fun _ => True
  commutes := fun _ => propext (by simp)
example : (choose (fun (n : Nat) => n < 3) (alwaysTrue) (alwaysTrue) (rfl)).impl (4) = true := rfl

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
