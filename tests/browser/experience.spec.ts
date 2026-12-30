import { expect, test } from "@playwright/test";

for (const width of [360, 1280]) {
  test(`Experience shows five works at a time, newest first at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    await page.goto("/about");
    await expect(page.locator("main")).not.toContainText("child in the playground");
    await expect(page.locator(".about-philosophy")).toContainText("Care makes the work.");
    const section = page.locator('section[aria-labelledby="experience-title"]');
    const older = section.getByRole("button", { name: /Older/ });
    await expect(section.locator("article")).toHaveCount(5);
    const dates: string[] = [];
    const titles: string[] = [];
    for (;;) {
      const rows = section.locator("article");
      dates.push(...await rows.evaluateAll(items => items.map(row => row.querySelector("time")?.dateTime || "")));
      titles.push(...await rows.locator("h3").allTextContents());
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if (await older.isDisabled()) break;
      await expect(rows).toHaveCount(5);
      await older.click();
    }
    expect(dates).toEqual([...dates].sort().reverse());
    expect(new Set(titles).size).toBe(titles.length);
    await section.getByRole("button", { name: "Page 1", exact: true }).click();
    await expect(section.locator("h3").first()).toHaveText(titles[0]);
    await expect(section.getByRole("button", { name: /Newer/ })).toBeDisabled();
    for (const title of ["LiftMe", "Isioma", "C.S. Construction", "Eko Drive", "Lagos Sunset Drive", "ECAD"]) {
      expect(titles.filter(text => text.includes(title))).toHaveLength(1);
    }
  });
}
