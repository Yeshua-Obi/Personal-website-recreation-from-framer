import test from 'node:test'
import assert from 'node:assert/strict'
import { mediaIds, describeMedia } from './media-description.ts'

const upload = (_ref) => ({ asset: { _ref } })
test('deduplicate pictures, cap at three and prefer the full film', () => {
  assert.deepEqual(
    mediaIds({
      image: upload('a'),
      gallery: ['a', 'b', 'c', 'd'].map(upload),
      video: upload('preview'),
      film: upload('film'),
    }),
    { images: ['a', 'b', 'c'], film: 'film' },
  )
  assert.equal(mediaIds({ video: upload('preview') }).film, 'preview')
})

test('sample chronological frames and release the model on success or failure', async (t) => {
  let destroyed = 0
  const times = []
  class Video extends EventTarget {
    duration = 100
    videoWidth = 1280
    videoHeight = 720
    set src(value) {
      this.dispatchEvent(new Event('loadedmetadata'))
    }
    set currentTime(value) {
      times.push(value)
      this.dispatchEvent(new Event('seeked'))
    }
    removeAttribute() {}
    load() {}
  }
  globalThis.document = {
    createElement: (tag) =>
      tag === 'video'
        ? new Video()
        : { getContext: () => ({ drawImage() {} }) },
  }
  globalThis.window = {
    LanguageModel: {
      availability: async () => 'available',
      create: async () => ({
        prompt: async ([{ content }]) => {
          assert.equal(content.filter((c) => c.type === 'image').length, 4)
          return ' Sample summary '
        },
        destroy() {
          destroyed++
        },
      }),
    },
  }
  t.after(() => {
    delete globalThis.window
    delete globalThis.document
  })
  const doc = { video: upload('preview') }
  const text = await describeMedia(doc, async () => [
    { _id: 'preview', url: 'https://cdn.sanity.io/files/example.mp4' },
  ])
  assert.equal(text, 'Sample summary')
  assert.deepEqual(times, [10, 35, 65, 90])
  await assert.rejects(
    describeMedia(doc, async () => []),
    /uploads/,
  )
  assert.equal(destroyed, 2)
})
