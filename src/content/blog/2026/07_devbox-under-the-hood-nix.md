---
title: "How Nix Works with devbox"
description: "Trace a devbox shell from a project lockfile through the Nix store and binary cache to see why builds can be reproducible."
date: "2026-12-28"
tags: ["devbox", "Nix", "Developer Tools"]
author: "Naveen Kumar"
series: "devbox"
order: 2
---

In [part 1](./06_getting-started-with-devbox.md), we used devbox to set up a project shell. devbox relies on **Nix** to provide its packages. Following what happens when we run `devbox shell` helps explain the lock file, the Nix store, and why a package may be available immediately on one machine but need to be downloaded or built on another.

> **Devbox series**
> 1. [Getting Started with devbox](./06_getting-started-with-devbox.md)
> 2. **How Nix Works with devbox** ← we are here
> 3. [Using devbox with Python](./08_devbox-in-practice.md)
> 4. [devbox on a Corporate Network](./09-devbox-on-a-corporate-network.md)


# Reproducible Builds

Reproducibility means that the same declared inputs produce the same build result. In practice, that depends on the package being available for the machine's platform and on using the same locked inputs.

If each machine installs packages independently, the versions may differ:

```bash
# Developer A installs PostgreSQL on Monday
brew install postgresql
# Gets: PostgreSQL 16.3

# Developer B installs PostgreSQL on Friday
brew install postgresql
# Gets: PostgreSQL 16.5  ← Homebrew updated the formula

# CI server installs PostgreSQL
apt install postgresql
# Gets: PostgreSQL 14.x  ← Ubuntu's repo is behind!
```

Three machines, three different PostgreSQL versions. A bug that only exists in 16.5 is invisible to Developer A and breaks CI in a completely different way.

With Nix/devbox:

```bash
# devbox.json says:
"postgresql@16"

# Nix resolves this to a store path derived from the locked inputs:
/nix/store/<store-hash>-postgresql-16.5

# The lock file records the resolved package inputs
```


# Binaries in the Nix Store

A binary is a compiled executable — the actual program our CPU runs.

```
Source code (C, Python, Go...)
    ↓  compile
Binary (executable file)   ← this is what Nix stores
    ↓  run
Running process
```

Nix keeps package outputs in the **Nix store** at `/nix/store/`. Each output gets its own subfolder, identified by a hash derived from its build inputs:

```
/nix/store/<store-hash>-postgresql-16.5/
└── bin/
    ├── postgres    ← the database server binary
    ├── psql        ← the CLI client binary
    ├── pg_ctl      ← the control utility binary
    └── initdb      ← the database initialiser binary
```

The hash is part of the store path Nix uses to identify this build. The path is derived from the relevant build inputs, so changing one of those inputs generally produces a different path.


# How Nix Uses Hashes

A cryptographic hash is a fixed-length fingerprint of its input. A secure hash is designed so that a small input change produces a different fingerprint in an unpredictable way. This solves a real problem:

**Without hashing:**
```
"Do we have PostgreSQL 16.5?"
→ Compare every file, byte by byte
→ Check the version string in the binary
→ But a version string can say "16.5" even if compiled differently
→ Slow and unreliable
```

**With hashing:**
```
"Do we have <store-hash>-postgresql-16.5?"
→ Check if that folder exists in /nix/store/
→ Found? Use it instantly.
→ Not found? Download it.
→ Fast and exact.
```

Nix derives a store path from the **derivation**: a description of the build inputs and recipe. The derivation can include source references, a compiler, build flags, dependencies, and the build script.

```
Inputs referenced by the derivation:
├── Source URL and checksum      (postgresql-16.5.tar.gz)
├── Compiler version            (gcc 13.2)
├── All build flags             (./configure --with-openssl ...)
├── All dependencies            (openssl, readline, zlib...)
│   └── each dependency's store path
└── Build script                (the Nix derivation)

Derivation hash → /nix/store/<store-hash>-postgresql-16.5
```

If a build input or relevant derivation field changes, Nix normally produces a different store path:

```
PostgreSQL 16.5 (normal build)      → <store-hash-a>-postgresql-16.5
PostgreSQL 16.5 (different flags)   → <store-hash-b>-postgresql-16.5
PostgreSQL 16.4                     → <store-hash-c>-postgresql-16.4
```

The lock file records the resolved package inputs and references, not only a human-readable version label. Nix uses these references to resolve the derivations and store paths.


# Content-Addressed Storage

Nix's store uses content-derived identities in a broader sense: package locations are derived from locked build inputs, and fixed-output derivations use the expected output content hash. Ordinary derivation output paths are derived from their derivations, rather than by directly hashing the final output bytes.

**Traditional storage (location-addressed):**
```
/usr/local/bin/postgres  ← the address is just a path
                           the file at this path can change anytime
                           same path, different file tomorrow
```

**CAS (content-addressed):**
```
/nix/store/<store-hash>-postgresql-16.5
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^
           the address is derived from the build inputs
           ordinary builds and fixed-output builds use different identity rules
```

