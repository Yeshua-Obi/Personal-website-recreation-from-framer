import { useState } from 'react'
import {
  type DocumentActionComponent,
  type FieldProps,
  useDocumentOperation,
  useFormValue,
  useClient,
} from 'sanity'
import { describeMedia, mediaIds, type Media } from './media-description'
import { suggestMissingDetails } from './suggestions'

export function AssumptionField(props: FieldProps) {
  const fields = useFormValue(['assumedFields'])
  const assumed = Array.isArray(fields) && fields.includes(props.name)
  return (
    <div>
      {assumed && (
        <p style={{ color: '#a26b00', fontWeight: 600 }}>
          Suggested assumption — review this field, then remove its name from
          “Assumptions awaiting review”.
        </p>
      )}
      {props.renderDefault(props)}
    </div>
  )
}
export const SuggestDetails: DocumentActionComponent = (props) => {
  const [open, setOpen] = useState(false)
  const { patch } = useDocumentOperation(props.id, props.type)
  const document = (props.draft || props.published || {}) as Record<
    string,
    unknown
  >
  const suggestions = suggestMissingDetails(document)
  const names = Object.keys(suggestions)
  return {
    label: 'Suggest missing details',
    disabled: Boolean(patch.disabled),
    onHandle: () => setOpen(true),
    dialog: open
      ? {
          type: 'dialog',
          header: 'Review suggested assumptions',
          onClose: () => {
            setOpen(false)
            props.onComplete()
          },
          content: (
            <div style={{ padding: 24 }}>
              <p>
                Suggestions use only your written project brief. Choose
                “Describe uploaded media” separately for visual analysis.
                Existing fields, dates and credits are never invented or
                replaced.
              </p>
              {names.length ? (
                <>
                  <p>
                    These suggestions remain in the draft until you review and
                    publish it.
                  </p>
                  {names.map((name) => (
                    <div key={name} style={{ marginBottom: 16 }}>
                      <strong>{name} — assumed</strong>
                      <pre style={{ whiteSpace: 'pre-wrap' }}>
                        {JSON.stringify(suggestions[name], null, 2)}
                      </pre>
                    </div>
                  ))}
                  <button
                    onClick={() => {
                      patch.execute([
                        {
                          set: {
                            ...suggestions,
                            assumedFields: [
                              ...new Set([
                                ...(Array.isArray(document.assumedFields)
                                  ? document.assumedFields
                                  : []),
                                ...names,
                              ]),
                            ],
                          },
                        },
                      ])
                      setOpen(false)
                      props.onComplete()
                    }}
                  >
                    Apply these suggestions to draft
                  </button>
                </>
              ) : (
                <p>
                  Add a project brief first. Suggestions fill only missing
                  fields.
                </p>
              )}
            </div>
          ),
        }
      : undefined,
  }
}

export const DescribeMedia: DocumentActionComponent = (props) => {
  const client = useClient({ apiVersion: '2025-02-19' })
  const { patch } = useDocumentOperation(props.id, props.type)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<{
    text?: string
    error?: string
    revision?: string
  }>()
  const doc = props.draft || props.published
  const media = (doc || {}) as Media
  const { images, film } = mediaIds(media)
  const close = () => {
    setResult(undefined)
    props.onComplete()
  }
  const stale = result?.revision !== doc?._rev || Boolean(doc?.description)
  return {
    label: busy ? 'Analysing media locally…' : 'Describe uploaded media',
    disabled:
      busy ||
      !!patch.disabled ||
      !!doc?.description ||
      (!images.length && !film),
    onHandle: async () => {
      setBusy(true)
      try {
        const text = await describeMedia(media, (ids) =>
          client.fetch('*[_id in $ids]{_id,url}', { ids }),
        )
        setResult({ text, revision: doc?._rev })
      } catch (error) {
        setResult({
          error:
            error instanceof Error ? error.message : 'Media analysis failed.',
        })
      } finally {
        setBusy(false)
      }
    },
    dialog: result
      ? {
          type: 'dialog',
          header: 'Review AI summary',
          onClose: close,
          content: (
            <div style={{ padding: 24 }}>
              {result.error ? (
                <p role="alert">{result.error}</p>
              ) : (
                <>
                  <strong>
                    Assumption — verify the entire summary against the original
                    work.
                  </strong>
                  <p>{result.text}</p>
                  {stale && (
                    <p>
                      The project changed. Close and regenerate before applying.
                    </p>
                  )}
                  <button
                    disabled={stale || !!patch.disabled}
                    onClick={() => {
                      const fields = Array.isArray(doc?.assumedFields)
                        ? doc.assumedFields
                        : []
                      patch.execute([
                        {
                          set: {
                            description: result.text,
                            assumedFields: [
                              ...new Set([...fields, 'description']),
                            ],
                          },
                        },
                      ])
                      close()
                    }}
                  >
                    Apply to draft for review
                  </button>
                </>
              )}
            </div>
          ),
        }
      : undefined,
  }
}
