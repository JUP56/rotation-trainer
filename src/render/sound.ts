/**
 * Optional sound, off by default. Every sound is synthesised here with the Web Audio API
 * (a few short tones), so there are no audio files and nothing from the game. The audio
 * context is only created after the player turns sound on (a click), as browsers require.
 */
import { lsGet, lsSet } from '../core/storage';

export type SoundName = 'ok' | 'bad' | 'proc' | 'crit' | 'interrupt';

const KEY = 'sound';
let ctx: AudioContext | null = null;
let enabled = lsGet(KEY) === '1';

const NOTES: Record<SoundName, { f: number; t: number; d: number; w: OscillatorType }[]> = {
  ok: [{ f: 660, t: 0, d: .09, w: 'sine' }, { f: 990, t: .07, d: .12, w: 'sine' }],
  bad: [{ f: 130, t: 0, d: .18, w: 'square' }],
  proc: [{ f: 523, t: 0, d: .1, w: 'triangle' }, { f: 659, t: .08, d: .1, w: 'triangle' }, { f: 784, t: .16, d: .18, w: 'triangle' }],
  crit: [{ f: 880, t: 0, d: .07, w: 'sine' }, { f: 1320, t: .06, d: .07, w: 'sine' }, { f: 1760, t: .12, d: .14, w: 'sine' }],
  interrupt: [{ f: 300, t: 0, d: .05, w: 'sawtooth' }, { f: 200, t: .04, d: .1, w: 'sawtooth' }],
};

export const sound = {
  get on(): boolean { return enabled; },
  set(v: boolean): void {
    enabled = v;
    lsSet(KEY, v ? '1' : '0');
    if (v) { this.play('ok'); }
  },
  play(name: SoundName): void {
    if (!enabled) return;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      ctx ??= new AC();
      if (ctx.state === 'suspended') void ctx.resume();
      const now = ctx.currentTime;
      for (const n of NOTES[name]) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = n.w; o.frequency.value = n.f;
        g.gain.setValueAtTime(0.0001, now + n.t);
        g.gain.exponentialRampToValueAtTime(0.12, now + n.t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
        o.connect(g).connect(ctx.destination);
        o.start(now + n.t); o.stop(now + n.t + n.d + 0.02);
      }
    } catch { /* sound is optional */ }
  },
};
