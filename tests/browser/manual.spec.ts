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
    const performance = page.locator("#music video").first();
    if (await performance.count()) {
      await performance.scrollIntoViewIfNeeded();
      await page.getByRole("button", { name: "Pause music slideshow" }).click();
      await expect(performance).toBeVisible();
      await performance.evaluate(el => (el as HTMLVideoElement).play());
      await page.getByRole("button", { name: "Next music slide" }).click();
      await expect(performance).toBeHidden();
      expect(await performance.evaluate(el => (el as HTMLVideoElement).paused)).toBe(true);
      await expect(page.locator("#music img")).toBeVisible();
      await page.getByRole("button", { name: "Previous music slide" }).click();
      await expect(performance).toBeVisible();
    } else {
      await expect(page.locator("#music button[aria-label*=slide]")).toHaveCount(0);
    }
    await expect(page.locator("#music a[href*=spotify]")).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText("child in the playground");
    await expect(page.locator("#music img")).toHaveAttribute("alt", /Asake/);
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

for (const touch of [false, true]) {
  test(`Record lands and plays local audio in place (touch=${touch})`, async ({ browser }) => {
    const page = await browser.newPage({ hasTouch: touch, viewport: { width: touch ? 360 : 1280, height: 820 } });
    await page.goto("/manual");
    const music = page.locator("#music");
    await music.getByRole("button", { name: "Pause music slideshow" }).click();
    await music.getByRole("button", { name: "Previous music slide" }).click();
    const sleeve = music.getByRole("button", { name: "Take the record out of its sleeve" });
    if (touch) await sleeve.tap();
    else {
      await sleeve.hover();
      await expect.poll(() => sleeve.locator("span").evaluate(el => el.getBoundingClientRect().left - el.nextElementSibling!.getBoundingClientRect().right)).toBeGreaterThan(-10);
      await sleeve.click();
    }
    const record = music.locator("[data-landed=true]");
    await expect(record.locator("span")).toHaveCSS("z-index", "2");
    // Five seconds of silence in a mono PCM WAV container.
    const wav = Buffer.alloc(80044);
    wav.write("RIFF");
    wav.writeUInt32LE(wav.length - 8, 4);
    wav.write("WAVEfmt ", 8);
    wav.writeUInt32LE(16, 16);
    wav.writeUInt16LE(1, 20);
    wav.writeUInt16LE(1, 22);
    wav.writeUInt32LE(8000, 24);
    wav.writeUInt32LE(16000, 28);
    wav.writeUInt16LE(2, 32);
    wav.writeUInt16LE(16, 34);
    wav.write("data", 36);
    wav.writeUInt32LE(wav.length - 44, 40);
    await music.locator("input[type=file]").setInputFiles({name:"test.wav", mimeType:"audio/wav", buffer:wav});
    await expect(record).toHaveAttribute("data-playing", "true");
    await expect(record.locator("span")).toHaveCSS("animation-play-state", "running, running");
    await record.click();
    await expect(record).toHaveAttribute("data-playing", "false");
    await expect(record.locator("span")).toHaveCSS("animation-play-state", "running, paused");
    const sound = music.locator("audio");
    await sound.evaluate(el => { (el as HTMLAudioElement).currentTime = 2; });
    await music.getByRole("button", { name: "Play", exact: true }).last().click();
    await expect(record).toHaveAttribute("data-playing", "true");
    expect(await sound.evaluate(el => (el as HTMLAudioElement).currentTime)).toBeGreaterThanOrEqual(2);
    const stop = music.getByRole("button", { name: "Stop" });
    await stop.click();
    await expect(sleeve).toHaveAttribute("data-state", "returning");
    await expect(sleeve).toHaveAttribute("data-state", "stored");
    expect(await sound.evaluate(el => (el as HTMLAudioElement).currentTime)).toBe(0);
    expect(await sound.evaluate(el => (el as HTMLAudioElement).paused)).toBe(true);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await sleeve.click();
    await expect(record).toHaveAttribute("data-playing", "true");
    await stop.click();
    await expect(sleeve).toHaveAttribute("data-state", "stored");
    await expect(page).toHaveURL(/manual$/);
    await page.close();
  });
}
