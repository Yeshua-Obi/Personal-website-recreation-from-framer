import { expect, test } from "@playwright/test";

for (const width of [360, 1685]) {
  test(`Manual music navigation and full-width vinyl at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    await page.goto("/manual#music");
    const section = page.getByRole("region", { name: "Music", exact: true });
    const video = section.locator("video").first();
    await expect(section.locator("img")).toBeVisible();
    await expect(section).toContainText("01 / 02 · Work of Art");
    await expect(page.locator("#music")).toContainText("Right now, I’ve got Work of Art by Asake on repeat.");
    await expect(video).toBeHidden();
    await section.getByRole("button", { name: "Next music slide" }).click();
    await expect(video).toBeVisible();
    expect(await video.evaluate(el => (el as HTMLVideoElement).paused)).toBe(true);
    await video.dispatchEvent("ended");
    await expect(video).toBeVisible();
    const prev = section.getByRole("button", { name: "Previous music slide" });
    await prev.click();
    const sleeve = section.getByRole("button", { name: "Take the record out of its sleeve" });
    const image = section.locator("img");
    await expect(image).toHaveAttribute("alt", /Asake/);
    await expect(sleeve).toBeVisible();
    expect((await sleeve.boundingBox())!.width).toBeGreaterThanOrEqual((await section.boundingBox())!.width - 1);
    expect((await image.boundingBox())!.width).toBeGreaterThan(width === 360 ? 140 : 360);
    await sleeve.hover();
    await expect.poll(() => sleeve.locator("span").evaluate(el => el.getBoundingClientRect().left - el.nextElementSibling!.getBoundingClientRect().right)).toBeGreaterThan(-10);
    const link = section.getByRole("link", { name: /Listen on Spotify/ });
    await expect(link).toHaveCount(0);
    await expect(sleeve.locator("small")).toBeVisible();
    await sleeve.click();
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", /^https:\/\/open\.spotify\.com\//);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(section.locator("[data-landed=true]")).toBeVisible();
    await expect(section.locator("audio, input, iframe, [aria-label*=slideshow]")).toHaveCount(0);
    await page.waitForTimeout(3500);
    await expect(image).toBeVisible();
    await section.getByRole("button", { name: "Return the record to its sleeve" }).click();
    await expect(sleeve).toHaveAttribute("data-state", "stored");
    await expect(link).toHaveCount(0);
    await prev.press("ArrowRight");
    await expect(video).toBeVisible();
    await expect(page).toHaveURL(/manual#music$/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test("Fashion rotates while visible and stops after manual navigation", async ({ page }) => {
  await page.goto("/manual#fashion");
  const caption = page.locator("#fashion figcaption");
  await caption.scrollIntoViewIfNeeded();
  await expect(caption).toContainText("Off duty", {timeout: 8500});
  await page.getByRole("button", { name: "Next look" }).click();
  await expect(caption).toContainText("Utility");
  await expect(page.getByRole("button", { name: "Resume fashion slideshow" })).toBeVisible();
});
