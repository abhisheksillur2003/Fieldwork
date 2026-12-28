import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { fixture } from "./fixture.js";
import { seedSamples } from "../server/samples.js";

test("create and resolve a work order, reload, filter, and navigate on mobile", async (t) => {
  const app = await fixture();
  t.after(() => app.close());
  await seedSamples(app.db);
  const browser = await chromium.launch(
    process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: "chrome" },
  );
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 },
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(app.base);
  await page.getByText("Workspace online").waitFor();
  assert.equal(await page.locator(".order-card").count(), 8);
  await page.getByRole("button", { name: "New work order" }).click();
  const dialog = page.getByRole("dialog");
  await dialog
    .getByLabel("Title", { exact: true })
    .fill("Repair the test lamp");
  await dialog.getByLabel("Location").selectOption("Workshop");
  await dialog.getByLabel("Assigned to").selectOption("Jamie Chen");
  await dialog.getByLabel("Priority").selectOption("High");
  await dialog.getByRole("button", { name: "Create work order" }).click();
  await page
    .getByRole("region", { name: "Open orders", exact: true })
    .getByText("Repair the test lamp")
    .click();
  await dialog.getByLabel("Status").selectOption("Resolved");
  await dialog.getByRole("button", { name: "Save changes" }).click();
  const resolved = page.getByRole("region", { name: "Resolved orders" });
  await resolved.getByText("Repair the test lamp").waitFor();
  await page.reload();
  await resolved.getByText("Repair the test lamp").waitFor();
  await page
    .getByRole("textbox", { name: "Search work orders" })
    .fill("test lamp");
  assert.equal(await page.locator(".order-card").count(), 1);
  await page.getByRole("button", { name: "Filters", exact: true }).click();
  await page.getByLabel("Priority", { exact: true }).selectOption("Low");
  await page.getByText("No matching work orders").waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Clear search and filters" }).click();
  await page.getByRole("button", { name: "List", exact: true }).click();
  assert.equal(await page.locator("tbody tr").count(), 9);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("button", { name: "Team", exact: true }).click();
  await page
    .getByRole("article")
    .filter({ hasText: "Jamie Chen" })
    .getByRole("button")
    .click();
  assert.equal(await page.locator("tbody tr").count(), 3);
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("button", { name: "Workshop", exact: true }).click();
  await page.getByRole("button", { name: "Board", exact: true }).click();
  assert.equal(await page.locator(".order-card").count(), 3);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  assert.deepEqual(errors, []);
});
