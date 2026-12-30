# Building from source

Requirements: Node.js 24 with npm. Tested on Linux x86_64.
The project uses Bun 1.4.0 (open source, https://bun.sh), which the commands below run through `npx`.

From this folder:

```bash
npx -y bun@1.4.0 install --frozen-lockfile
npx -y bun@1.4.0 run build:firefox
```

The output in `.output/firefox-mv3` is identical to the submitted package.

- Built with WXT (https://wxt.dev), which bundles and minifies the TypeScript in `entrypoints/` and `utils/`.
- Every dependency is a build tool from npm, pinned in `bun.lock`.
- The extension runs no remote code. It makes two requests, where `<site>` is `feridinha.com` or `thelittlef.com`:
  - `POST https://api.<site>/upload/link`, in `entrypoints/background.ts`.
  - `GET https://c.<site>/<file>`, in `utils/downloadFile.ts`, only when the user turns on automatic downloads. Firefox sends it from the background, because a page's CSP also applies to content scripts there.
