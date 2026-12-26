# Fieldnotes

A standalone photo journal for Aadithya Venkatanarayanan. This project is separate from the engineering portfolio.

## Run

Use Node 24 LTS, then run `npm install` and `npm run dev`. The isolated runtime installed for this project is available at `/Users/aadit/.local/share/nodejs/node-v24.22.1-darwin-arm64/bin`; add it to your shell's PATH when using the project. `npm run build` checks TypeScript and creates the static site in `dist/`.

To run the UI tests, have Google Chrome installed and run `npm test`. Playwright starts and stops the local Vite server automatically.

## Edit the journal

The top navigation links to the detailed About Me and camera gear sections on the homepage (`#about-me` and `#gear`). Phone-sized touch layouts group the same links in a hamburger menu; desktop layouts keep the links visible.

In `src/photos.ts`, `photos` contains image metadata, captions, alternative text, and source credits. `journalStories` controls each essay's title, opening passage, interlude, closing note, color treatment, and ordered `photoIds`.

Place your photographs in `public/images/` and add a 900px-wide variant at the matching path under `public/images-900/`. Supply the full image dimensions, descriptive alt text, your name and source URL, and set `sample` to `false` for your own work.

In `src/PortfolioApp.tsx`, `heroSlides` and `stripPhotos` select the ordered photo IDs for the homepage covers and filmstrip. The viewer supports arrow keys, Escape, and returning focus to the opening button.

The Wall Display page (`?page=wall-display`) uses `wallPhotoIds` in `src/WallDisplay.tsx` to select prints. Its photorealistic room backdrop is in `src/wall-room.webp`. The framed 36 × 24-inch mockups preserve each photo's full composition with matting where needed. The preview is not shown at physical scale.