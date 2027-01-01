# Portfolio content editor

This standalone Sanity Studio manages projects, biographies, contact details and social links. It is separate from the public portfolio bundle.

The owner's dedicated project is `dntp46vk`, with a verified public `production` dataset. Eleven projects, one profile and 101 media assets have been imported. The editor origin is registered and the Studio is deployed. Full films retain their working original URLs; direct Studio uploads can replace them.

From this folder, run `npm ci`. The actual project and dataset are defaults in `environment.ts`; `.env.example` documents public overrides. Keep authentication tokens out of files and public source. The one-time import uses the project-scoped `SANITY_AUTH_TOKEN` supplied through secure environment settings, rather than borrowing a browser/CLI session.

```sh
npm run typecheck
npm test
npm run import:check
npm run dev
```

The migration checks all original-media checksums before writing. It imports only the complete published cases from the portfolio's existing records, preserves slugs, order, credits and homepage visibility, and uploads original images and lightweight gallery previews to owned Sanity storage. Full-film URLs are retained because the setup proxy rejects large film uploads. It never overwrites an existing imported document or draft. Missing full films require `npm run import:assets` from the repository root first.

After binding the dedicated project's token, run `npm run import:content`. This creates public published content and uploads media; a dry run never writes to Sanity. The current source contains eleven published projects and one global profile. The importer rechecks existing documents/drafts after uploading assets and never replaces them.

The reserved editor host is the personal-account Cloudflare Pages project `yeshua-obi-studio`. Before publishing it, allow the exact origin `https://yeshua-obi-studio.pages.dev` with credentials in this Sanity project's CORS settings. Then build and deploy with the owner's personal Cloudflare authentication:

```sh
npm run build
CLOUDFLARE_ACCOUNT_ID=4cc9c7cf9ced4d7ddfbd94fb29a84342 npx wrangler pages deploy dist --project-name yeshua-obi-studio --branch main
```

The editor is excluded from indexing and uses Sanity's own user authentication for editing. A project write token is never part of its public bundle.

Only after the imported content is verified, set `SANITY_PROJECT_ID=dntp46vk` and `SANITY_DATASET=production` for the public portfolio build. It reads a published snapshot during the static build. If anonymous reads do not return content, supply SANITY_BUILD_TOKEN through the build environment only; never use a public-prefixed variable or ship credentials to browsers. configured API errors/incomplete global content fail the build rather than silently reverting to stale content. Drafts stay out of cards, routes, structured data and sitemap, and `showInCarousel` / `showInHomeGrid` control homepage placements independently. Without those activation variables, the reviewed local content remains available for development and review builds.

Public website reads and deploy-on-publish must be connected and verified before editor changes are described as live. The temporary Cloudflare project uses direct uploads; automatic builds require resolving Git integration or configuring an authenticated CI deployment. Existing GitHub app access must be preserved during troubleshooting.

## Editing and priority

Drag projects directly in **Projects** using the handle beside the thumbnail. The order saves automatically. The list shows consecutive positions, total/last/next positions, and draft visibility. Draft and published versions receive the same rank without publishing draft content. New projects receive the next priority value automatically. Ordering uses Sanity’s orderable document list and orderRank throughout the website. Use **Projects** to edit cover, gallery, preview loop, full film, category membership and case-study text. The same ordered list feeds Work and each category. Use **Profile, images & contact** for the About portrait and logo.

Use **Prioritise in homepage carousel** and **Prioritise in homepage grid** under Publishing to choose projects independently for each section. Choices come first in global priority order; remaining slots fill from other published projects in that same order. With no choices, selection is automatic. The carousel holds up to six. Grid capacity is based on the number of published, complete projects: fewer than six = no grid; 6–8 = three slots; 9–11 = six; 12–17 = nine; 18+ = twelve. This keeps complete rows and reserves projects for Work. If choices exceed capacity, the highest-priority choices display. New projects start unselected and can still be included through automatic backfill. All published projects remain in Work.

### Project copy

**Suggest missing details** uses the written brief. For an empty summary, **Describe uploaded media** uses Chrome’s on-device multimodal Prompt API. Use a supported desktop installation over HTTPS or localhost. First use may download a model. The action reads up to three distinct cover/gallery images and four frames from the uploaded full film or preview. Audio and external film links are excluded. Check the proposed summary before applying it to the draft. The entire field stays marked as an assumption until you remove `description` from the review list. Review flags are advisory and do not block publication.

### Logo projects

From `cms`, run `node logo-drafts.mjs` with `SANITY_AUTH_TOKEN` to preview the two new records. With a token permitted to create drafts, run `node logo-drafts.mjs --apply`. It skips existing slugs and appends missing drafts after current ranks with both homepage priorities off. Add the cover, alt text, preview, film, summary and story before choosing Published and publishing.

See [Publish from Sanity](../README.md#publish-from-sanity) for the scheduled website deployment and required GitHub secrets.

## Manual & About

In Music, edit Featured record to change the artist, title, four-digit year, cover and Spotify share link. Use a square cover and paste a link copied from an album or track. A blank link searches Spotify albums by artist and title. The link appears after the visitor takes the record out. The record always appears first. The closing sentence automatically uses its title and artist. Use Performances to add or reorder the videos that follow. Upload a video and drag the Sleeve frame slider to choose its cover. The default is one second into the recording.

Fashion controls the rotating gallery. Instagram holds up to ten manually selected posts. Writing & interests contains the poem, section introductions and linked cards. About & experience contains the personal story and dated entries without case studies. Use Projects for full case studies. After publishing in Studio, the scheduled portfolio build checks for changes every 15 minutes.
