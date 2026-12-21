# Mantı browser demo

The worker runs the portable FP32 decoder, greedy sampler and detokenizer from
[Mantı](https://github.com/gokmeroz/manti), compiled for WebAssembly. It uses a
small JS byte-pair encoder for typed prompts. The handheld is a visual frame.
All computation and timing take place on the visitor’s device.

The [external TinyLlamas checkpoint and vocabulary](https://huggingface.co/karpathy/tinyllamas/tree/0bd21da7698eaf29a0d7de3992de8a46ef624add/stories260K)
are distributed with [their notice](../../public/tinyllamas-license.txt).
The model is Andrej Karpathy’s stories260K, trained on TinyStories.
The decoder recomputes each full prefix, so the demo limits generation to
40 new tokens and 96 tokens total. Closing the project terminates the worker.

The three assets in `src/assets/manti` are prebuilt. The normal site build
needs neither Zig nor the other repository. To refresh them, use Zig 0.14.1
and a sibling Mantı checkout with runtime revision
`73bcac62725e05d7889e6a286f4f9d3f28a93b19`. Follow its
`docs/desktop-model.md` to download and export the verified FP32 weights.
Then run these commands in this repository.

```sh
sh scripts/manti/build.sh ../manti
node scripts/manti/verify.mjs
```

The test checks file hashes and both greedy token and byte sequences in
Mantı’s desktop reference from 2026-12-19.
