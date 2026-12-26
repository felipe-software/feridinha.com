# mobile

Android app that saves posts from X, Instagram, TikTok and Reddit to Feridinha. Uploads are anonymous.
Three ways in: the system Share menu, the "Save link" Quick Settings tile (reads the copied link) and "Paste a link" in the app.

```bash
bun install
bun run android                                # debug build, needs Metro
bunx expo prebuild --platform android          # then, in android/: ./gradlew :app:assembleRelease
```

- `modules/share-sheet`: the see-through activity behind the sheet, the Direct Share shortcut and the tile.
- `plugins/withShareSheet.js`: declares the share target and drops the storage permission on Android 10+. Keep it before `expo-media-library` in `app.json`, because mods run in reverse order.
- The link parser and the loading animations come from `../extension/utils`.
