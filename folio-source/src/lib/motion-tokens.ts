import { spring } from "motion";

/*
  The front door moves like paper on a table: picked up, turned, set down.
  Motion solves real springs; we hand the browser the result as CSS
  (a duration and a linear() curve), so the existing CSS states keep working.

  visualDuration = when it looks finished; bounce = how much it settles past.
*/
const springs = {
  paper: { visualDuration: 0.6, bounce: 0.06 },  // covers turn, cards flip, maps unfold
  lift: { visualDuration: 0.4, bounce: 0.1 },    // a light lift when a finger or cursor arrives
  settle: { visualDuration: 0.45, bounce: 0 },   // drawers, notes, captions: arrive and stay
  coin: { visualDuration: 0.9, bounce: 0.14 },   // a coin lands and rocks once
  reel: { visualDuration: 0.5, bounce: 0.12 },   // slot reels drop into place
} as const;

export type Turn = { stop: () => void };

// Turning to another folio: the same spring solver, stepped once per frame.
export function turnTo(from: number, to: number, onUpdate: (v: number) => void, onDone: () => void): Turn {
  const solver = spring({ keyframes: [from, to], visualDuration: 0.75, bounce: 0 });
  const start = performance.now();
  let frame = 0;
  const step = (now: number) => {
    const { value, done } = solver.next(now - start);
    // Finish once it is within half a pixel; the rest of a spring's tail can't be seen.
    if (done || Math.abs((value as number) - to) < 0.5) { onUpdate(to); onDone(); return; }
    onUpdate(value as number);
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return { stop: () => { cancelAnimationFrame(frame); onDone(); } };
}

export function applyMotionTokens(root: HTMLElement = document.documentElement) {
  for (const [name, options] of Object.entries(springs)) {
    const css = spring({ keyframes: [0, 1], ...options }).toString(); // "900ms linear(...)"
    const gap = css.indexOf(" ");
    root.style.setProperty(`--m-${name}-t`, css.slice(0, gap));
    root.style.setProperty(`--m-${name}-e`, css.slice(gap + 1));
  }
}
