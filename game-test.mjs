import { preview } from "vite";
import { chromium } from "playwright-core";
const server = process.argv[2]
  ? null
  : await preview({
      configFile: false,
      preview: { host: "127.0.0.1", port: 0 },
    });
const b = await chromium.launch({ channel: "msedge" });
try {
  await Promise.all(
    [375, 1366].map(async (width) => {
      const p = await b.newPage({
        viewport: { width, height: 800 },
        hasTouch: true,
      });
      p.setDefaultTimeout(6500);
      p.on("pageerror", (e) => console.log(e.message));
      await p.clock.install({ time: new Date("2028-12-15T12:00:00Z") });
      await p.goto(process.argv[2] || server.resolvedUrls.local[0], {
        waitUntil: "domcontentloaded",
      });
      await p.locator(".banks").waitFor();
      if (width === 375)
        await p.evaluate(() =>
          window.scrollTo({
            top: document.body.scrollHeight,
            behavior: "instant",
          }),
        );
      await p.waitForTimeout(400);
      console.log(
        width,
        await p.evaluate(() =>
          [0.05, 0.3, 0.5, 0.7, 0.95].map(
            (x) => document.elementFromPoint(innerWidth * x, 795)?.tagName,
          ),
        ),
      );
      const before = await p.evaluate(() => scrollY);
      await p.touchscreen.tap(width === 375 ? width / 2 : 65, 795);
      const c = p.locator(".gift-run canvas");
      await c.waitFor();
      await p.waitForTimeout(1200);
      if (
        !(await p.evaluate(
          (y) =>
            scrollY > y &&
            !document.querySelector("dialog[open]") &&
            document.querySelector(".gift-run").offsetWidth ===
              document.documentElement.clientWidth,
          before,
        ))
      )
        throw Error("Expected inline full-width game after scrolling");
      await p.waitForFunction(() => {
        const c = document.querySelector(".gift-run canvas");
        const data = c.getContext("2d").getImageData(312, 408, 34, 1).data;
        return data.some(
          (v, i) => i % 4 === 0 && v === 112 && data[i + 1] === 60,
        );
      });
      if (width === 375) await p.touchscreen.tap(170,640);
      else await p.keyboard.press("Space");
      const again = p.locator("#jump-tip button");
      await again.waitFor({ timeout: 8500 });
      console.log(width, await p.locator("#jump-tip").innerText());
      if (
        !(await again.evaluate((b) => b.parentElement.innerText.includes("3")))
      )
        throw Error("Jump failed");
      await again.click();
      await p.keyboard.press("Escape");
      await c.waitFor({ state: "detached" });
    }),
  );
} finally {
  await b.close();
  server?.httpServer.close();
}

