import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({
  configFile: false,
  preview: { host: "127.0.0.1", port: 0 },
});
let browser;
try {
  browser = await chromium.launch({ channel: "msedge" });
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  page.setDefaultTimeout(5000);
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.route("**/api/streams", (route) =>
    route.fulfill({ json: { year: 2027, names: ["Example Studies"] } }),
  );
  await page.route("**/auth/v1/settings", (r) =>
    r.fulfill({ json: { external: { google: false } } }),
  );
  await page.goto(server.resolvedUrls.local[0]);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  const stream = page.getByLabel("A/L stream");
  assert(await page.getByLabel("Subject 1").isDisabled());
  await stream.selectOption("report:Example Studies");
  await page.unroute("**/api/streams");
  for (const choice of ["arts", "technology", "commerce", "science"]) {
    await stream.selectOption(choice);
    assert(await page.getByLabel("Subject 1").isEnabled());
  }
  await stream.selectOption("technology");
  const marks = page.getByRole("spinbutton").first();
  await marks.pressSequentially("1019");
  assert.equal(await marks.inputValue(), "100");
  await marks.fill("987");
  assert.equal(await marks.inputValue(), "100");
  await marks.fill("");
  assert.equal(await marks.inputValue(), "");
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(
    await page
      .locator(".east")
      .evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  assert.equal(
    await page
      .locator(".east")
      .evaluate((el) => getComputedStyle(el).animationName),
    "cloud-float",
  );
  const first = page.locator("article input").first();
  await first.fill("econ");
  await page.locator("li").filter({ hasText: "21Economics" }).first().click();
  await page.getByText(/third subject/).waitFor();
  await stream.selectOption("commerce");
  assert.equal(await page.locator(".subject-notice").count(), 0);
  await stream.selectOption("science");
  for (const [i, name] of ["Maths", "Physics", "Chemistry"].entries()) {
    if (i) await click("Add subject");
    await page.getByLabel("Subject " + (i + 1)).fill(name);
    await page.getByRole("spinbutton").nth(i).fill(["82", "71", "58"][i]);
  }
  await page.getByText("70.3%").waitFor();
  await page.getByLabel("Admission district").selectOption("Colombo");
  await page.getByLabel("Programme").selectOption("MEDICINE");
  await page.locator(".pred-number").waitFor();
  assert.match(
    await page.locator(".marks-plan").first().innerText(),
    /extra marks/,
  );
  await page.getByLabel("Official Z-score").fill("1.8000");
  const cards = page.locator(".uni-card");
  assert.equal(await cards.count(), 6);
  assert.match(await cards.first().innerText(), /1.8831/);
  assert.match(await cards.first().innerText(), /0.0831/);
  await cards.first().scrollIntoViewIfNeeded();
  await page.waitForFunction(() =>
    [...document.querySelectorAll(".uni-card img")].some(
      (x) => x.naturalWidth > 0,
    ),
  );
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.getByText(/Show more/).click();
  assert.equal(await cards.count(), 11);
  await page.getByLabel("Official Z-score").fill("2.2721");
  assert.match(await cards.last().innerText(), /At cutoff/);
  await Promise.all([page.waitForEvent("download"), click("Download card")]);
  await click("Save result");
  await click("Save on this device only");
  await click("Weekly");
  await click("Monthly");
  await page.getByText("Subject progress").waitFor();
  await page.getByText("Personal best").first().waitFor();
  await page.getByText("Science", { exact: true }).waitFor();
  await page.context().setOffline(true);
  page.on("pageerror", (e) => console.log(e.message));
  page.on("requestfailed", (r) => console.log(r.url(), r.failure()));
  await page.reload();
  console.log((await page.locator("body").innerText()).slice(0, 120));
  await stream.selectOption("report:Example Studies");
  await stream.selectOption("science");
  const input = page.getByRole("combobox", { name: "Subject 1" });
  await input.click();
  assert.equal(await page.locator("li[role=option]").count(), 64);
  await input.fill("phy");
  await input.press("ArrowDown");
  await input.press("Enter");
  assert.equal(await input.inputValue(), "Physics");
  await input.fill("ICT");
  await page.getByRole("option", { name: /Communication Technology/ }).click();
  assert.equal(
    await input.inputValue(),
    "Information & Communication Technology",
  );
  await click("Progress");
  await page.getByText("Personal best").first().waitFor();
  await click("Study");
  await click("Start");
  await page.getByText("24:59").waitFor();
  await click("Pause");
  await click("Reset");
  await click("Theme");
  for (const lang of ["1", "2"]) {
    await page.getByLabel("Language").selectOption(lang);
    for (const b of await page.locator("nav button").all()) {
      await b.click();
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
  }
  console.log("Mobile, download, offline reload, history, timer, languages OK");
} finally {
  await browser?.close();
  await server.close();
}
