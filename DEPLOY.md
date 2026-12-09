# Putting Kill Tony Nights online

The game is a static site: no server, no database, no accounts. A host only hands out
files, so a free CDN host copes with a Reddit rush without any setup on your side. The
title screen is about 0.4 MB and a first night about 5 MB, nearly all of it sound clips.
10,000 players is roughly 50 to 100 GB, so pick a host with no bandwidth cap.

## 1. Build

```sh
tools/build.sh https://YOUR-SITE.pages.dev
```

This makes `dist/`. **Upload only `dist/`, never the project folder.** The project folder
has `reference/` in it (over 2 GB of photos and show videos) and must not go online.
The build copies only the game, checks that no photos or videos got in, and stamps a
version on every file so players never get a mix of old and new files after an update.

You won't know the URL until the first upload. Build without it, upload, then build
again with the URL and upload again. The URL only matters for the link preview image.

## 2. Host it (pick one)

**Vercel (connected to GitHub).** Import the GitHub repo once at https://vercel.com/new and
leave the settings alone: `vercel.json` builds `dist/`, fills in the site URL and sets the
caching. After that, every push to `main` updates the site.

**Cloudflare Pages.** Free, unlimited bandwidth, global CDN, and it reads
the caching rules the build writes (`dist/_headers`).
Dashboard → Workers & Pages → Create → Pages → *Upload assets* → drag in `dist/`.
Or from a terminal: `npx wrangler pages deploy dist --project-name kill-tony-nights`.

**Netlify.** Check your plan's bandwidth cap first: 100 GB is only about 10,000 to 20,000 players.
Drag `dist/` onto https://app.netlify.com/drop. Also reads `_headers`.

**itch.io.** Good if you want comments and a game page. Zip the *contents* of `dist/`
(so `index.html` is at the top of the zip), make a new HTML project, set the viewport to
1600 × 900 and tick "Mobile friendly" and "Fullscreen button".

**GitHub Pages.** Works, but ignores `_headers`, and its traffic limit is soft. The
`.gitignore` keeps `reference/` out of the repo; check that before your first push.

## 3. Before you post on Reddit

- [ ] Play a full night on a computer and on a phone, held sideways. On an iPhone, check you
      hear the voices, with the ringer switch off too.
- [ ] Paste your link into a Discord message or https://www.opengraph.xyz to check the
      preview card shows (it's `assets/og.jpg`, made from `tools/og_card.html`).
- [ ] Sound clips: anything you put in `assets/audio/` is published. Short clips in a free,
      non-commercial fan game are usually tolerated, but they belong to the show, so be
      ready to take them down if asked. With no clips the game uses its own beeps.
      The voice clips are uncensored (swearing included); fine for the KT crowd, but say
      "contains strong language" in the Reddit post. To remove one, delete it in Clip Studio
      (or delete its mp3).
- [ ] Photos: the characters use faces cut from your reference photos, and the booth posters
      are the real High School DxD and Evangelion posters. Night 3's ending uses your Hosier Lane photo. Same deal as the clips: fine for a
      free parody fan game, but they're other people's images, so take them down if asked.
      To swap a face, change its outline in `tools/build_faces.py` and re-run it.
- [ ] Read the subreddit's rules on self-promotion first; some only allow it on certain days.
- [ ] To update after launch: change the code, run `tools/build.sh <url>` again and upload
      `dist/` again. Players get the new version on their next visit.

## What's in place for a lot of players at once

- No server to overload: everything is static files on a CDN.
- One script file, and each night only loads its own sounds, a few at a time. Long bits
  (visitors, songs) load when they start.
- Sound goes through Web Audio (`js/web_clip.js`), which phones allow after one tap.
- No requests for sound files that don't exist (the build writes the list of real ones).
- Smooth on phones (tested at 60 fps on a 6×-slowed CPU).
- Portrait phones are asked to rotate; landscape phones get bigger text; there's a
  fullscreen button on touch screens.
- First-time hints explain each threat the first time it happens. Night 1 gives you 20
  quiet seconds at the start.
- Share buttons on the game-over and 6 AM screens (phone share sheet, or copy to clipboard).
- If loading an image stalls it's skipped after 8 seconds instead of hanging on LOADING.
- The game pauses when you switch tabs or apps; progress is saved in the browser
  (and private browsing just doesn't save).
