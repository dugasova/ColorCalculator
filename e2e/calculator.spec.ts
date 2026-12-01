import { expect, test } from "@playwright/test";
import { STYLIST } from "./accounts.ts";
import { chooseOption, openClientVisits, saveForClient, signInAsMember } from "./app.ts";

// The colorist's everyday path: calculate a formula, save it for a client, find it in
// History and repeat it at the next visit. Runs against the real firestore.rules.
test("a root touch-up is calculated, saved, found in History and repeated", async ({ page }) => {
  await signInAsMember(page, STYLIST);

  await chooseOption(page, "Starting level", "6");
  await chooseOption(page, "Shade", "8.1 ash");
  await chooseOption(page, "Application", "Root touch-up");

  // A root touch-up is 40 g of dye. Lifting 6 -> 8 mixes 1 : 1.5, so 60 g of developer.
  await expect(page.getByLabel("Color, g")).toHaveValue("40");
  await expect(page.getByText("8.1- 40.0 g developer 60.0 g")).toBeVisible();

  // Entered as a total, the same mix is 100 g -- not a flat 40 g (the bug fixed in 0.10.x).
  await chooseOption(page, "Amount entered as", "Total weight (color + developer)");
  await expect(page.getByLabel("Total weight, g")).toHaveValue("100");
  await expect(page.getByText("8.1- 40.0 g developer 60.0 g")).toBeVisible();

  await saveForClient(page, "Anna Rootova");
  // A save clears the calculator for the next client.
  await expect(page.getByLabel("Shade", { exact: true })).toHaveText(/^1\.0 natural/);

  const visits = await openClientVisits(page, "Anna Rootova");
  await expect(visits.getByText("8.1- 40.0 g developer 60.0 g")).toBeVisible();
  await expect(visits.getByText("Application: Root touch-up")).toBeVisible();

  await visits.getByRole("button", { name: "Repeat formula" }).click();

  await expect(page.getByRole("tab", { name: "Calculator" })).toHaveAttribute("aria-selected", "true");
  await expect(
    page.getByRole("radiogroup", { name: "Starting level" }).getByRole("radio", { checked: true }),
  ).toHaveText("6");
  await expect(page.getByLabel("Shade", { exact: true })).toHaveText(/^8\.1 ash/);
  await expect(page.getByRole("radiogroup", { name: "Application" }).getByRole("radio", { checked: true })).toHaveText(
    "Root touch-up",
  );
  await expect(page.getByText("8.1- 40.0 g developer 60.0 g")).toBeVisible();
});

// Two shades side by side: formula A is pinned, survives a trip to another screen, and the
// live formula B next to it has its differing rows highlighted.
test("two formulas are compared side by side, across leaving the calculator", async ({ page }) => {
  await signInAsMember(page, STYLIST);

  await chooseOption(page, "Starting level", "6");
  await chooseOption(page, "Shade", "8.1 ash");
  await page.getByRole("button", { name: "Compare with another formula" }).click();

  await page.getByRole("tab", { name: "History" }).click();
  await page.getByRole("tab", { name: "Calculator" }).click();

  const bar = page.getByRole("button", { name: /^A: / });
  await expect(bar).toContainText("A: Generic 8.1");
  await expect(bar).toContainText("same");

  await chooseOption(page, "Starting level", "6");
  await chooseOption(page, "Shade", "8.0 natural");
  await expect(bar).toContainText("differences: ");

  await bar.click();
  const table = page.locator(".comparison__table");
  // Only the differing rows by default.
  await expect(table.locator('tr[data-row="shade"] td')).toHaveText(["Generic 8.1", "Generic 8.0"]);
  await expect(table.locator('tr[data-row="developer"]')).toHaveCount(0);
  await page.getByLabel("Differences only").uncheck();
  await expect(table.locator('tr[data-row="shade"]')).toHaveClass(/comparison__row--differs/);
  await expect(table.locator('tr[data-row="developer"]')).not.toHaveClass(/comparison__row--differs/);

  await page.getByRole("button", { name: "End comparison" }).click();
  await expect(table).toHaveCount(0);
  await expect(bar).toHaveCount(0);
});

// A saved visit compared with today's formula: the visit is A, repeated into the
// calculator as B, which the colorist then changes.
test("a visit from History is compared with a new calculation", async ({ page }) => {
  await signInAsMember(page, STYLIST);

  await chooseOption(page, "Starting level", "6");
  await chooseOption(page, "Shade", "8.1 ash");
  await saveForClient(page, "Clara Compare");

  const visits = await openClientVisits(page, "Clara Compare");
  await visits.getByRole("button", { name: "Compare" }).click();

  await expect(page.getByRole("tab", { name: "Calculator" })).toHaveAttribute("aria-selected", "true");
  const bar = page.getByRole("button", { name: /^A: / });
  // Straight after repeating, today's formula is the visit's own.
  await expect(bar).toContainText("same");

  const gray = page.getByLabel("Gray percentage", { exact: true });
  await gray.fill("40");
  await gray.blur();
  await expect(bar).toContainText("differences: ");

  await bar.click();
  const table = page.locator(".comparison__table");
  await expect(table.getByRole("columnheader", { name: /^A \(visit / })).toBeVisible();
  await expect(table.locator('tr[data-row="grayPercent"] td')).toHaveText(["0%", "40%"]);
  await expect(table.locator('tr[data-row="grayPercent"]')).toHaveClass(/comparison__row--differs/);
});

// Two saved visits side by side (here of two clients): the first is A, the second,
// compared while A is pinned, becomes B -- both columns named after their visits until B
// is changed.
test("two visits from History are compared with each other", async ({ page }) => {
  await signInAsMember(page, STYLIST);

  await chooseOption(page, "Starting level", "6");
  await chooseOption(page, "Shade", "8.1 ash");
  await saveForClient(page, "Dana First");
  await chooseOption(page, "Starting level", "6");
  await chooseOption(page, "Shade", "8.0 natural");
  await saveForClient(page, "Erin Second");

  await (await openClientVisits(page, "Dana First")).getByRole("button", { name: "Compare" }).click();
  await (await openClientVisits(page, "Erin Second")).getByRole("button", { name: "Compare with A" }).click();

  const bar = page.getByRole("button", { name: /^A: / });
  await expect(bar).toContainText(" · B: ");
  await bar.click();
  const table = page.locator(".comparison__table");
  await expect(table.getByRole("columnheader", { name: /^A \(visit / })).toBeVisible();
  await expect(table.getByRole("columnheader", { name: /^B \(visit / })).toBeVisible();
  await expect(table.locator('tr[data-row="shade"] td')).toHaveText(["Generic 8.1", "Generic 8.0"]);
  await page.getByRole("button", { name: "Close" }).click();

  // Changed, B is no longer the visit.
  const gray = page.getByLabel("Gray percentage", { exact: true });
  await gray.fill("40");
  await gray.blur();
  await expect(bar).not.toContainText(" · B: ");
  await bar.click();
  await expect(table.getByRole("columnheader", { name: "B (current)" })).toBeVisible();
});
