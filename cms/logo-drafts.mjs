import { LexoRank } from 'lexorank'

const endpoint = 'https://dntp46vk.api.sanity.io/v2025-02-19/data/'
if (!process.env.SANITY_AUTH_TOKEN) throw new Error('Set SANITY_AUTH_TOKEN')
async function request(path, body) {
  const response = await fetch(endpoint + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: 'Bearer ' + process.env.SANITY_AUTH_TOKEN,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  const data = await response.json()
  if (!response.ok)
    throw new Error(data.error?.description || response.statusText)
  return data
}

const query = '*[_type=="project"]{_id,sortOrder,orderRank,"slug":slug.current}'
const { result } = await request(
  'query/production?perspective=raw&query=' + encodeURIComponent(query),
)
let rank = LexoRank.parse(
  result
    .map((p) => p.orderRank)
    .filter(Boolean)
    .sort()
    .at(-1) || LexoRank.middle().toString(),
)
let position = Math.max(0, ...result.map((p) => p.sortOrder || 0))
const mutations = []
for (const [name, slug] of [
  ['Mike Adenuga', 'mike-adenuga-logo-animation'],
  ['Institut Français Abuja', 'institut-francais-abuja-logo-animation'],
]) {
  const id = 'project.' + slug
  if (
    result.some((p) => p.slug === slug || p._id.replace(/^drafts\./, '') === id)
  )
    continue
  rank = rank.genNext()
  mutations.push({
    createIfNotExists: {
      _id: 'drafts.' + id,
      _type: 'project',
      title: name + ' — Logo Animation',
      slug: { _type: 'slug', current: slug },
      status: 'draft',
      sortOrder: ++position,
      orderRank: rank.toString(),
      showInCarousel: false,
      showInHomeGrid: false,
      category: 'Logo Animation',
      categories: ['visual-storytelling'],
    },
  })
}
console.log(JSON.stringify(mutations, null, 2))
if (process.argv.includes('--apply') && mutations.length) {
  console.log(await request('mutate/production', { mutations }))
}
