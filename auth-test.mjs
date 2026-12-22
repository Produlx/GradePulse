import { preview } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const server = await preview({
  configFile: false,
  preview: { host: "127.0.0.1", port: 0 },
});
const browser = await chromium.launch({ channel: "msedge" });
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(7000);
  const home = server.resolvedUrls.local[0];
  const records = [];
  await p.route("**/api/streams", (r) =>
    r.fulfill({ json: { names: [], year: 2025 } }),
  );
  await p.route("https://*.supabase.co/**", async (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (url.pathname.endsWith("/settings"))
      return route.fulfill({ json: { external: { google: true } } });
    if (url.pathname.endsWith("/authorize"))
      return route.fulfill({
        status: 302,
        headers: { location: home + "?code=mock" },
      });
    if (url.pathname.endsWith("/token"))
      return route.fulfill({
        json: {
          access_token: "test",
          refresh_token: "test",
          expires_in: 3600,
          token_type: "bearer",
          user: {
            id: "student",
            user_metadata: {
              full_name: "Demo Student",
              picture: "https://lh3.googleusercontent.com/test-avatar",
            },
          },
        },
      });
    if (url.pathname.endsWith("/attempts")) {
      if (req.method() === "POST") records.push(req.postDataJSON());
      if (req.method() === "DELETE") records.pop();
      return route.fulfill({ json: records });
    }
    return route.fulfill({ status: 204 });
  });
  await p.route("https://lh3.googleusercontent.com/test-avatar", (route) =>
    route.fulfill({ path: "public/192.png", contentType: "image/png" }),
  );
  await p.goto(home);
  await p.getByLabel("A/L stream").selectOption("science");
  await p.locator("article input").first().fill("Physics");
  await p.getByRole("spinbutton").fill("71");
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  await click("Save result");
  await p.locator("dialog .friend").waitFor();
  await click("Continue with Google");
  await p.locator(".hello.welcome").waitFor();
  await p.getByText("Subject progress").waitFor();
  assert.equal(records.length, 1);
  assert.equal(records[0].result.rows[0].mark, "71");
  await p.reload();
  await click("Demo Student");
  await click("My profile");
  await p.locator("dialog[open] img").waitFor();
  await click("Close");
  await p.setViewportSize({ width: 360, height: 800 });
  await click("Demo Student");
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await click("My progress");
  await p.getByText("Subject progress").waitFor();
  p.once("dialog", (d) => d.accept());
  await click("Delete");
  await p.getByText(/Save a result/).waitFor();
  assert.equal(records.length, 0);
  await click("Demo Student");
  await p.keyboard.press("Escape");
  await click("Demo Student");
  await click("Log out");
  await p.locator(".hello.farewell").waitFor();
  await p.locator(".hello").waitFor({ state: "detached" });
  await p.emulateMedia({ reducedMotion: "reduce" });
  await click("Sign in / Sign up");
  assert.equal(
    await p
      .locator("dialog .wave")
      .evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  console.log("Mock OAuth return, automatic save, reload, deletion passed");
} finally {
  await browser.close();
  await server.close();
}
