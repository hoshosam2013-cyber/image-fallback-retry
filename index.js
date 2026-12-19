/** @typedef {Readonly<{ index: number | null, cycle: number }>} ImageAttempt */

/**
 * Track an ordered list of image candidates without loading them.
 * @param {number} candidateCount
 */
export function createImageFallback(candidateCount) {
  if (!Number.isSafeInteger(candidateCount) || candidateCount < 0) {
    throw new RangeError('candidateCount must be a non-negative safe integer');
  }

  /** @type {ImageAttempt} */
  let attempt = Object.freeze({ index: candidateCount > 0 ? 0 : null, cycle: 0 });

  return {
    current() {
      return attempt;
    },
    /** @param {ImageAttempt} failed */
    fail(failed) {
      if (failed !== attempt || attempt.index === null) return attempt;

      const nextIndex = attempt.index + 1;
      attempt = Object.freeze({
        index: nextIndex < candidateCount ? nextIndex : null,
        cycle: attempt.cycle,
      });
      return attempt;
    },
    /** @param {ImageAttempt} exhausted */
    retry(exhausted) {
      if (exhausted !== attempt || attempt.index !== null || candidateCount === 0) {
        return attempt;
      }

      attempt = Object.freeze({ index: 0, cycle: attempt.cycle + 1 });
      return attempt;
    },
  };
}

/**
 * Return the delay before restarting an exhausted cycle.
 * @param {number} cycle
 * @param {string} [key]
 */
export function retryDelayMs(cycle, key = '') {
  if (!Number.isSafeInteger(cycle) || cycle < 0) {
    throw new RangeError('cycle must be a non-negative safe integer');
  }

  let hash = 0;
  for (let index = 0; index < key.length; index += 1) {
    hash = (Math.imul(hash, 31) + key.charCodeAt(index)) | 0;
  }

  const baseMs = 15_000 * 2 ** Math.min(cycle, 3);
  const jitterMs = (hash >>> 0) % 5_000;
  return baseMs + jitterMs;
}