For a given derivation and inputs, Nix uses a deterministic store path. Normal Nix operations keep store paths read-only and prevent accidental overwrites. A store path is not always a direct fingerprint of the final output bytes: for ordinary derivations, it is derived from the derivation inputs.

Content-addressed storage is also used by other tools:

| System | How it uses CAS |
|---|---|
| **Git** | Every commit, file, and tree stored by SHA-1/SHA-256 |
| **Docker** | Every image layer stored by SHA-256 |
| **npm/uv lock files** | Pin exact tarball hashes |
| **Nix** | Separate store paths for build outputs and dependencies, linked through their derivations |

**How Nix's store differs from Docker images:**

Docker identifies image manifests and layers by their own hashes. Nix identifies ordinary build outputs from the derivation and the store paths of its inputs:

```
PostgreSQL derivation
└── references its build dependencies
    ├── openssl store path
    ├── glibc store path
    └── compiler store path
```

Changing a dependency or build input in a derivation can change the resulting store path. Docker content can also be verified from immutable hashes, but image tags and Nix store paths represent their dependencies differently.


# Find Packages

When we run `devbox install`, Nix checks for each package in this order:

```
devbox install
    ↓
1. Check /nix/store/ locally     → found? use it. done.
    ↓ not found
2. Check remote binary cache     → found? download → /nix/store/. done.
    ↓ not found
3. Build from source             → compile → store in /nix/store/
```

**Step 1 — Local Cache (`/nix/store/`)**

The Nix store is on our local disk. If the required path is already present, Nix can use it without downloading the package.

```bash
# See what's in our local cache
ls /nix/store/ | grep postgresql

# See the full store path for a binary
nix path-info $(which postgres)
```

Store entries remain in `/nix/store/` until they become unreachable and we run `nix-collect-garbage`.

**Step 2 — Remote Binary Cache (Substituters)**

If not found locally, Nix checks the remote binary caches listed in `substituters`. By default that's the public `https://cache.nixos.org`, which hosts pre-built binaries for the vast majority of common packages. Companies often put their own cache in front of it — we cover that in [part 4](./09-devbox-on-a-corporate-network.md).

**Step 3 — Build from Source (Last Resort)**

If a package isn't in any cache, Nix may build it from source using a derivation. This is:
- **Slow** — minutes to hours depending on the package
- **Failure-prone** — build dependencies and network access may be restricted on corporate networks


# The .devbox Folder

Running `devbox install` or `devbox shell` generates a `.devbox/` directory. We should not edit these generated files directly because devbox can recreate them from the project configuration.

```
.devbox/
├── gen/
│   ├── flake/
│   │   ├── flake.nix       ← pure Nix config (what actually drives everything)
│   │   └── flake.lock      ← locked inputs for the generated Nix configuration
│   └── scripts/
│       ├── test.sh         ← devbox run scripts, compiled to shell scripts
│       └── lint.sh
└── virtenv/
    └── postgresql16/       ← postgresql data directory (project-local!)
        └── data/
```

We can peek at `.devbox/gen/flake/flake.nix` to see what devbox generates from our `devbox.json`. It's real Nix configuration — devbox is a convenience layer that writes it for us.

**Why is `.devbox/` in `.gitignore`?**

The generated files can contain paths specific to the machine (`/Users/<username>/...`), so we should not commit them. We share `devbox.json` and `devbox.lock`; devbox generates `.devbox/` locally.


# How It Fits Together

The files in the project and the Nix store have different roles:

```
Our Machine
├── /nix/store/          ← read-only store convention, shared by all projects
│   ├── abc123-python-3.13/
│   ├── def456-ruff-0.9.2/
│   └── ghi789-postgresql-16.5/
│
└── ~/learning-devbox/   ← our project
    ├── devbox.json      ← "we need uv, ruff, postgresql" (committed)
    ├── devbox.lock      ← resolved package inputs (committed)
    ├── .devbox/         ← generated Nix config + local DB data (gitignored)
    └── ...
```

When we run `devbox shell`:
1. Nix reads the resolved inputs and derives the required store paths
2. Missing packages are downloaded to `/nix/store/`
3. The `PATH` is updated to point at the right `/nix/store/` paths
4. `init_hook` runs
5. The shell starts with the configured environment

When a colleague clones the repository and runs `devbox shell`, devbox uses the lock file to request the same package inputs. Nix can download a matching build from a binary cache or build it locally if no suitable cached build is available.


# Nix Commands

```bash
ls /nix/store/ | grep postgresql      # find a package in local cache
nix path-info $(which postgres)       # see the full store path of a binary
nix-collect-garbage                   # remove unreachable store paths (safe — preserves rollback generations)
nix-collect-garbage -d                # also delete old profile generations (cannot roll back after this)
```


# Next: Using devbox

In [part 3](./08_devbox-in-practice.md), we use devbox with a Python project and look at where it fits alongside uv, CI, and Docker.
