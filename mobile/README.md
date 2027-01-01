# mobile

Android app that saves posts from X, Instagram, TikTok and Reddit to Feridinha and to the gallery. The sheet then offers three actions: copy the file, copy the link or share.
The app itself shows the history of the account: albums, photos and videos, with upload, details, delete and filters by media type and by the network each post came from. Holding a file starts a selection, to delete several files or to create an album from them. An album can be renamed and shared as a link, and its files can have a description.
The highlights tab shows the community picks of today and yesterday, with likes, and is hidden in The Little F. The picks come from the PostHog flag `daily-highlight`, the same one the site reads. The star in the viewer suggests one of your own photos or videos.
The tab bar has the gallery, the highlights and the account, which holds the achievements, the linked accounts, the API keys, the tutorial, sign out and account deletion.
Linked accounts connects and disconnects Twitch, Google and Discord, picks which one gives the name and picture, and merges two accounts when the new login already has one. API keys creates, copies and deletes keys, and has the values to set up DankChat.
Uploads are anonymous up to 15MB. Past that, the sheet offers a login, which raises the limit to 100MB. The onboarding ends on the same login, and it can be skipped.
Store reviewers hold the logo on the login screen to type an access code, which opens a demo account. The API only takes it when `APP_ACCESS_CODE` is set.
Three ways in: the system Share menu (a post link or any file), the "Save link" Quick Settings tile (reads the copied link) and the "Send" button in the app.

Built with [NitroUI](https://www.npmjs.com/package/nitro-ui-cli): React on native Android views, with the JavaScript running on the UI thread.

```bash
bun install
bun run android --list-devices          # then: bun run android --device <serial>
bun run start                           # dev server for the debug build
bun run apk                             # release APK in android/app/build/outputs/apk/release
bun run typecheck
```

- `Modules/`: the Kotlin side. `Controls` (text, touch, shapes, motion, sheets that follow the keyboard), `Device` (launches, clipboard, session storage), `Login` (Google, Discord and the browser tab), `JellyTabs` (the tab bar), `Media` (thumbnails, photo viewer, video) and `Transfers` (picker, uploads, gallery). After editing a `*.nitro.ts` spec, run `bunx nitro-ui prepare`.
- The share sheet runs in its own process (`:share`). Both processes read the same session and history, and sync when the app comes back to the front.
- The interface icons come from [solar-icons](https://github.com/saoudi-h/solar-icons) (`@solar-icons/static` 2.8.0). The set is [Solar](https://www.figma.com/community/file/1166831539721848736) by 480 Design, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). To add one, copy its SVG to `src/icons/solar/<name>-<style>.svg` and replace `currentColor` with `#fff`: use `linear`, or `bold` for a selected state. The package only exports strings and takes 160 MB, so it is not a dependency. The brand icons come from [Font Awesome Free](https://github.com/FortAwesome/Font-Awesome), also CC BY 4.0. The licenses page of the account tab lists them, with the font and the libraries: add new ones to `licenses.ts`.
- PostHog gets errors and crashes from release builds, through `feridinha.com/faro` (`FeridinhaApp.kt`). It also gets `app_launch` (cold or warm start, in ms) and `app_frames` (slow and frozen frames of each visit). Session replay is off: `SESSION_REPLAY` turns it on. It only covers standard Android views in a replay, so a new view that shows user media needs `NO_CAPTURE`. It does not record deep links, since they carry login tickets.
- Pass icons through `Icon`: a plain `Image` only loads while it is on screen, so it stays empty in a sheet that opens from below.
- The onboarding practice shares an image that teaches the share list. It is drawn in HTML in `practice/`: `bun practice/render.ts` writes it to the Android assets and to `client/public/app`, where its link points. Set `BUN_CHROME_PATH` when Chrome isn't found.
- The link parser, the logo and the loading animations come from `../extension/utils`. `bundler/sharedTsconfig.ts` makes them build without installing the extension.
- The app is called Feridinha in Portuguese and in Brazil, and The Little F everywhere else. Android picks `app_name` from `values-pt`, `values-mcc724` (a Brazilian SIM card, in any language), `values-en-rBR` (region set to Brazil, for devices without a SIM card) or `values`. The English texts read that same label through `Device.appName`, so they always match the icon and the Share menu: never write the name in them. `src/config.ts` picks the domain from the same label: The Little F uses thelittlef.com for the API, the files and the site. The thumbnails always come from `c.feridinha.com`, the only domain with Cloudflare transformations on.
- Glide stays on 5.0.7: newer versions need compileSdk 37, and NitroUI uses 36.
- The launcher icons and the tile are generated: see the logo notes in `../extension/README.md`.
- `store/` holds the Google Play screenshots as HTML, with their own README.
- `NITRO_PUBLIC_API_URL` in `.env.local` points the app to another API. The default is production.
- The session saved by the old React Native app is read on the first launch, so an update keeps the login.
