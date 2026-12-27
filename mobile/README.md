# mobile

Android app that saves posts from X, Instagram, TikTok and Reddit to Feridinha and to the gallery. The sheet then offers three actions: copy the file, copy the link or share.
The app itself shows the history of the account: albums, photos and videos, with upload, details and delete. The account button signs out or deletes the account.
Uploads are anonymous up to 15MB. Past that, the sheet offers a login, which raises the limit to 100MB. The onboarding ends on the same login, and it can be skipped.
Store reviewers hold the logo on the login screen to type an access code, which opens a demo account. The API only takes it when `APP_ACCESS_CODE` is set.
Three ways in: the system Share menu, the "Save link" Quick Settings tile (reads the copied link) and "Paste a link" in the app.

Built with [NitroUI](https://www.npmjs.com/package/nitro-ui-cli): React on native Android views, with the JavaScript running on the UI thread.

```bash
bun install
bun run android --list-devices          # then: bun run android --device <serial>
bun run start                           # dev server for the debug build
bun run apk                             # release APK in android/app/build/outputs/apk/release
bun run typecheck
```

- `Modules/`: the Kotlin side. `Controls` (text, touch, shapes, motion), `Device` (launches, clipboard, tile, session storage), `Login` (Google, Discord and the browser tab), `Media` (thumbnails, photo viewer, video) and `Transfers` (picker, uploads, gallery). After editing a `*.nitro.ts` spec, run `bunx nitro-ui prepare`.
- The share sheet runs in its own process (`:share`). Both processes read the same session and history, and sync when the app comes back to the front.
- PostHog gets errors and crashes from release builds, through `feridinha.com/faro` (`FeridinhaApp.kt`). It also gets `app_launch` (cold or warm start, in ms) and `app_frames` (slow and frozen frames of each visit). Session replay is off: `SESSION_REPLAY` turns it on. It only covers standard Android views in a replay, so a new view that shows user media needs `NO_CAPTURE`. It does not record deep links, since they carry login tickets.
- Pass icons through `Icon`: a plain `Image` only loads while it is on screen, so it stays empty in a sheet that opens from below.
- The link parser, the logo and the loading animations come from `../extension/utils`. `bundler/sharedTsconfig.ts` makes them build without installing the extension.
- Glide stays on 5.0.7: newer versions need compileSdk 37, and NitroUI uses 36.
- The launcher icons and the tile are generated: see the logo notes in `../extension/README.md`.
- `store/` holds the Google Play screenshots as HTML, with their own README.
- `NITRO_PUBLIC_API_URL` in `.env.local` points the app to another API. The default is production.
- The session saved by the old React Native app is read on the first launch, so an update keeps the login.
