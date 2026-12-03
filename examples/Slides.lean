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

-- BEGIN 3-0
def customSort (key : T → Int) (xs : Array T) : Array T :=
  if xs.size < 16 then
    insertionSort (key) (xs)
  else
    mergeSort (key) (xs)
-- END 3-0

-- BEGIN 4-0
#check (customSort : (T → Int) → Array T → Array T)
-- END 4-0

namespace Counterexample0
set_option linter.unusedVariables false in
-- BEGIN 5-0
def customSort (key : T → Int) (xs : Array T) : Array T :=
  #[]
-- END 5-0
end Counterexample0

namespace Counterexample1
set_option linter.unusedVariables false in
-- BEGIN 5-1
def customSort (key : T → Int) (xs : Array T) : Array T :=
  xs
-- END 5-1
end Counterexample1

namespace Counterexample2
set_option linter.unusedVariables false in
-- BEGIN 5-2
def customSort (key : T → Int) (xs : Array T) : Array T :=
  xs ++ xs
-- END 5-2
end Counterexample2

-- BEGIN 8-0
def bubbleSort [Inhabited T] (key : T → Int)
    (xs : Array T) : Array T := Id.run do
  let mut ys := xs
  for pass in [0:xs.size] do
    for i in [0:xs.size - 1 - pass] do
      if key (ys[i]!) < key (ys[i + 1]!) then
        ys := ys.swapIfInBounds (i) (i + 1)
  return ys
-- END 8-0

-- A named proposition; defining it supplies no proof of its truth.
section Reference
variable [Inhabited T]
-- BEGIN 9-0
def AgreesWithReference (key : T → Int) : Prop :=
  customSort (key) = bubbleSort (key)
-- END 9-0
end Reference

-- Formal counterpart of the mathematical requirements on slide 11.
def sameValues (xs ys : List T) : Prop := xs.Perm (ys)

def descending (key : T → Int) (ys : List T) : Prop :=
  ys.Pairwise (fun x y => key (x) ≥ key (y))

def stable (key : T → Int) (xs ys : List T) : Prop :=
  ∀ k, ys.filter (fun x => key (x) == k) = xs.filter (fun x => key (x) == k)

-- Logical choice with an explicit existence-and-uniqueness obligation.
-- This is a generic operation, not a second sorting specification.
class UniqueSolution {V : Type} (condition : V → Prop) : Prop where
  existsUnique : ∃ x, condition (x) ∧ ∀ y, condition (y) → y = x

noncomputable def theUnique {V : Type} (condition : V → Prop)
    [proof : UniqueSolution condition] : V :=
  Classical.choose (proof.existsUnique)

-- The presentation does not prove this existence/uniqueness assumption.
section Specification
variable [∀ (key : T → Int) (xs : List T), UniqueSolution
  (fun ys => sameValues (xs) (ys) ∧ descending (key) (ys) ∧ stable (key) (xs) (ys))]

-- BEGIN 11-0
noncomputable def sortSpec (key : T → Int) (xs : List T) : List T :=
  theUnique (fun ys =>
    sameValues (xs) (ys) ∧
    descending (key) (ys) ∧
    stable (key) (xs) (ys))
-- END 11-0
end Specification

theorem composition_apply {A B C : Type} (f : B → C) (g : A → B) (x : A) :
    (f ∘ g) (x) = f (g (x)) := rfl

-- BEGIN 13-0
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
-- END 13-0

variable {A B C : Rep}

-- The generic sequential combinator, matching conaled's composition order.
def compose (second : Square B C) (first : Square A B) : Square A C where
  impl := second.impl ∘ first.impl
  spec := second.spec ∘ first.spec
  commutes := fun x =>
    (second.commutes (first.impl (x))).trans
      (congrArg (second.spec) (first.commutes (x)))

theorem compose_spec (second : Square B C) (first : Square A B) :
    (compose (second) (first)).spec = second.spec ∘ first.spec := rfl

