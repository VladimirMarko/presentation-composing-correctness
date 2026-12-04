// Shared metadata for routing, selection, rendering, and PDF export.
export const decks = [
  {
    id: 'walkthrough', title: 'Walkthrough', frames: 19,
    description: 'The 15-minute talk follows a sorting function from code review to compositional correctness.',
    outline: '../slide-outline.md', renderer: 'standard',
  },
  {
    id: 'ipa', title: 'IPA', frames: 21,
    description: 'The IPA adaptation adds an explicit introduction and a closing critical reflection.',
    outline: '../ipa-outline.md', renderer: 'standard', options: { ipa: true }, bubbleSort: true,
  },
  {
    id: 'early-draft', title: 'Early draft', frames: 21, handout: true,
    description: 'The archived presentation preserves the earlier opening and examples.',
    outline: '../extended-outline.md', renderer: 'extended',
  },
];

export const findDeck = id => decks.find(deck => deck.id === id);
