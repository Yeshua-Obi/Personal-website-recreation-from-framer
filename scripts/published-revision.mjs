import { createHash } from 'node:crypto'

const { SANITY_PROJECT_ID, SANITY_DATASET, SANITY_BUILD_TOKEN } = process.env
if (!SANITY_BUILD_TOKEN) throw new Error('Missing SANITY_BUILD_TOKEN')
const url = new URL(
  `https://${SANITY_PROJECT_ID}.api.sanity.io/v2025-02-19/data/query/${SANITY_DATASET}`,
)
url.searchParams.set('perspective', 'published')
url.searchParams.set(
  'query',
  '*[_id in ["site-settings","personal-pages"] || (_type=="project" && status=="published")] | order(_id asc){_id,_rev}',
)
const response = await fetch(url, {
  headers: { Authorization: 'Bearer ' + SANITY_BUILD_TOKEN },
})
if (!response.ok) throw new Error('Sanity returned ' + response.status)
const { result } = await response.json()
if (!result.some((row) => row._id === 'site-settings') || result.length < 2)
  throw new Error('Incomplete published content')
console.log(createHash('sha256').update(JSON.stringify(result)).digest('hex'))