theorem compose_impl (second : Square B C) (first : Square A B) :
    (compose (second) (first)).impl = second.impl ∘ first.impl := rfl

-- Concrete non-sorting square pictured beside the generic record on slide 13.
abbrev naturals : Rep := ⟨Nat, Int, Int.ofNat⟩
def incrementSquare : Square naturals naturals where
  impl := Nat.succ
  spec := fun n => n + 1
  commutes := by intro n; simp [naturals]

-- BEGIN 14-0
abbrev listRep (T : Type) : Rep where
  Runtime := Array T
  Meaning := List T
  decode := Array.toList
-- END 14-0

-- BEGIN 15-0
def maybeHead (xs : Array T) : Option T :=
  xs[0]?
-- END 15-0

abbrev optionRep (T : Type) : Rep := ⟨Option T, Option T, id⟩

-- The proof is checked once; clients only need its type.
theorem headCorrect (xs : Array T) : xs[0]? = xs.toList.head? := by
  simp [List.head?_eq_getElem?]

def maybeHeadSquare :
    Square (listRep T) (optionRep T) where
  impl := maybeHead
  spec := List.head?
  commutes := headCorrect

-- BEGIN 16-0
#check (compose : Square B C → Square A B → Square A C)
-- END 16-0

section Greatest
variable [∀ (key : T → Int) (xs : List T), UniqueSolution
  (fun ys => sameValues (xs) (ys) ∧ descending (key) (ys) ∧ stable (key) (xs) (ys))]

-- A component proof is an explicit input; no proof of sorting is claimed here.
variable (sortCorrect : ∀ (key : T → Int) (xs : Array T),
  (customSort (key) (xs)).toList = sortSpec (key) (xs.toList))

-- BEGIN 14-1
noncomputable def sortSquare
    (key : T → Int) :
    Square (listRep T) (listRep T) where
  impl := customSort (key)
  spec := sortSpec (key)
  commutes := sortCorrect (key)
-- END 14-1

-- Keep the supplied component proof out of the projected call site.
local notation "sortSquare" => Presentation.sortSquare (sortCorrect)

-- BEGIN 17-0
noncomputable def greatest (key : T → Int) :
    Square (listRep T) (optionRep T) :=
  compose (maybeHeadSquare) (sortSquare (key))
-- END 17-0

-- The executable projection, reduced so compilation does not depend on greatest.
-- BEGIN 18-0
def greatestImpl (key : T → Int) : Array T → Option T :=
  maybeHead ∘ customSort (key)
-- END 18-0

theorem greatestImpl_eq (key : T → Int) :
    greatestImpl (key) = (greatest (sortCorrect) (key)).impl := rfl

theorem greatest_impl (key : T → Int) :
    (greatest (sortCorrect) (key)).impl = maybeHead ∘ customSort (key) := rfl

theorem greatest_spec (key : T → Int) :
    (greatest (sortCorrect) (key)).spec = List.head? ∘ sortSpec (key) := rfl

theorem greatest_correct (key : T → Int) (xs : Array T) :
    (greatest (sortCorrect) (key)).impl (xs) =
      (List.head? ∘ sortSpec (key)) (xs.toList) :=
  (greatest (sortCorrect) (key)).commutes (xs)
end Greatest

#guard greatestImpl (id) (#[3, 1, 4, 2] : Array Int) = some 4
#guard greatestImpl (id) (#[] : Array Int) = none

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
def tieExample0 : List (String × Int) :=
-- BEGIN 10-0
[("🟥", 1), ("🟦", 2), ("🟨", 2)]
-- END 10-0

def tieExample1 : List (String × Int) :=
-- BEGIN 10-1
[("🟨", 2), ("🟦", 2), ("🟥", 1)]
-- END 10-1

def tieExample2 : List (String × Int) :=
-- BEGIN 10-2
[("🟦", 2), ("🟨", 2), ("🟥", 1)]
-- END 10-2

end Presentation
