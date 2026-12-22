# GradePulse

A private-by-default, browser-local A/L study companion inspired by [A-L-Grade-helper](https://github.com/Produlx/A-L-Grade-helper).

Enter one to three unique subject names and integer marks from 0 to 100. Set a target per subject, download a PNG or save the attempt. The thresholds match the original script (A 75, B 65, C 55, S 35, W below 35). This is a practice tool. It does not predict admission or Z-scores.

Progress compares subjects in the latest attempt and plots the mean of saved attempt averages by local calendar month. Each attempt counts equally, even when subject counts differ. Personal best is the highest attempt average.

Use Study to choose an exam date or run a 25-minute session. Keep the tab open for the timer. Results are stored in IndexedDB on this browser. Clearing site data erases history and preferences.

## Development

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. Run `npm test` for grading tests and `npm run build` for type checks and production assets. With Microsoft Edge installed, run `node smoke.mjs` after building for a mobile browser check.

## Install and offline use

Serve dist at the root of an HTTPS origin or use `npm run preview` on localhost. Open once online and allow the service worker to finish caching. Use Install app or Add to Home Screen in a supporting browser. Development mode does not register a service worker.

English, Sinhala and Tamil labels live in labels.ts. Native-speaker review is welcome.

## Production

Vercel tracks main and runs `npm test && npm run build` before publishing dist to [GradePulse](https://gradepulse-three.vercel.app/).
