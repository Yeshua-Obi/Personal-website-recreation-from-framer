import "server-only";

// Resolve the handle at build time so the player follows the channel's uploads.
export async function uploadsPlaylist() {
  try {
    const response = await fetch("https://www.youtube.com/@J_TheObi", {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const html = await response.text();
    const channel = html.match(/feeds\/videos\.xml\?channel_id=UC([\w-]{22})["']/);
    return channel ? "UU" + channel[1] : null;
  } catch {
    return null;
  }
}
