# Development environment

The Nix flake supplies Node.js and pnpm, pinned by `flake.lock`.
It defines shells for Linux on x86-64 and ARM64, and macOS on ARM64.

With Nix flakes and a direnv shell hook available, enter this repository and run:

```sh
direnv allow
node --version
pnpm --version
```

direnv loads the shell when you enter the directory. For noninteractive commands:

```sh
direnv exec . pnpm --version
```

Without direnv, use `nix develop`.

The repository currently contains the talk script and handout draft. JavaScript
dependencies will be added with the slide implementation. Once `package.json`
and `pnpm-lock.yaml` exist, install them with:

```sh
direnv exec . pnpm install --frozen-lockfile
```

Validate changes to the environment with:

```sh
nix flake check
direnv exec . node --version
direnv exec . pnpm --version
```
