---
title: "devbox Under the Hood — How Nix Works"
description: "What happens when we run devbox shell: reproducibility, the Nix store, content hashes, content-addressable storage, and the binary cache."
date: "2026-12-28"
tags: ["devbox", "Nix", "Developer Tools"]
author: "Naveen Kumar"
series: "devbox"
order: 2
---

In [part 1](./06_getting-started-with-devbox.md), we used devbox to set up a project shell. devbox relies on **Nix** to provide its packages. Following what happens when we run `devbox shell` helps explain the lock file, the Nix store, and why a package may be available immediately on one machine but need to be downloaded or built on another.

> **Devbox series**
> 1. [Getting Started with devbox — Core Concepts](./06_getting-started-with-devbox.md)
> 2. **devbox Under the Hood — How Nix Works** ← we are here
> 3. [devbox in Practice — Python, CI/CD, and Docker](./08_devbox-in-practice.md)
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

# Nix resolves this to an exact hash:
/nix/store/6l498xrh9z690js5zmd3p2ps0r00ri9p-postgresql-16.5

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

Nix keeps every binary in the **Nix store** at `/nix/store/`. Each package gets its own subfolder, with a unique hash in its name:

```
/nix/store/6l498xrh9z690js5zmd3p2ps0r00ri9p-postgresql-16.5/
└── bin/
    ├── postgres    ← the database server binary
    ├── psql        ← the CLI client binary
    ├── pg_ctl      ← the control utility binary
    └── initdb      ← the database initialiser binary
```

That long string is part of the store path Nix uses to identify this build. The path is derived from the build inputs, so changing an input produces a different path.


# How Nix Uses Hashes

A hash is a fixed-length fingerprint of its input. Change a single byte, and the hash changes completely. This solves a real problem:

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
"Do we have 6l498xrh9z690js5zmd3p2ps0r00ri9p?"
→ Check if that folder exists in /nix/store/
→ Found? Use it instantly.
→ Not found? Download it.
→ Fast and exact.
```

Nix computes this hash from the **entire build recipe**:

```
Input to hash:
├── Source code URL + checksum  (postgresql-16.5.tar.gz)
├── Compiler version            (gcc 13.2)
├── All build flags             (./configure --with-openssl ...)
├── All dependencies            (openssl, readline, zlib...)
│   └── each dependency's hash  (recursive!)
└── Build script                (the Nix derivation)

SHA-256 of all that → 6l498xrh9z690js5zmd3p2ps0r00ri9p
```

If even one byte changes anywhere in that tree, the hash changes:

```
PostgreSQL 16.5 (normal build)      → 6l498xrh9z690js5zmd3p2ps0r00ri9p
PostgreSQL 16.5 (different flags)   → a7f391bc2d1e8f4c09b2d7e3...
PostgreSQL 16.4                     → 9m2kp5qr8t1nv6wy4s0uc3...
```

The lock file records the resolved inputs, not only a human-readable version label.


# Content-Addressed Storage

Nix is built on **Content Addressable Storage (CAS)**: the address *is* the content fingerprint.

**Traditional storage (location-addressed):**
```
/usr/local/bin/postgres  ← the address is just a path
                           the file at this path can change anytime
                           same path, different file tomorrow
```

**CAS (content-addressed):**
```
/nix/store/6l498xrh9z690js5zmd3p2ps0r00ri9p-postgresql-16.5
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
           the address IS the content fingerprint
           same address = same content. always. forever.
```

If the content changes, the address changes. The same address can never point to different content — accidentally overwriting a package is structurally impossible.

Content-addressed storage is also used by other tools:

| System | How it uses CAS |
|---|---|
| **Git** | Every commit, file, and tree stored by SHA-1/SHA-256 |
| **Docker** | Every image layer stored by SHA-256 |
| **npm/uv lock files** | Pin exact tarball hashes |
| **Nix** | Every build artifact, including all transitive dependencies |

**How Nix's store differs from Docker images:**

Docker hashes each layer independently. Nix hashes the **entire dependency graph recursively**:

```
postgresql-16.5 hash includes:
└── openssl hash includes:
    └── glibc hash includes:
        └── linux-headers hash
```

Change anything deep in the tree and every hash above it changes too. Docker doesn't track this: two images can share the same tag while differing in their transitive dependencies.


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

Packages stay in `/nix/store/` permanently until we clean up with `nix-collect-garbage`.

**Step 2 — Remote Binary Cache (Substituters)**

If not found locally, Nix checks the remote binary caches listed in `substituters`. By default that's the public `https://cache.nixos.org`, which hosts pre-built binaries for the vast majority of common packages. Companies often put their own cache in front of it — we cover that in [part 4](./09-devbox-on-a-corporate-network.md).

**Step 3 — Build from Source (Last Resort)**

If a package isn't in any cache, Nix compiles it from scratch. This is:
- **Slow** — minutes to hours depending on the package
- **Failure-prone** — requires network access during compilation, which TLS inspection can block on corporate networks


# The .devbox Folder

Running `devbox install` or `devbox shell` generates a `.devbox/` directory. We should not edit these generated files directly because devbox can recreate them from the project configuration.

```
.devbox/
├── gen/
│   ├── flake/
│   │   ├── flake.nix       ← pure Nix config (what actually drives everything)
│   │   └── flake.lock      ← exact Nix store hashes for every package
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
├── /nix/store/          ← immutable, content-addressed, shared by all projects
│   ├── abc123-python-3.13/
│   ├── def456-ruff-0.9.2/
│   └── ghi789-postgresql-16.5/
│
└── ~/learning-devbox/   ← our project
    ├── devbox.json      ← "we need uv, ruff, postgresql" (committed)
    ├── devbox.lock      ← exact Nix hashes (committed)
    ├── .devbox/         ← generated Nix config + local DB data (gitignored)
    └── ...
```

When we run `devbox shell`:
1. Nix reads `devbox.lock` and resolves hashes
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
