# Image Fallback Retry

Track image fallbacks when a screen has multiple candidates for the same image. Late or duplicate error callbacks cannot skip the current candidate. An exhausted list can restart with bounded backoff.

## Usage

Import `index.js` as an ES module. The library manages attempt state. Your app loads the image, renders the placeholder, and schedules or cancels retries.

```js
import { createImageFallback, retryDelayMs } from './index.js';

const candidates = ['image-primary.png', 'image-backup.png'];
const fallback = createImageFallback(candidates.length);
const first = fallback.current();
const backup = fallback.fail(first);
console.log(candidates[backup.index]); // 'image-backup.png'

const exhausted = fallback.fail(backup);
console.log(exhausted.index); // null, show a placeholder

const delay = retryDelayMs(exhausted.cycle, 'tile-a');
setTimeout(() => {
  if (fallback.current() !== exhausted) return;
  const next = fallback.retry(exhausted);
  if (next.index !== null) console.log(candidates[next.index]);
}, delay);
```

Pass the exact snapshot returned for the attempt to each callback. Create a fresh tracker when the candidate list changes. Stop pending timers when the screen or list changes. The delay starts at 15 seconds and the base doubles up to 120 seconds. An optional key adds 0–4,999 milliseconds of stable jitter.

Run `npm test` with Node.js 22 or later. No dependency installation is required.

Distributed under the [MIT License](./LICENSE).
