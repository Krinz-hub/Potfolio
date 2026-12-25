# Dev Kansakar — Interactive portfolio

Scroll through seven scenes, drag the timeline or select a chapter. The intro draws a particle portrait from `public/images/dev-kansakar.png`. The Log covers education, experience and skills. Select **Explore projects** for the GitHub collection. Videos, Gallery, Play and Contact follow.

## Development

Use Node.js 22.13+ with npm for the included Cloudflare tooling.

- Run `npm ci` and `npm run dev` for development.
- Run `npm run lint` and `npm run build` before publishing. The complete static site is in `out/`.
- Run `OFFLINE_BUILD=1 npm run build -- --webpack` to use the saved project and video lists without fetching either feed.
- Set `SITE_URL` at build time if the production domain differs from https://buildwithdev.in.

## Rocket Rush

Select **Play** on the timeline and press the **PLAY** key to open the enlarged handheld. Shoot blue rocks with Space or Fire, steer with the arrow keys or A and D, and dodge orange fireballs. Drag on the screen for combined movement and shooting. P pauses the game and Escape closes it. The best score is saved locally. The **BUILD** key returns to Projects.

## Content

- Projects load from the public GitHub account in `data/profile.ts` at build time and refresh on each page load. If GitHub is unavailable the site retains the build snapshot. If the build cannot fetch GitHub, it uses the saved entries in `data/projects.ts`.
- `lib/github.ts` checks up to 100 repositories by latest push and skips forks, empty projects, disabled or archived repositories, this portfolio and repositories without a detected language. Edit `featured` and `captions` in `data/projects.ts` for priority and display copy. New repositories use GitHub metadata and a terminal icon by default. The load button adds four projects at a time.
- `lib/uploads.ts` reads the public YouTube feed at build time. Gaming and tech share a responsive wall of linked thumbnails in upload order. Every thumbnail links to YouTube. Rebuild to refresh the feed. If the feed fails during the build, `data/videos.ts` supplies a saved list. Thumbnails require an internet connection.
- The résumé button downloads `public/Dev-Kansakar-Resume.pdf`. Replace that file to update the download.
- The portfolio starts in dark mode. The header switches themes and pauses decorative motion independently. Both choices persist locally across chapters and visits. System reduced-motion settings take priority. The game remains playable.
- Edit skill cards, contact shortcuts and video topic matches in `components/stage/orbits.tsx`. Projects, Gallery and Rocket Rush supply their own orbit actions. Each shortcut is a button or link that pauses on hover or keyboard focus. The full skills list lives in `data/profile.ts`.
- `components/stage/particles.ts` samples the rendered 3D models on the GPU to create monochrome point clouds and assemble the lettering. `media.ts` samples the console poster for its particle entrance. The halftone sweep plays once when leaving Intro. Revisited scenes skip the longer particle entrances. Video frames open in sequence, prints develop as they fan out, and the handheld powers up from a single scan line.
- `components/stage/` renders the Three.js room, portrait, props and titles. The 3D lettering uses outlines derived from Inter under the SIL Open Font License in `public/lettering-license.txt`. Without WebGL the site shows a static portrait and plain titles.
- `data/profile.ts` contains the contact links, Log biography, education, experience and skill groups. The Log also links to recent LinkedIn activity.
- `components/device/` draws the 3D model and pixel display. The HTML links still work with the static poster when motion is reduced or WebGL is unavailable.

## Add photos to the gallery

1. Drop JPG, PNG, WebP, AVIF or GIF files directly into `public/gallery/`. Remove any starter illustrations you want to replace.
2. Name files like `06-Pokhara-at-dusk.jpg`. The number controls the order. The remaining text becomes the caption, with spaces in place of hyphens and underscores.
3. Run `npm run build` and publish the refreshed `out/` when ready. All files in `public/` are publicly accessible once deployed, including the original image metadata.

The print previews are square. Select the center print to see the complete photo. Swipe, use the arrows, or press the left and right arrow keys to browse. Escape closes the viewer. An empty gallery folder hides the section and its navigation link.
