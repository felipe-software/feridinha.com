# mobile

Android app that saves posts from X, Instagram, TikTok and Reddit to Feridinha and to the gallery. The sheet then offers three actions: copy the file, copy the link or share.
Uploads are anonymous up to 15MB. Past that, the sheet offers a login, which raises the limit to 100MB. The onboarding ends on the same login, and it can be skipped.
The first screen is the account history as a gallery: albums as folders, then the uploads by day. "Send" takes photos, videos and copied links. An upload opens as a full page, with swipe, zoom, rotation, details and delete.
Three ways in for posts: the system Share menu, the "Save link" Quick Settings tile (reads the copied link) and "Paste a link" in the app.

```bash
bun install
bun run android                                # debug build, needs Metro
bunx expo prebuild --platform android          # then, in android/: ./gradlew :app:assembleRelease
```

- `modules/share-sheet`: the see-through activity behind the sheet, the Direct Share shortcut, the tile, the file copy, the logins (browser tab, Google sheet and Discord app) and the circular reveal.
- `plugins/withShareSheet.js`: declares the share target and drops the storage permission on Android 10+. Keep it before `expo-media-library` in `app.json`, because mods run in reverse order.
- The link parser, the logo and the loading animations come from `../extension/utils`.
- The icons in `assets/` and the tile are generated: see the logo notes in `../extension/README.md`.
- `EXPO_PUBLIC_API_URL` points the app to another API, and `EXPO_PUBLIC_CDN_URL` to another file host. Both default to production.
- Thumbnails come from Cloudflare Transformations (`src/history/thumbSource.ts`). They keep the shape of the file, so the grid crops them and the full page opens at the right ratio. Keep a single set of options: the free plan counts each file and size once a month, up to 5,000. Past that, or on any error, the app loads the original image or the frame read by `VideoFrame.kt`, which also gives the video duration.
- `modules/zoom-image` is the full page photo: [Telephoto](https://github.com/saket/telephoto) over the Glide that `expo-image` already uses. It keeps the drag while zoomed and hands it to the pager at the edge. Telephoto has no rotation, so the two finger turn is ours: it snaps to 90 degrees and does not change the file.
- The photo is a real screen of a [Blank Stack](https://github.com/eds2002/react-native-screen-transitions) (`src/components/HomeStack.tsx`), which draws the zoom and the pull down to close. `PhotoCell` is the only source boundary: it sits over the cell of the photo on screen and the grid scrolls under it, so closing always lands on the right cell. Closing by drag is off while the photo is zoomed or turned.
- Gesture Handler, Reanimated and Worklets are newer than the versions Expo SDK 58 pins (`expo.install.exclude`). Worklets stays on 0.14, with Reanimated 4.8: `expo-modules-core` 58 does not build with 0.15, because it does not set `WORKLETS_STABLE_API_TARGET`.

## Login

Google opens the native account sheet and Discord opens its own app. Both fall back to the browser tab when the API has them off, or when the sheet or the app is not there. Twitch has no login screen in its app, so it always uses the browser tab.

- **Google:** create an Android OAuth client in the Google project of `GOOGLE_CLIENT_ID`, with the package `com.feridinha.app` and the SHA-1 of each signing key (EAS, Play and debug). Then set `IS_GOOGLE_APP_LOGIN_ENABLED=true` in the API.
- **Discord:** on by default. `DISCORD_APP_REDIRECT_URL` in the API holds the redirect registered in the Discord portal, `discord-1530299737234870433:/authorize/callback`, and an empty value turns it off. The scheme is declared in the manifest of `modules/share-sheet`.
