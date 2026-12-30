import "server-only";

// Only read public catalogue metadata. No audio or playback widgets.
export async function albumCover() {
  const options = () => ({ signal: AbortSignal.timeout(7000) });
  try {
    const response = await fetch("https://itunes.apple.com/search?term=Asake+Work+Of+Art&entity=album&country=us&limit=10", options());
    const { results } = await response.json();
    const album = results.find((item: { artistName: string; collectionName: string }) =>
      item.artistName === "Asake" && item.collectionName.toLowerCase() === "work of art");
    if (album && /^https:\/\/is\d+.*\.mzstatic\.com\//.test(album.artworkUrl100)) {
      return album.artworkUrl100.replace("100x100bb", "1000x1000bb");
    }
  } catch { /* Try the second catalogue below. */ }
  try {
    const response = await fetch("https://api.deezer.com/search/album?q=Asake%20Work%20Of%20Art", options());
    const { data } = await response.json();
    const album = data.find((item: { artist: { name: string }; title: string }) =>
      item.artist.name === "Asake" && item.title.toLowerCase() === "work of art");
    if (album && /^https:\/\/cdn-images\.dzcdn\.net\//.test(album.cover_xl)) return album.cover_xl;
  } catch { /* Local offline previews can use the typographic sleeve. */ }
  if (process.env.GITHUB_ACTIONS) throw new Error("Could not verify Asake's Work of Art album cover");
  return null;
}
