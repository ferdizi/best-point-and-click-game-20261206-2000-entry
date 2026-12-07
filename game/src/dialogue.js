// The Lantern Widow — dialogue: a queue of lines with a fast typewriter.
// A click completes the line, the next click advances. In staged shots the
// line is shown whole at once.

export function makeDialogue() {
  return { queue: [], current: null, shown: 0, done: false };
}

// Say a line: replace whatever is showing. `instant` shows it whole (staged shots).
export function say(dialogue, speaker, text, instant = false) {
  dialogue.current = { speaker, text };
  dialogue.shown = instant ? text.length : 0;
  dialogue.done = instant;
  dialogue.queue = [];
}

// Queue a line to play after the current one.
export function queueLine(dialogue, speaker, text) {
  dialogue.queue.push({ speaker, text });
}

export function tickDialogue(dialogue, dt) {
  if (!dialogue.current || dialogue.done) return;
  const speed = 90; // characters per second
  dialogue.shown = Math.min(
    dialogue.current.text.length,
    dialogue.shown + speed * dt,
  );
  if (dialogue.shown >= dialogue.current.text.length) dialogue.done = true;
}

// A click on the dialogue box: complete the line, or advance to the next.
export function clickDialogue(dialogue) {
  if (!dialogue.current) return false;
  if (!dialogue.done) {
    dialogue.shown = dialogue.current.text.length;
    dialogue.done = true;
    return true;
  }
  const next = dialogue.queue.shift();
  if (next) {
    dialogue.current = next;
    dialogue.shown = 0;
    dialogue.done = false;
    return true;
  }
  dialogue.current = null;
  dialogue.shown = 0;
  dialogue.done = false;
  return true;
}

export function dialogueOpen(dialogue) {
  return dialogue.current !== null;
}

export function visibleText(dialogue) {
  if (!dialogue.current) return '';
  return dialogue.current.text.slice(0, Math.floor(dialogue.shown));
}
