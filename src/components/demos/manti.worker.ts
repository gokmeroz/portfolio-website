import binary from "../../assets/manti/decoder.wasm?url";
import weights from "../../assets/manti/stories260K.manti?url";
import pieces from "../../assets/manti/tok512.bin?url";

interface Runtime {
  memory: WebAssembly.Memory;
  _initialize(): void;
  load(): number;
  weights(): number;
  pieces(): number;
  tokens(): number;
  step(count: number): number;
  decode(count: number): number;
  output(): number;
}

const decoder = new TextDecoder();
const encoder = new TextEncoder();

// tok512.bin stores a maximum piece length followed by 512 scored byte strings.
// The C runtime handles output, including BOS, EOS and byte fallback.
function tokenizer(vocabulary: ArrayBuffer) {
  const table = new DataView(vocabulary);
  const ids = new Map<string, number>();
  const parts: string[] = [],
    scores: number[] = [];
  let at = 4;
  for (let i = 0; i < 512; i++) {
    scores.push(table.getFloat32(at, true));
    const length = table.getUint32(at + 4, true);
    const part = decoder.decode(new Uint8Array(vocabulary, at + 8, length));
    parts.push(part);
    if (i >= 259) ids.set(part, i);
    at += 8 + length;
  }
  return (prompt: string) => {
    const sequence: number[] = [];
    for (const ch of prompt ? " " + prompt : "") {
      const id = ids.get(ch);
      if (id !== undefined) sequence.push(id);
      else for (const byte of encoder.encode(ch)) sequence.push(3 + byte);
    }
    // Merge the highest scoring pair, resolving ties from left to right.
    for (;;) {
      let best = -1,
        pos = 0;
      for (let i = 0; i < sequence.length - 1; i++) {
        const id = ids.get(parts[sequence[i]] + parts[sequence[i + 1]]);
        if (id !== undefined && (best === -1 || scores[id] > scores[best])) {
          best = id;
          pos = i;
        }
      }
      if (best === -1) return [1, ...sequence];
      sequence.splice(pos, 2, best);
    }
  };
}

async function download(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw Error();
  return response.arrayBuffer();
}

async function boot() {
  const [wasm, model, vocab] = await Promise.all(
    [binary, weights, pieces].map(download),
  );
  if (model.byteLength !== 1040192 || vocab.byteLength !== 6227) throw Error();
  const { instance } = await WebAssembly.instantiate(wasm);
  const m = instance.exports as unknown as Runtime;
  m._initialize();
  new Uint8Array(m.memory.buffer, m.weights(), model.byteLength).set(
    new Uint8Array(model),
  );
  new Uint8Array(m.memory.buffer, m.pieces(), vocab.byteLength).set(
    new Uint8Array(vocab),
  );
  if (m.load() !== 0) throw Error();
  return { m, encode: tokenizer(vocab) };
}

let runtime: ReturnType<typeof boot> | undefined;
self.onmessage = async ({
  data: { prompt, instant },
}: MessageEvent<{ prompt: string; instant: boolean }>) => {
  try {
    const { m, encode } = await (runtime ??= boot());
    const tokens = encode(prompt);
    if (tokens.length > 56) {
      self.postMessage({
        error: "Try a shorter prompt. This demo fits 56 input tokens.",
      });
      return;
    }
    new Uint32Array(m.memory.buffer, m.tokens(), tokens.length).set(tokens);
    let text = prompt;
    let ms = 0;
    const reference = [403, 407, 261, 378];
    let matches = tokens.length === 1;
    for (let i = 1; i <= 40; i++) {
      const start = performance.now();
      const id = m.step(tokens.length + i - 1);
      if (id < 0) throw Error();
      if (i <= reference.length && id !== reference[i - 1]) matches = false;
      const length = m.decode(tokens.length + i);
      if (length >= 0)
        text = decoder.decode(
          new Uint8Array(m.memory.buffer, m.output(), length),
        );
      ms += performance.now() - start;
      const done = id === 2 || i === 40 || (i >= 24 && /[.!?]$/.test(text));
      self.postMessage({
        text,
        count: i,
        ms: Math.round(ms),
        done,
        matched: matches && i >= reference.length,
      });
      if (done) break;
      // Pace the display independently of the measured decoder time.
      if (!instant) await new Promise((resolve) => setTimeout(resolve, 38));
    }
  } catch {
    runtime = undefined;
    self.postMessage({
      error:
        "The decoder couldn’t start. Check your connection and WebAssembly support, then try again.",
    });
  }
};
