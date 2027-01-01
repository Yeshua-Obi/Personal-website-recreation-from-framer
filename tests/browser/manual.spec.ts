import { expect, test } from "@playwright/test";

for (const width of [360, 1280]) {
  test(`Manual reading and navigation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    await page.goto("/manual");
    await page.getByRole("navigation", { name: "Personal interests" }).getByText("Writing").click();
    await expect(page).toHaveURL(/#writing$/);
    const arrow = page.getByRole("button", {name:"Next poem"});
    const [box, controls] = await page.locator("#writing img, #writing [aria-label='Next poem']")
      .evaluateAll(nodes => nodes.map(el => el.getBoundingClientRect().toJSON()));
    expect(controls.y - box.y - box.height).toBeCloseTo(18, 0);
    expect(controls.x + controls.width).toBeCloseTo(box.x + box.width, 0);
    await page.getByRole("button", {name:"Previous poem"}).click();
    await expect(page.locator("#writing h3")).toHaveText("Limbo");
    await arrow.click();
    const ending = page.getByText(/Little Tommy did not notice/);
    await expect(ending).toBeHidden();
    const toggle = page.locator("#writing button[aria-expanded]");
    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(ending).toBeVisible();
    await expect(page.locator("#gaming a").last()).toHaveAttribute("href", "https://www.youtube.com/@J_TheObi");
    await page.keyboard.press("Enter");
    await expect(ending).toBeHidden();
    await page.getByRole("button", {name:"Next poem"}).click();
    await expect(page.locator("#writing h3")).toHaveText("A Light I Want to See");
    await toggle.click();
    await expect(page.locator("#writing blockquote").last()).toContainText("One day I will see that light");
    expect((await toggle.boundingBox())!.y).toBeGreaterThan((await page.locator("#writing cite").boundingBox())!.y);
    await page.getByRole("button", {name:"Previous poem"}).click();
    await expect(ending).toBeHidden();
    const photo = page.locator("#writing img");
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator("#music video[autoplay], #fashion iframe")).toHaveCount(0);
    const performance = page.locator("#music video").first();
    if (await page.getByRole("button", { name: "Next music slide" }).count()) {
      await expect(performance).toBeHidden();
      await page.getByRole("button", { name: "Next music slide" }).click();
      await expect(performance).toBeVisible();
      await page.getByRole("button", { name: "Previous music slide" }).click();
      await expect(performance).toBeHidden();
      await expect(performance).toHaveCount(0);
      await expect(page.locator("#music img")).toBeVisible();
      await page.getByRole("button", { name: "Previous music slide" }).click();
      await expect(performance).toBeVisible();
    } else {
      await expect(page.locator("#music button[aria-label*=slide]")).toHaveCount(0);
    }
    await expect(page.locator("#music a[href*=spotify]")).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText("child in the playground");
    const instagram = page.locator(".manual-practice + #instagram");
    const fashion = page.locator("#fashion");
    const nextLook = fashion.getByRole("button", { name: "Next look" });
    await expect(fashion.locator("img")).toHaveAttribute("alt", /denim/);
    for (const name of ["Off duty", "Utility", "Tailoring", "Denim"]) {
      await nextLook.click();
      await expect(fashion.locator("figcaption")).toContainText(name);
      await expect(fashion.locator("img")).toHaveAttribute("src", /\.png$/);
      await expect(fashion.locator("img")).toHaveCSS("filter", /look-detail/);
      expect(await fashion.locator("img").evaluate(img => img.clientWidth)).toBeLessThanOrEqual(480);
      expect(await fashion.locator("img").evaluate(img => img.clientHeight / innerHeight)).toBeLessThanOrEqual(.66);
    }
    await nextLook.press("ArrowLeft");
    await expect(fashion.locator("figcaption")).toContainText("Tailoring");
    await fashion.getByRole("button", { name: "Previous look" }).click();
    await expect(fashion.locator("figcaption")).toContainText("Utility");
    const look = fashion.locator("img");
    await look.dispatchEvent("touchstart", { touches: [{ identifier: 1, clientX: 220 }] });
    await look.dispatchEvent("touchend", { changedTouches: [{ identifier: 1, clientX: 80 }] });
    await expect(fashion.locator("figcaption")).toContainText("Tailoring");
    const tiles = instagram.locator("a:has(img)");
    await expect(tiles).toHaveCount(10);
    const links = await tiles.evaluateAll(items => items.map(item => item.getAttribute("href")));
    expect(new Set(links).size).toBe(10);
    expect(links.every(link => link?.match(/^https:\/\/www\.instagram\.com\/(p|reel)\//))).toBeTruthy();
    const columns = await tiles.evaluateAll(items => new Set(items.map(item => item.getBoundingClientRect().left)).size);
    expect(columns).toBe(width === 360 ? 2 : 5);
    await expect(instagram.getByText("See more @yeshuaobi").locator("..")).toHaveAttribute("href", "https://www.instagram.com/yeshuaobi/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

for (const width of [360, 900, 1474, 1920]) {
  test(`Fashion aligns with the music columns at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/manual#fashion");
    await page.evaluate(() => document.fonts.ready);
    const center = async (selector: string) => page.locator(selector).evaluate(el => {
      const box = el.getBoundingClientRect();
      return box.left + box.width / 2;
    });
    const photo = await center("#fashion img");
    expect(await center("#fashion figcaption")).toBeCloseTo(photo, 0);
    expect(photo).toBeCloseTo(await center("#music > div"), 0);
    expect(await center("#fashion > div")).toBeCloseTo(await center("#music > section"), 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
