import "server-only";

// Look up the public album URL from catalogue metadata at export time.
export async function albumUrl() {
  const search = "https://open.spotify.com/search/Asake%20Work%20Of%20Art/albums";
  if (!process.env.GITHUB_ACTIONS) return search;
  async function metadata(url: string) {
    const response = await fetch(url, { signal: AbortSignal.timeout(7000) });
    if (!response.ok) throw new Error("Catalogue unavailable");
    return response.json();
  }
  const candidate = "https://open.spotify.com/album/2O9VJaLSn1q0Etii3BVTmv";
  try {
    const { title } = await metadata("https://open.spotify.com/oembed?url=" + encodeURIComponent(candidate));
    if (title?.toLowerCase() === "work of art") return candidate;
  } catch { /* Try matching the album across catalogues. */ }
  try {
    const { data } = await metadata("https://api.deezer.com/search/album?q=Asake%20Work%20Of%20Art");
    const album = data.find((item: { artist: { name: string }; title: string }) =>
      item.artist.name === "Asake" && item.title.toLowerCase() === "work of art");
    if (album) {
      const links = await metadata("https://api.song.link/v1-alpha.1/links?url=" + encodeURIComponent(album.link));
      const url = links.linksByPlatform?.spotify?.url;
      if (/^https:\/\/open\.spotify\.com\/album\/[a-zA-Z0-9]{22}$/.test(url)) return url;
    }
  } catch { /* Keep the album search available during outages. */ }
  return search;
}
