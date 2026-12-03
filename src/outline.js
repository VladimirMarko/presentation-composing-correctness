import { marked } from 'marked';

// Keep code and speaker notes in the script so edits reach the live deck.
export function parseOutline(source, expectedFrames = 17) {
  const frames = new Map();
  for (const match of source.matchAll(/^## (\d+)\. (.+)\n([\s\S]*?)(?=^## \d+\.|$(?![\s\S]))/gm)) {
    const [, number, title, body] = match;
    const notes = body.split('**Say**')[1];
    if (!notes) throw new Error(`Frame ${number} has no spoken text`);
    frames.set(Number(number), {
      title,
      languages: [...body.matchAll(/```([^\n]*)\n([\s\S]*?)```/g)].map(block => block[1].trim()),
      codes: [...body.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map((block) => block[1].trimEnd()),
      notes: marked.parse(notes.trim()),
    });
  }
  if (frames.size !== expectedFrames) throw new Error(`Expected ${expectedFrames} outline frames, found ${frames.size}`);
  return frames;
}

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}
