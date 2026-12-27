# mobile

Android app that saves posts from X, Instagram, TikTok and Reddit to Feridinha and to the gallery. The sheet then offers three actions: copy the file, copy the link or share.
Uploads are anonymous up to 15MB. Past that, the sheet offers a login, which raises the limit to 100MB. The onboarding ends on the same login, and it can be skipped.
Three ways in: the system Share menu, the "Save link" Quick Settings tile (reads the copied link) and "Paste a link" in the app.

```bash
bun install
bun run android                                # debug build, needs Metro
bunx expo prebuild --platform android          # then, in android/: ./gradlew :app:assembleRelease
```

- `modules/share-sheet`: the see-through activity behind the sheet, the Direct Share shortcut, the tile, the file copy, the login tab and the circular reveal.
- `plugins/withShareSheet.js`: declares the share target and drops the storage permission on Android 10+. Keep it before `expo-media-library` in `app.json`, because mods run in reverse order.
- The link parser, the logo and the loading animations come from `../extension/utils`.
- The icons in `assets/` and the tile are generated: see the logo notes in `../extension/README.md`.
- `EXPO_PUBLIC_API_URL` points the app to another API. The default is production.
