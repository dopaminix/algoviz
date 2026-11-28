import { useEffect, useState } from 'react';

// Steps per second for each position of the speed slider.
export const SPEEDS = [1, 3, 8, 20, 50, 120, 300, 700, 1500, 4000];
export const DEFAULT_SPEED = 5; // index into SPEEDS

// Plays a run one step at a time on requestAnimationFrame.
//
// A run is { advance, commit, onEnd, speed }:
//   advance() applies the next step to the page's working copy and returns
//     false once there are no more steps;
//   commit() copies the working state into React state (once per frame, however
//     many steps that frame applied);
//   onEnd(reason) is called with 'done' or 'stopped'.
//
// Every frame adds elapsed time × speed to a step budget and applies that many
// steps, so speed is independent of the frame rate and fast speeds apply several
// steps per frame but render only once. The player knows nothing about sorting
// or grids: both pages use it.
export class Player {
  constructor(onStatus) {
    this.onStatus = onStatus; // receives 'running' | 'paused' | 'idle'
    this.run = null;
  }

  // With { paused: true } the run starts paused, ready for step().
  start(run, { paused = false } = {}) {
    this.stop();
    this.run = { ...run, budget: 1, last: performance.now(), paused };
    this.onStatus(paused ? 'paused' : 'running');
    if (!paused) this.run.frame = requestAnimationFrame(this.tick);
  }

  tick = (now) => {
    const run = this.run;
    if (!run || run.paused) return;
    // Cap the gap so a long pause (a hidden tab, a breakpoint) doesn't release a burst of steps.
    const elapsed = Math.min(now - run.last, 100);
    run.last = now;
    run.budget += (elapsed * run.speed) / 1000;
    let more = true;
    let applied = 0;
    while (run.budget >= 1 && more) {
      run.budget -= 1;
      more = run.advance();
      applied++;
    }
    if (applied) run.commit();
    if (more) run.frame = requestAnimationFrame(this.tick);
    else this.end('done');
  };

  setSpeed(speed) {
    if (this.run) this.run.speed = speed;
  }

  pause() {
    if (!this.run || this.run.paused) return;
    cancelAnimationFrame(this.run.frame);
    this.run.paused = true;
    this.onStatus('paused');
  }

  resume() {
    if (!this.run || !this.run.paused) return;
    this.run.paused = false;
    this.run.last = performance.now();
    this.run.budget = 1;
    this.onStatus('running');
    this.run.frame = requestAnimationFrame(this.tick);
  }

  // One step while paused.
  step() {
    const run = this.run;
    if (!run || !run.paused) return;
    const more = run.advance();
    run.commit();
    if (!more) this.end('done');
  }

  stop() {
    if (this.run) this.end('stopped');
  }

  end(reason) {
    const run = this.run;
    cancelAnimationFrame(run.frame);
    this.run = null;
    this.onStatus('idle');
    run.onEnd?.(reason);
  }
}

// React wrapper: the player instance lives for the component's lifetime, and
// `status` re-renders the page when a run starts, pauses or ends.
export function usePlayer() {
  const [status, setStatus] = useState('idle');
  const [player] = useState(() => new Player(setStatus));
  // Leaving the page stops the run.
  useEffect(() => () => player.stop(), [player]);
  return [player, status];
}
