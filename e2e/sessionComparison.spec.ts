import { expect, test } from "@playwright/test";
import { STYLIST } from "./accounts.ts";
import { chooseOption, signInAsMember } from "./app.ts";

// Complex Coloring's comparison: the session is pinned as A, a step is changed, and the
// bar and its table show exactly that difference.
test("a Complex Coloring session is pinned as A and compared with a changed one", async ({ page }) => {
  await signInAsMember(page, STYLIST);
  await page.getByRole("tab", { name: "Complex color" }).click();

  await page.getByRole("button", { name: "+ Add bleach step" }).click();
  const bleach = page.locator(".step-card").filter({ has: page.getByRole("heading", { name: "Bleach step" }) });
  await chooseOption(bleach, "Current level", "5");
  await chooseOption(bleach, "Target level", "8");

  await page.getByRole("button", { name: "Compare with another version" }).click();
  const bar = page.getByRole("region", { name: "Version comparison" });
  await expect(bar).toContainText("A: Lightening");
  await expect(bar).toContainText("same");

  await chooseOption(bleach, "Target level", "7");
  await expect(bar).toContainText("differences: ");

  await bar.getByRole("button").click();
  const sheet = page.getByRole("dialog", { name: "Version comparison" });
  const targetRow = sheet.locator('[data-row="step1.target"]');
  await expect(targetRow).toContainText("8");
  await expect(targetRow).toContainText("7");
  await expect(sheet.locator('[data-row="step1.start"]')).toHaveCount(0); // differences only
});
