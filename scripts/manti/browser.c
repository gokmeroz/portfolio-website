/* Thin WebAssembly adapter to Mantı's unmodified portable C runtime.
 * One module instance per worker. All offsets refer to exported linear memory. */
#include "manti/model.h"
#include "manti/greedy.h"
#include "manti/detokenize.h"
#include <stdlib.h>
#include <string.h>

#define EXPORT(name) __attribute__((export_name(#name)))
#define CAPACITY 96

static unsigned char checkpoint[1040192], tokenizer[6227], text[CAPACITY * 32];
static uint32_t ids[CAPACITY];
static MantiModel model;
static MantiVocab *vocab;
static float *scratch;
static size_t floats;

typedef struct { const unsigned char *ptr; size_t left; } Bytes;

static int read_bytes(void *source, unsigned char *dst, size_t count) {
    Bytes *bytes = source;
    if (count > bytes->left) return -1;
    memcpy(dst, bytes->ptr, count);
    bytes->ptr += count;
    bytes->left -= count;
    return 0;
}

EXPORT(weights) unsigned char *weights(void) { return checkpoint; }
EXPORT(pieces) unsigned char *pieces(void) { return tokenizer; }
EXPORT(tokens) uint32_t *tokens(void) { return ids; }
EXPORT(output) unsigned char *output(void) { return text; }

EXPORT(load) int load(void) {
    Bytes weights = { checkpoint, sizeof checkpoint };
    Bytes pieces = { tokenizer, sizeof tokenizer };
    if (model.weights || manti_model_load(&model, read_bytes, &weights, weights.left))
        return -1;
    if (model.decoder.vocab_size != 512) return -1;
    vocab = manti_vocab_load(read_bytes, &pieces, pieces.left, model.decoder.vocab_size);
    floats = manti_greedy_scratch_f32(&model.decoder, CAPACITY);
    if (!vocab || !floats) return -1;
    scratch = calloc(floats, sizeof(float));
    return scratch ? 0 : -1;
}

EXPORT(step) int step(size_t count) {
    if (!scratch || !count || count >= CAPACITY || ids[count-1] == 2) return -1;
    MantiGreedyStop stop = manti_greedy_f32(ids, CAPACITY, &count, 1, 2,
                                           &model.decoder, scratch, floats);
    return stop == MANTI_GREEDY_ERROR ? -1 : (int)ids[count-1];
}

EXPORT(decode) int decode(size_t count) {
    size_t length = 0;
    if (!scratch || count > CAPACITY) return -1;
    MantiTextStatus status = manti_detokenize(vocab, ids, count, text, sizeof text, &length);
    return status == MANTI_TEXT_OK ? (int)length : -1;
}
