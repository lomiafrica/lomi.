// How NomadMark runs the ring engine. The Android call dock's ring (ROADMAP 98, design/RingEngine.kt)
// runs it the same way; packages/contract/fixtures/voice-ring.json holds both numbers.

/** A still ring is drawn this far into its mood, once every piece has flipped in. */
export const STILL_SECONDS = 3;

/** How much of real time the ring uses. One slow drift, on every mark. */
export const RING_DRIFT = 0.28;
