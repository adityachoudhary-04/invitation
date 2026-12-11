# Nitin Weds Vandana

**A Royal Celebration of Togetherness**  
Saturday, 20 February 2027 · Siya Marriage Garden, Shivpuri, Madhya Pradesh

An English and Hindi invitation with illustrated palace doors, a family invitation, original bride and groom illustrations, an India-time countdown, directions, a calendar download, optional music, and guest sharing.

## Open the invitation

The distribution includes a built site in `dist/`. Double-click `dist/invitation.html` for a self-contained preview, including artwork and music. Serve the regular `dist/index.html` over HTTP or HTTPS for guest sharing and social previews. The production site needs only static hosting.

## Develop and build

Use Node.js 22.12 or later and npm. From the project directory, run:

```sh
npm install
npm run dev
```

Open the local address printed by Vite. To check and produce the site:

```sh
npm test
npm run build
npm run preview
```

The build runs TypeScript checks and writes the optimized site to `dist/`. To regenerate the optional single-file copy after a build, run `npm run standalone`. It bundles local artwork and media, so it may grow considerably when you add photographs or a music file.

## Project structure

| Path | Contents |
| --- | --- |
| `src/wedding.json` | Names, parents, bilingual labels, date, time zone, venue, media, optional guest features, and publishing settings |
| `src/main.tsx` | Invitation sections, translation controls, music controls, calendar interaction, and sharing |
| `src/core.mjs` | Zoned date calculations, countdown units, and calendar generation |
| `src/audio.ts` | Original synthesized instrumental music and optional audio-file playback |
| `src/style.css` | Responsive layout, Tailwind utilities, paper textures, borders, and animations |
| `public/art/` | Original SVG illustrations, AVIF and WebP portraits, favicon, and the 1200 × 630 social image |
| `scripts/illustrate.py` | Editable drawing source for the vector plates; uses Python's standard library |
| `vite.config.mjs` | Production metadata, portable asset paths, and motion integration |
| `tests/` | Time-zone, countdown, and calendar regression tests |

## Update the wedding information

Edit `src/wedding.json`, rebuild, and redeploy. Each translated label contains `en` and `hi` values. The names, parentage, venue, date, opening screen, invitation text, calendar export, and metadata read from this file.

- Use `YYYY-MM-DD` for a date and 24-hour `HH:mm` for a confirmed time. Keep `timezone` as `Asia/Kolkata` for Shivpuri.
- Leave `time` and `endTime` set to `null` for the all-day invitation. The countdown targets midnight in India, which is 18:30 UTC on the preceding date. The calendar uses an exclusive end date of 21 February. A confirmed start time changes both the countdown and the calendar. Add an end time only when known.
- Update the supplied Maps share link in `venue.directions` if the family changes the location.
- Put replacement portrait files in `public/photos/`. Set the corresponding `portrait.src` to a path such as `photos/bride.webp` and `portrait.avif` to its AVIF version or an empty string. Local paths are relative to `public/`. A centered square image suits the jharokha frame.
- Music starts on a guest's tap. The built-in music is an original synthesized melody. To replace it, place an original or licensed audio file in `public/music/` and set `music.file` to its relative path. Adjust `music.volume` from 0 to 1 or set `music.enabled` to false. The music pauses when guests leave the tab.
- The normal install enables Framer Motion for section reveals. If the optional package is unavailable, the same reveals use the browser's Web Animations API. Door animation uses CSS. Reduced-motion preferences bypass decorative transitions.

## Add confirmed events, photos, and guest responses

The default ceremony, gallery, and contact arrays are empty. Use these fields when the family supplies details:

| Field | Required values |
| --- | --- |
| `ceremonies[]` | `kind`, `confirmed: true`, `date`, `time`, and bilingual `details`. A bilingual `title` is optional. |
| `gallery[]` | `src` and descriptive bilingual `alt`. Add an optional bilingual `group` for a caption such as family memories. |
| `rsvpUrl` | A working HTTPS guest-response page. The invitation links directly to it. |
| `contacts[]` | Bilingual `name` and a family-approved `phone` including country code. |

Supported ceremony kinds are `ganesh`, `haldi`, `mehendi`, `sangeet`, `baraat`, `varmala`, `phere`, and `reception`. Each has its own illustration, bilingual default title, and accent. List events in the order guests should see them.

## Deploy and share

| Host | Procedure |
| --- | --- |
| Vercel | Import the source repository, select Vite, run `npm install` and `npm run build`, and publish `dist`. The build can use Vercel's production domain for the preview image. |
| Netlify | Import the source with `npm run build` as the build command and `dist` as the publish directory. For a manual deployment, upload the built folder with `index.html` at its root. |
| GitHub Pages | Build locally and upload the **contents** of `dist` to a publishing branch. Select that branch and its root folder under repository Settings → Pages. Relative asset paths support project URLs under a repository name. |

For a custom domain, manual upload, or GitHub Pages deployment, set `site.publicUrl` to the final HTTPS invitation URL, including any repository subdirectory and trailing slash. Rebuild and publish. WhatsApp and other crawlers can then fetch the absolute social-image URL from the initial HTML. Without an explicit URL, Vercel and Netlify builds use their provided host settings, and guest sharing uses the current page address.

The social artwork is `public/art/social-preview.jpg`. Replace it with a 1200 × 630 image when names or dates change, then update `site.socialImage` if the filename changes. Set `site.favicon` to replace the NV emblem. A new image filename helps refresh cached link previews.

Search indexing is disabled by default. Set `site.allowIndexing` to true only if the family wants search discovery. Guests with the published URL can open the invitation.

## Guest experience checks

The language preference persists across visits. The intro plays once per tab session. Opening and skipping both reveal the full invitation. For a fresh cover, use a new private browsing session. The music preference always begins paused on a new page load. The closing share button offers WhatsApp, link copying, and native sharing when the device supports it.

For the final host check, open the published URL on a guest's phone, follow the Maps pin, import the all-day calendar event, and share the link in WhatsApp to inspect its live preview. WhatsApp controls its own image cache.
