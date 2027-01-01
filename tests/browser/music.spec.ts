import { expect, test } from "@playwright/test";

for (const width of [360, 1685, 1868]) {
  test(`Manual music navigation and full-width vinyl at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    await page.goto("/manual#music");
    const section = page.getByRole("region", { name: "Music", exact: true });
    async function checkActionCenter() {
      const offset = await section.evaluate(el => {
        const action = el.querySelector("figcaption :is(button,a)")!.getBoundingClientRect();
        const counter = el.querySelector("[aria-live]")!.getBoundingClientRect();
        return action.left + action.width / 2 - counter.left - counter.width / 2;
      });
      expect(Math.abs(offset)).toBeLessThan(1);
    }
    const video = section.locator("video").first();
    await expect(section.locator("img")).toBeVisible();
    await expect(section).toContainText("01 / 02 · Work of Art");
    await expect(page.locator("#music")).not.toContainText("on repeat.");
    await expect(video).toHaveCount(0);
    const stage = section.locator("button[data-state]");
    const size = await stage.boundingBox();
    await section.getByRole("button", { name: "Next music slide" }).click();
    await expect(video).toBeVisible();
    expect(await video.evaluate(el => (el as HTMLVideoElement).paused)).toBe(true);
    await expect.poll(() => video.evaluate(el => (el as HTMLVideoElement).readyState)).toBeGreaterThan(1);
    expect((await stage.boundingBox())!.height).toBeCloseTo(size!.height, 0);
    await stage.click();
    const player = section.locator("audio");
    const pause = section.getByRole("button", {name:"Pause",exact:true});
    await expect(pause).toBeVisible();
    await checkActionCenter();
    await expect(section.locator("a,dialog")).toHaveCount(0);
    await expect.poll(() => player.evaluate(el => (el as HTMLAudioElement).currentTime)).toBeGreaterThan(0);
    await pause.click();
    await expect(stage).toHaveAttribute("data-playing","false");
    await checkActionCenter();
    await section.getByRole("button", {name:"Play",exact:true}).click();
    await expect(pause).toBeVisible();
    await stage.click();
    await expect(stage).toHaveAttribute("data-state","stored");
    expect(await player.evaluate(el => (el as HTMLAudioElement).paused)).toBe(true);
    await stage.click();
    await expect(pause).toBeVisible();
    const oldAudio = await player.elementHandle();
    const prev = section.getByRole("button", { name: "Previous music slide" });
    await prev.click();
    await expect.poll(() => oldAudio!.evaluate(el => (el as HTMLAudioElement).paused)).toBe(true);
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
    await checkActionCenter();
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

test("Fashion pauses on hover and resumes after leaving and navigating", async ({ page }) => {
  await page.goto("/manual#fashion");
  const caption = page.locator("#fashion figcaption");
  await page.locator("#fashion img").hover();
  await expect(caption.locator("button")).toHaveCount(2);
  const initial = await caption.locator("span").innerText();
  await page.waitForTimeout(5300);
  await expect(caption.locator("span")).toHaveText(initial);
  await page.mouse.move(2,2);
  await expect(caption).toContainText("Off duty", {timeout: 8500});
  await page.getByRole("button", { name: "Next look" }).click();
  await expect(caption).toContainText("Utility");
  await expect(caption).toContainText("Tailoring", {timeout: 8500});
});
