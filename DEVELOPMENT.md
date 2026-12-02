# Development environment

The Nix flake supplies Node.js and pnpm, pinned by `flake.lock`.
It defines shells for Linux on x86-64 and ARM64, and macOS on ARM64.
On Linux it also supplies Chromium for browser checks and PDF export.

With Nix flakes and a direnv shell hook available, run:

```sh
direnv allow
direnv exec . pnpm install --frozen-lockfile
direnv exec . pnpm dev
```

The presentation is served at http://127.0.0.1:5173/. See [README.md](README.md)
for presentation controls, editing, and exports. The server listens on localhost
and fails if the port is occupied rather than silently choosing another port.

For an interactive shell without direnv, use `nix develop`.

## Browser checks and PDF export

```sh
direnv exec . pnpm test
direnv exec . pnpm export:pdf
```

Tests use a separate local server on port 5174. PDF export builds the deck and
uses port 4174 temporarily; both stop their servers when finished.

The browser tools use `CHROMIUM_EXECUTABLE` when set, then `chromium` on `PATH`,
then Playwright's downloaded Chromium. The Linux Nix shell supplies the browser.
On macOS, run `pnpm exec playwright install chromium` once before testing or
exporting. The development server itself does not need a headless browser.

## Environment changes

Validate all declared shell outputs and the local runtime:

```sh
nix flake check --all-systems
direnv exec . node --version
direnv exec . pnpm --version
```

After changing dependencies, commit both `package.json` and `pnpm-lock.yaml`.
The installed pnpm version is recorded in `package.json`; keep it aligned with
the Nix shell when updating `flake.lock`. Dependency installation is explicit,
so merely entering the directory does not run pnpm lifecycle scripts.
