import { useRef, useState, useEffect, useCallback } from "react";

// A slow eight-bar loop. Schedule on the audio clock so the two voices stay in sync.
const harmony = [
  [50, 57, 61, 66],
  [50, 57, 61, 64],
  [45, 52, 59, 61],
  [45, 52, 57, 61],
  [42, 49, 56, 61],
  [42, 49, 57, 61],
  [40, 47, 54, 59],
  [40, 47, 56, 62],
];
const melody = [
  76, 0, 73, 71, 69, 0, 0, 0, 0, 0, 69, 71, 73, 0, 76, 0, 0, 0, 0, 0, 0, 0, 73,
  0, 71, 0, 68, 0, 0, 0, 0, 0, 69, 0, 73, 0, 76, 0, 80, 0, 78, 0, 76, 0, 73, 0,
  0, 0, 71, 0, 0, 0, 0, 68, 69, 0, 71, 0, 0, 0, 0, 0, 0, 0,
];

function instrument(ctx: AudioContext) {
  const master = ctx.createGain();
  master.gain.value = 0.16;
  master.connect(ctx.destination);
  const echo = ctx.createDelay();
  echo.delayTime.value = 0.57;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.28;
  master.connect(echo).connect(feedback).connect(echo);
  feedback.connect(ctx.destination);

  function note(
    pitch: number,
    when: number,
    level: number,
    duration: number,
    wave: OscillatorType = "sine",
  ) {
    const tone = ctx.createOscillator();
    tone.type = wave;
    tone.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0, when);
    envelope.gain.linearRampToValueAtTime(level, when + 0.04);
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    tone.connect(envelope).connect(master);
    tone.start(when);
    tone.stop(when + duration);
  }
  return note;
}

function soundtrack(ctx: AudioContext) {
  const note = instrument(ctx);
  let next = ctx.currentTime;
  let step = 0;
  function schedule() {
    next = Math.max(next, ctx.currentTime);
    while (next < ctx.currentTime + 0.6) {
      const chord = harmony[Math.floor(step / 8)];
      if (step % 8 === 0) note(chord[0] - 12, next, 0.58, 4);
      note(chord[[0, 1, 2, 3, 1, 2, 3, 2][step % 8]], next, 0.28, 2);
      if (melody[step]) note(melody[step], next, 0.21, 1.9, "triangle");
      next += 0.38;
      step = (step + 1) % melody.length;
    }
  }
  schedule();
  const timer = window.setInterval(schedule, 250);
  return () => {
    window.clearInterval(timer);
    void ctx.close();
  };
}

// Procedural thunder. Schedule the rumble just behind the bolt and reuse
// the music context so the sound switch also cuts off pending effects.
function thunder(ctx: AudioContext) {
  const at = ctx.currentTime + 0.5;
  const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const sound = ctx.createBufferSource();
  sound.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(450, at);
  filter.frequency.exponentialRampToValueAtTime(65, at + 2.6);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(0.27, at + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.1, at + 0.45);
  gain.gain.linearRampToValueAtTime(0.21, at + 0.62);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 2.9);
  sound.connect(filter).connect(gain).connect(ctx.destination);
  sound.start(at);
}

export function useMusic() {
  const player = useRef<{ ctx: AudioContext; stop: () => void } | null>(null);
  const [on, setOn] = useState(false);
  useEffect(() => () => player.current?.stop(), []);
  const rumble = useCallback(() => {
    if (player.current) thunder(player.current.ctx);
  }, []);
  function toggle() {
    if (player.current) {
      player.current.stop();
      player.current = null;
    } else {
      const ctx = new AudioContext();
      void ctx.resume();
      player.current = { ctx, stop: soundtrack(ctx) };
    }
    setOn(!!player.current);
  }
  return { on, toggle, rumble };
}

const scale = [57, 59, 61, 64, 66, 69, 71, 73];

export function useKeys() {
  const keys = useRef<{
    ctx: AudioContext;
    note: ReturnType<typeof instrument>;
  } | null>(null);
  useEffect(
    () => () => {
      void keys.current?.ctx.close();
      keys.current = null;
    },
    [],
  );
  return (index: number) => {
    if (!keys.current) {
      const ctx = new AudioContext();
      keys.current = { ctx, note: instrument(ctx) };
    }
    const { ctx, note } = keys.current;
    void ctx.resume();
    note(scale[index], ctx.currentTime, 0.58, 2.4, "triangle");
    note(scale[index] + 12, ctx.currentTime, 0.25, 1.9);
  };
}

export type Music = ReturnType<typeof useMusic>;
