import { expect, test } from "@playwright/test";

for (const width of [360, 1280]) {
  test(`Music autoplay, pause and actual media end at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    await page.goto("/manual#music");
    const section = page.getByRole("region", { name: "Music", exact: true });
    const video = section.locator("video").first();
    await video.scrollIntoViewIfNeeded();
    await expect(video).toBeVisible();
    await expect.poll(() => video.evaluate(el => ({ muted: (el as HTMLVideoElement).muted, paused: (el as HTMLVideoElement).paused, loaded: (el as HTMLVideoElement).readyState > 0 }))).toEqual({ muted: true, paused: false, loaded: true });
    await expect.poll(() => video.evaluate(el => (el as HTMLVideoElement).duration)).toBeGreaterThan(60);
    await page.waitForTimeout(3500);
    await expect(video).toBeVisible(); // no image timer on a video
    await video.evaluate(el => { const v = el as HTMLVideoElement; v.currentTime = v.duration - 0.2; });
    const album = section.locator("img");
    await expect(album).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(2000);
    await expect(album).toBeVisible();
    await expect(video).toBeVisible({ timeout: 2500 });
    await section.getByRole("button", { name: "Pause music slideshow" }).click();
    await section.getByRole("button", { name: "Next music slide" }).click();
    await expect(album).toBeVisible();
    await page.waitForTimeout(3500);
    await expect(album).toBeVisible();
    await section.getByRole("button", { name: "Play music slideshow" }).click();
    await expect(video).toBeVisible({ timeout: 4500 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test("Music slideshow honors reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/manual#music");
  const section = page.getByRole("region", { name: "Music", exact: true });
  const video = section.locator("video").first();
  await video.scrollIntoViewIfNeeded();
  await expect(section.getByRole("button", { name: "Play music slideshow" })).toBeVisible();
  expect(await video.evaluate(el => (el as HTMLVideoElement).paused)).toBe(true);
  await section.getByRole("button", { name: "Next music slide" }).click();
  await page.waitForTimeout(3500);
  await expect(section.locator("img")).toBeVisible();
});
