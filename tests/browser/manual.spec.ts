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
    await expect(page.locator("#music video[autoplay], #fashion iframe")).toHaveCount(0);
    const performance = page.locator("#music video");
    if (await performance.count()) {
      await performance.scrollIntoViewIfNeeded();
      await expect(performance).toBeVisible();
      await performance.evaluate(el => (el as HTMLVideoElement).play());
      await page.getByRole("button", { name: "Next music slide" }).click();
      await expect(performance).toBeHidden();
      expect(await performance.evaluate(el => (el as HTMLVideoElement).paused)).toBe(true);
      await expect(page.locator("#music img")).toBeVisible();
      await page.getByRole("button", { name: "Previous music slide" }).click();
      await expect(performance).toBeVisible();
    } else {
      await expect(page.locator("#music button")).toHaveCount(0);
    }
    await expect(page.locator("#music a").first()).toHaveAttribute("href", /^https:\/\/open\.spotify\.com\//);
    await expect(page.locator("main")).not.toContainText("child in the playground");
    await expect(page.locator("#music img")).toHaveAttribute("alt", /Asake/);
    const instagram = page.locator(".manual-practice + #instagram");
    const fashion = page.locator("#fashion");
    const nextLook = fashion.getByRole("button", { name: "Next look" });
    await expect(fashion.locator("img")).toHaveAttribute("alt", /denim/);
    for (const name of ["Off duty", "Utility", "Tailoring", "Denim"]) {
      await nextLook.click();
      await expect(fashion.locator("figcaption")).toContainText(name);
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

for (const touch of [false, true]) {
  test(`Record slides out and drops before Spotify navigation (touch=${touch})`, async ({ browser }) => {
    const page = await browser.newPage({ hasTouch: touch, viewport: { width: touch ? 360 : 1280, height: 820 } });
    await page.route("https://open.spotify.com/**", route => route.fulfill({ body: "Spotify" }));
    await page.goto("/manual");
    const sleeve = page.getByRole("link", { name: "Open Work of Art by Asake on Spotify" });
    const disc = sleeve.locator("span");
    if (touch) await sleeve.tap();
    else {
      await sleeve.hover();
      await expect.poll(() => disc.evaluate(el => el.getBoundingClientRect().left - el.nextElementSibling!.getBoundingClientRect().right)).toBeGreaterThan(-10);
      await sleeve.click();
    }
    await expect(sleeve).toHaveAttribute("data-dropping", "true");
    await expect(disc).toHaveCSS("z-index", "2");
    await expect(page).toHaveURL(/^https:\/\/open\.spotify\.com\//);
    await page.close();
  });
}
