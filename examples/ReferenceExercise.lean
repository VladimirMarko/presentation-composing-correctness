import Slides

-- Deliberately unfinished teaching example. This file is never imported by
-- Slides.lean; the generic combinators and dispatcher proof admit no holes.
namespace Presentation
variable {T : Type} [Inhabited T]

-- BEGIN 3-1
theorem customSort_agrees (key : T → Int) : AgreesWithReference (key) := by
  sorry
-- END 3-1

end Presentation
