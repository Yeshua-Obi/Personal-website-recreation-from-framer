import { expect, test } from "@playwright/test";

for (const width of [360, 1280]) {
  test(`Manual reading and navigation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    await page.goto("/manual");
    await page.getByRole("navigation", { name: "Personal interests" }).getByText("Writing").click();
    await expect(page).toHaveURL(/#writing$/);
    const ending = page.getByText(/Little Tommy did not notice/);
    await expect(ending).toBeHidden();
    const toggle = page.locator("#writing summary");
    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(ending).toBeVisible();
    await expect(page.locator("#gaming a").last()).toHaveAttribute("href", "https://www.youtube.com/@J_TheObi");
    await page.keyboard.press("Enter");
    await expect(ending).toBeHidden();
    const photo = page.locator("#writing img");
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator("#music video, #fashion iframe")).toHaveCount(0);
    await expect(page.locator("#music a").first()).toHaveAttribute("href", /^https:\/\/open\.spotify\.com\//);
    await expect(page.locator("#music img")).toHaveAttribute("alt", /Asake/);
    await expect(page.locator("main")).not.toContainText("child in the playground");
    const outfit = page.locator("#fashion img");
    await outfit.scrollIntoViewIfNeeded();
    await expect.poll(() => outfit.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
