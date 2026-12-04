# Development environment

The Nix flake supplies Node.js and pnpm, pinned by `flake.lock`.
It defines shells for Linux on x86-64 and ARM64, and macOS on ARM64.
On Linux it also supplies Chromium for browser checks and PDF export.

With Nix flakes and a direnv shell hook available, run:

```sh
direnv allow
direnv exec . pnpm dev
```

The presentation is served at http://127.0.0.1:5173/. See [README.md](README.md)
for presentation controls, editing, and exports. The server listens on localhost
and fails if the port is occupied rather than silently choosing another port.

For an interactive shell without direnv, use `nix develop`.

The shell hook runs `pnpm install --frozen-lockfile` whenever the development
environment is loaded, including through `direnv exec`. nix-direnv caches the
Nix environment but still runs the hook; pnpm reuses installed dependencies
when they already match the lock file. direnv also watches `package.json` and
`pnpm-lock.yaml` so dependency edits invalidate its cached environment.

## Browser checks and PDF export

```sh
direnv exec . pnpm test
direnv exec . pnpm export:pdf
```

Tests use a separate local server on port 5174. PDF export builds all named versions and
uses port 4174 temporarily; both stop their servers when finished.

The browser tools use `CHROMIUM_EXECUTABLE` when set, then `chromium` on `PATH`,
then Playwright's downloaded Chromium. The Linux Nix shell supplies the browser.
On macOS, run `pnpm exec playwright install chromium` once before testing or
exporting. The development server itself does not need a headless browser.

## LibreWolf / Firefox presenter check

The browser suite covers navigation from both windows, current/upcoming previews,
notes, reload/reconnect, extended-deck fragments, timer controls, and closing.
For the actual LibreWolf browser, start a temporary WebDriver service:

```sh
nix shell --inputs-from . nixpkgs#geckodriver --command geckodriver --port 4444
```

With the presentation server running, use a second terminal:

```sh
FIREFOX_BINARY=/path/to/librewolf-bin direnv exec . node scripts/check-presenter-webdriver.mjs
```

Point at the real executable, not a shell wrapper. This creates and deletes a
fresh temporary browser profile; it does not open the normal user profile.
Optional `DECK_URL` and `WEBDRIVER_URL` select another local server. Stop
geckodriver afterward with Ctrl+C. This is a one-off verification tool, not a
persistent service or browser configuration change.

## Environment changes

Validate all declared shell outputs and the local runtime:

```sh
nix flake check --all-systems
direnv exec . node --version
direnv exec . pnpm --version
```

After changing dependencies, commit both `package.json` and `pnpm-lock.yaml`.
The installed pnpm version is recorded in `package.json`; keep it aligned with
the Nix shell when updating `flake.lock`. To change dependencies, use pnpm's
add/update commands and commit the resulting manifest and lock file together;
the shell hook installs the locked versions without updating the lock file.

## Verification by change

- Prose-only changes: inspect the affected text and links.
- Lean examples: run `pnpm check:lean` with the pinned `lean-toolchain` (see README).
  This checks exact projected snippets in both Walkthrough and IPA and the generic composition theorem; the
  component sorting proofs remain explicit assumptions. The isolated reference
  exercise must emit exactly its expected `sorry` warning; the core rejects warnings.
- Outline code, renderer, or layout changes: run `pnpm test` and `pnpm build`,
  then visually inspect the affected slides.
- PDF export changes: also run `pnpm export:pdf` and inspect the affected pages.
- Nix or direnv changes: run the environment checks above and exercise the shell
  hook through direnv. Flake evaluation alone does not establish runtime behavior.
- Agent skill changes: validate skill metadata and local references, and review
  the applicable workflow against this repository's commands and conventions.
