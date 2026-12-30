import "server-only";

const search = "https://open.spotify.com/search/Asake%20Work%20Of%20Art/albums";
const candidate = "https://open.spotify.com/album/2O9VJaLSn1q0Etii3BVTmv";
const match = (url: string) => url?.match(/^https:\/\/open\.spotify\.com\/album\/[a-zA-Z0-9]{22}/)?.[0];

async function catalogue(url: string) {
  const response = await fetch(url, { headers: {"User-Agent": "YeshuaObiPortfolio/1.0 ( https://yeshuaobi.com/contact )"}, signal: AbortSignal.timeout(6000) });
  console.log("Album metadata", new URL(url).hostname, response.status);
  if (!response.ok) throw new Error("Catalogue unavailable");
  return response;
}

async function musicBrainz() {
  const response = await catalogue('https://musicbrainz.org/ws/2/release/?query=artist:Asake%20AND%20release:%22Work%20Of%20Art%22&fmt=json');
  const { releases } = await response.json();
  for (const item of releases.slice(0, 3)) {
    if (item.title.toLowerCase() !== 'work of art' || item['artist-credit'][0].name !== 'Asake') continue;
    await new Promise(resolve => setTimeout(resolve,1100));
    const info = await catalogue('https://musicbrainz.org/ws/2/release/'+item.id+'?inc=url-rels&fmt=json');
    const { relations } = await info.json();
    for (const relation of relations) {
      const url = match(relation.url?.resource);
      if (url) return url;
    }
  }
}

async function spotify() {
  const response = await catalogue(candidate);
  const title = (await response.text()).match(/<title[^>]*>(.*?)<\/title>/i)?.[1];
  console.log('Spotify album title', title?.slice(0,100));
  if (title && /work of art/i.test(title) && /asake/i.test(title)) return candidate;
}

async function crossLink() {
  const response = await catalogue("https://api.deezer.com/search/album?q=Asake%20Work%20Of%20Art");
  const { data } = await response.json();
  const album = data.find((item: { artist: { name: string }; title: string }) =>
    item.artist.name === "Asake" && item.title.toLowerCase() === "work of art");
  if (!album) return;
  const info = await catalogue("https://api.song.link/v1-alpha.1/links?platform=deezer&type=album&id=" + album.id);
  const links = await info.json();
  return match(links.linksByPlatform?.spotify?.url);
}

export async function albumUrl() {
  if (!process.env.GITHUB_ACTIONS) return search;
  const urls = await Promise.all([spotify(), musicBrainz(), crossLink()].map(task => task.catch(() => null)));
  return urls.find(Boolean) || search;
}
