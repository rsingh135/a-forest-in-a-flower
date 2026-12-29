import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 4173 } });
const browser = await chromium.launch({
  channel: "chrome",
  args: process.env.CI
    ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
    : [],
});
try {
  const page = await browser.newPage({
    deviceScaleFactor: process.env.CI ? 0.5 : 1,
    viewport: process.env.CI
      ? { width: 800, height: 500 }
      : { width: 1280, height: 800 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("response", (res) => {
    if (res.status() >= 400) errors.push(res.url());
  });
  const capture = async (name) => {
    if (process.env.CAPTURE_DIR)
      await page.screenshot({
        path: `${process.env.CAPTURE_DIR}/${name}.jpg`,
        quality: 94,
      });
  };
  await page.goto(process.env.GAME_URL || server.resolvedUrls.local[0], {
    waitUntil: "networkidle",
  });
  await capture("arrival");
  await page.click("#start");
  await page.click("#sound");
  await capture("pool");
  await page.keyboard.down("w");
  await page.waitForFunction(
    () =>
      document.querySelector("#swap").textContent.includes("frog") &&
      !document.querySelector("#swap").hidden,
    null,
    { timeout: 5000 },
  );
  await page.keyboard.up("w");
  await page.keyboard.press("Space");
  await page.keyboard.press("e");
  await page.waitForTimeout(300);
  await capture("mother");
  await page.keyboard.press("Space");
  await page.locator("#reveal").waitFor({ state: "visible", timeout: 3000 });
  await page.waitForTimeout(2750);
  await capture("canopy");
  await page.locator("#reveal").waitFor({ state: "hidden" });
  await page.keyboard.press("g");
  assert.match(await page.innerText("#count"), /2 of 4/i);
  await page.getByRole("button", { name: "Return", exact: true }).click();
  await page.waitForFunction(
    () => document.querySelector("#name").textContent === "Tadpole",
  );
  assert.deepEqual(errors, []);
  console.log("Chrome: swim, feed, switch, reveal and guide return passed");
} finally {
  await browser.close();
  server.httpServer.close();
}
