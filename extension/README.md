# extension

Adds a Feridinha (or The Little F) button to posts, reels and stories on X, Instagram, TikTok and Reddit. It imports the media and copies the link.
In posts with several photos or videos, it imports the one on screen: on X the one playing, or the one the strip is scrolled to.
Uploads go to the account signed in at feridinha.com or thelittlef.com, or are anonymous.
Installing opens `/extension/installed`, which connects the account: on feridinha.com for browsers in Portuguese, on thelittlef.com for the rest. The same page opens when the session expires, from the toolbar icon and from the browser's "Options" entry.
thelittlef.com sends visitors in Brazil to feridinha.com, so the site where that page ends up is the one the extension stores. Its API, links, account and name are used from then on. Signing in at the other site only switches it when no account is connected, or on that page.
It also holds the settings: copy the link automatically (on by default), download the file automatically and open the link after uploading.

```bash
bun install
bun run build          # .output/chrome-mv3
bun run build:firefox  # .output/firefox-mv3 (desktop and Android)
```

- **Chrome, Ardia:** extensions page, developer mode, "Load unpacked", pick `.output/chrome-mv3`.
- **Firefox:** `about:debugging`, "This Firefox", "Load Temporary Add-on", pick `.output/firefox-mv3/manifest.json`.
- **Firefox for Android:** `bunx web-ext run -t firefox-android --adb-device <id> -s .output/firefox-mv3`.

In Firefox private windows, uploads are always anonymous and the session token is never stored, as Mozilla requires.

Mozilla reviewers: build steps are in [SOURCE_CODE_REVIEW.md](SOURCE_CODE_REVIEW.md).

## Releasing

Merging a change to the extension's code into `main` creates the GitHub release `extension-vX.Y.Z` (a patch bump), which sends that version to review on Chrome and Firefox. Changes to docs, tests or `store/` alone release nothing.

- **Minor or major version:** run "Release extension" by hand and pick the bump.
- **Submission failed:** re-run the failed store's job in "Submit extension to the stores", or run that workflow on the release's tag.
- **Version:** it comes from the last `extension-v*` tag. `package.json` only sets the starting point.
- **Review still pending on Chrome:** the new version replaces it.

Repository secrets: `CHROME_PUBLISHER_ID`, `CHROME_SERVICE_ACCOUNT_CLIENT_EMAIL`, `CHROME_SERVICE_ACCOUNT_PRIVATE_KEY`, `FIREFOX_API_KEY` and `FIREFOX_API_SECRET`.

## Logo and store images

The logo lives here too: `utils/logo.ts` holds the F and `utils/logoBadge.ts` the cloud background. The site, the app and the animated icons draw from them.
After changing either one, run `bun run build:logo` in `client/` to regenerate every PNG, ICO and SVG of the site, the extension and the app.

Store listing images are in `store/`: 1280x800 screenshots per language (Chrome and Firefox), plus the 440x280 and 1400x560 Chrome promo tiles. The files are numbered in listing order: the general one, then X, Reddit, Instagram and TikTok. Chrome accepts at most five.
Chrome shows the same promo tiles in every language, so they are in English with the name The Little F. `bun store/promo/render.ts` draws both, and the X screenshot, from the HTML in `store/promo/`, with the photos, fonts and icons of `../mobile/store`. Set `BUN_CHROME_PATH` when Chrome isn't found.
