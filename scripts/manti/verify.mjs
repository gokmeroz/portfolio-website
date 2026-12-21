import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";

const asset = (name) =>
  readFile(new URL("../../src/assets/manti/" + name, import.meta.url));
const { instance } = await WebAssembly.instantiate(await asset("decoder.wasm"));
const m = instance.exports;
m._initialize();
for (const [file, address, hash] of [
  [
    "stories260K.manti",
    m.weights(),
    "b56d72da972f74fe49204a4530dac43fea8491f383797f5c3b943117c5e7be6a",
  ],
  [
    "tok512.bin",
    m.pieces(),
    "037cb335abb25d1fa9e8ecae30ed2a3a8ace9302862ebcdc05d51a6bbb10c312",
  ],
]) {
  const data = await asset(file);
  assert.equal(createHash("sha256").update(data).digest("hex"), hash);
  new Uint8Array(m.memory.buffer, address, data.length).set(data);
}
assert.equal(m.load(), 0);
// Mantı benchmarks/results/2026-12-19_desktop_prompts.json
for (const [prompt, expected, text] of [
  [[1], [403, 407, 261, 378], "Once upon a time"],
  [[1, 4, 7], [419, 432, 383, 286], "\x01\x04s, there was"],
]) {
  new Uint32Array(m.memory.buffer, m.tokens(), prompt.length).set(prompt);
  assert.deepEqual(
    expected.map((_, i) => m.step(prompt.length + i)),
    expected,
  );
  const bytes = m.decode(prompt.length + expected.length);
  assert.equal(
    new TextDecoder().decode(
      new Uint8Array(m.memory.buffer, m.output(), bytes),
    ),
    text,
  );
}
assert.equal(m.step(0), -1);
assert.equal(m.step(96), -1);
console.log("Mantı matched both reference sequences and UTF-8 outputs.");
