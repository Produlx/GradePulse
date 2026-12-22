import { preview } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const server = await preview({
  configFile: false,
  preview: { host: "127.0.0.1", port: 0 },
});
const b = await chromium.launch({ channel: "msedge" });
try {
  for (const width of [375, 1366]) {
    const p = await b.newPage({
      viewport: { width, height: 800 },
      deviceScaleFactor: width === 375 ? 1 : 0.6,
      timezoneId: "Asia/Colombo",
    });
    p.setDefaultTimeout(6000);
    await p.route("**/api/streams", (r) =>
      r.fulfill({ json: { year: 2025, names: [] } }),
    );
    await p.route("**/auth/v1/settings", (r) =>
      r.fulfill({ json: { external: { google: true } } }),
    );
    await p.clock.install({ time: new Date("2028-11-30T23:59:30+05:30") });
    await p.goto(server.resolvedUrls.local[0]);
    await p.locator("nav").waitFor();
    assert.equal(await p.locator(".winter").count(), 0);
    await p.clock.fastForward(32000);
    await p.locator(".sleigh").waitFor();
    const first = await p.locator(".flight").elementHandle();
    await p.clock.fastForward(15000);
    await p.waitForFunction((el) => !el.isConnected, first);
    await p.addStyleTag({ content: ".flight>div{animation:none;left:40%}" });
    if (width === 375) await p.getByLabel("Theme").click();
    await p.getByLabel("A/L stream").selectOption("science");
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await p.screenshot({ path: "winter" + width + ".tmp.png" });
    await p.clock.setSystemTime(new Date("2028-12-31T23:59:50+05:30"));
    await p.evaluate(() => window.dispatchEvent(new Event("focus")));
    await p.clock.fastForward(12000);
    await p.locator(".winter").waitFor({ state: "detached" });
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.clock.setSystemTime(new Date("2029-12-15T00:00:00+05:30"));
    await p.reload();
    await p.locator(".banks").waitFor();
    assert.equal(await p.locator(".sleigh").count(), 0);
    console.log(
      width,
      "December boundaries, 15s flight repeat and reduced motion passed",
    );
  }
} finally {
  await b.close();
  await server.close();
}
