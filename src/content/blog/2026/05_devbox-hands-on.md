---
title: "Devbox Hands-On"
description: "A hands-on guide to creating reproducible development environments with Devbox"
date: "2026-12-22"
tags: ["Devbox", "Development Environment", "Reproducibility", "Nix"]
author: "Naveen Kumar"
---

## 1. The Problem devbox Solves

You join a new team. The README says:

```
Install Python 3.13, then run:
  pip install -r requirements.txt
  pytest
```

Sounds straightforward. Here's what actually happens:

```bash
python --version
# Python 3.11.4  ← your system Python, not 3.13

pip install -r requirements.txt
# ERROR: some-library requires Python >=3.13

# Fine, I'll install Python 3.13
brew install python@3.13
# ... installs, but now your global python points to 3.13
# ... another project you work on needs 3.11
# ... you are now juggling pyenv, conda, or agonising over PATH
```

And it's not just Python. The project might also need a specific version of `ruff`, a local PostgreSQL, Node.js for some tooling — and exact versions of all of it. Your colleague has different versions. CI has different versions. Everything "works on my machine" but breaks everywhere else.

**devbox solves this by giving every project its own isolated, versioned toolbox.** You `cd` into a project, type `devbox shell`, and every tool is exactly the right version — without touching anything else on your system.

---

## 2. What is devbox?

devbox is a command-line tool created by [Jetify](https://www.jetify.com/). You define your project's development tools in a single file (`devbox.json`), and devbox spins up an isolated shell containing exactly those tools.

Think of it as `package.json` for your developer tools — not for your app's libraries, but for the actual executables: `python`, `postgres`, `node`, `ruff`, `kubectl`, and so on.

Key properties:
- **Isolated** — Tools exist only inside the project's shell. Your system is untouched.
- **Reproducible** — Pin exact versions. Every developer and every CI server gets byte-for-byte identical tools.
- **Declarative** — Describe what you want in `devbox.json`. devbox figures out how to deliver it.
- **Powered by Nix** — The most reliable package manager around (more on this in Section 5).

---

## 3. Getting Started — Installation and First Run

Install devbox once, globally, on your machine:

```bash
curl -fsSL https://get.jetify.com/devbox | bash
```

Verify it's working:

```bash
devbox version
```

To start a new project:

```bash
# Create the project folder
mkdir my-project && cd my-project

# Initialise devbox — creates devbox.json
devbox init

# Add a package
devbox add python

# Enter the isolated shell
devbox shell

# Verify the tool is available
python --version
which python   # points to /nix/store/..., not your system Python

# Exit back to your normal shell
exit

which python   # back to your system Python, completely untouched
```

`devbox init` creates a minimal `devbox.json`. `devbox add` updates it and generates `devbox.lock` with the exact Nix store hash — so every machine that clones this project gets byte-for-byte the same binary. Your prompt changes to `(devbox) $` while you're inside the shell as a visual cue.

---

## 4. Core Concepts

### Concept 1 — devbox.json — The Configuration File

`devbox.json` is the single source of truth for your project's development environment. It's the equivalent of `package.json` in a Node.js project — except instead of declaring library dependencies, it declares the **tools** your project needs to build, run, and test code.

It lives at the root of your project and is committed to git. Every developer on the team, and every CI server, reads this same file and gets an identical environment.

A fully configured `devbox.json` has four sections:

```json
{
  "packages": [...],      // the tools to install (python, node, postgres, ruff...)
  "env":      {...},      // environment variables to set when the shell starts
  "shell": {
    "init_hook": [...],   // commands to run automatically on shell entry
    "scripts":  {...}     // named commands you can run with "devbox run <name>"
  }
}
```

Each section has a clear job:

| Section | What it does | Example |
|---|---|---|
| `packages` | Lists the tools and their versions to install via Nix | `"ruff@0.9.2"`, `"postgresql@16"` |
| `env` | Sets environment variables the moment you enter the shell | `"LOG_LEVEL": "DEBUG"` |
| `init_hook` | Runs setup commands automatically every time you enter the shell | `uv sync`, `source .venv/bin/activate` |
| `scripts` | Defines named shortcuts for common commands | `"test": "pytest -v"` |

No more `brew install`, `pyenv install`, or `apt install` for a project. Everything a new developer needs is in this one file — clone the repo, run `devbox shell`, done.

---

### Concept 2 — Isolated Tools

You have Python 3.11 on your system. The project needs 3.13. You could install it globally — but then your other project that depends on 3.11 might break. So you reach for `pyenv`, or `conda`, or start editing `PATH` by hand, and before long you've lost an afternoon to tooling.

devbox sidesteps all of this. `devbox shell` drops you into an environment where only the project's tools exist. Step out, and your system is exactly as you left it.

```bash
# Outside devbox — your system Python
python --version
# Python 3.11.x

devbox shell

# Inside devbox — project Python
python --version
# Python 3.13.x

exit

# Back outside — unchanged
python --version
# Python 3.11.x
```

Under the hood, `devbox shell` modifies your `PATH` and sets environment variables scoped to that session — things like `PGHOST`, `PGDATA`, and package-specific paths from devbox plugins (more in Section 5). When you `exit`, everything is restored. Nothing was installed, modified, or removed from your system.

Ten projects, ten different Python versions — they never interfere with each other.

---

### Concept 3 — Pinned Versions (Reproducibility)

Here's a scenario every developer has lived through. You run `pip install ruff` and get `0.9.2`. Your teammate runs the same command a month later and gets `0.9.4`. Now lint rules disagree, CI rejects code that passes locally, and nobody is sure whose version is right.

The fix is to stop relying on "latest" and pin everything. In `devbox.json`:

```json
{
  "packages": [
    "uv@latest",
    "ruff@0.9.2",
    "postgresql@16"
  ]
}
```

Now everyone — your laptop, your teammate's laptop, CI — gets exactly `ruff 0.9.2`. You can even verify it live:

```bash
# Change the ruff version in devbox.json:  "ruff@0.9.2"  →  "ruff@0.9.1"

devbox install
devbox run -- ruff --version
# ruff 0.9.1

# Change it back:  "ruff@0.9.1"  →  "ruff@0.9.2"

devbox install
devbox run -- ruff --version
# ruff 0.9.2
```

Beyond the version number, `devbox.lock` (auto-generated and committed to git) stores the **exact Nix store hash** of every package. That's more precise than a version string — it pins the specific compiled binary, not just the label.

---

### Concept 4 — env Variables

The `env` section of `devbox.json` lets you declare environment variables that are set automatically the moment you enter the shell — no `.env` files to copy, no exports to remember, no wondering why `DATABASE_URL` is empty.

```json
{
  "env": {
    "LOG_LEVEL": "DEBUG",
    "DATABASE_URL": "postgresql://localhost:5432/learningdb"
  }
}
```

```bash
# Outside devbox — variable doesn't exist
echo $LOG_LEVEL
# (empty)

devbox shell

echo $LOG_LEVEL
# DEBUG

echo $DATABASE_URL
# postgresql://localhost:5432/learningdb

exit

echo $LOG_LEVEL
# (empty again)
```

**Security note:** `devbox.json` is committed to git, so secrets (passwords, tokens, API keys) should never go in it directly. Instead, reference an existing shell variable:

```json
{
  "env": {
    "MY_API_KEY": "$SOME_VAR_FROM_YOUR_ZSHRC"
  }
}
```

The reference is safe to commit — the actual value lives in your `~/.zshrc` or a git-ignored `.env` file and never touches the repo.

---

### Concept 5 — init_hook (Automatic Setup)

`init_hook` is the project's boot script. It's a list of commands that run **automatically every time you enter `devbox shell`** — so by the time the prompt appears, the venv is activated, dependencies are synced, and the database is ready. Nothing to remember, nothing to forget.

```json
{
  "shell": {
    "init_hook": [
      "uv sync --quiet",
      "source .venv/bin/activate",
      "[ -d \"$PGDATA\" ] || initdb -D $PGDATA --no-instructions -q"
    ]
  }
}
```

What each line does:

| Line | Purpose |
|---|---|
| `uv sync --quiet` | Reads `pyproject.toml`, installs/updates all Python dependencies, creates `.venv` |
| `source .venv/bin/activate` | Activates the virtual environment automatically |
| `[ -d "$PGDATA" ] \|\| initdb ...` | Initialises the PostgreSQL data directory on first run only (the `[ -d ]` check skips it on subsequent runs) |

After this runs, entering the shell gives you:

```bash
devbox shell

which python
# /Users/you/learning-devbox/.venv/bin/python  ← project venv, not system Python

which ruff
# /nix/store/.../bin/ruff  ← exact pinned version from Nix store
```

You never need to remember to activate anything.

---

### Concept 6 — devbox run Scripts (CI Parity)

"It passes locally but fails in CI" is one of the most demoralising phrases in software. It usually traces back to a subtle difference in how tests are invoked — a flag here, a different working directory there — because the local and CI commands were defined in two separate places and quietly drifted apart.

`devbox run` fixes this by making the command the same everywhere. Define it once in `devbox.json`:

```json
{
  "shell": {
    "scripts": {
      "test": "pytest test_hello.py -v",
      "lint": "ruff check hello.py test_hello.py",
      "fmt":  "ruff format hello.py test_hello.py"
    }
  }
}
```

Run them without entering the shell:

```bash
devbox run test
# collected 3 items ... 3 passed

devbox run lint
# All checks passed!

devbox run fmt
# (formats code in place)
```

The CI pipeline step is identical to what a developer types locally:

```yaml
# GitHub Actions
- name: Run tests
  run: devbox run test

# Any other CI system
- label: "Test"
  command: devbox run test
```

**Why this matters:**
- `devbox.json` is the single source of truth — no separate CI environment spec.
- Upgrading a tool (e.g. `ruff@0.9.3`) is a one-line change. CI and all developers pick it up on next `devbox install`.
- No more "please update your ruff" messages on Slack.

---

### Concept 7 — devbox services (Local Services Without Docker)

`devbox services` runs backing services — PostgreSQL, Redis, Elasticsearch — as native processes on your machine, without Docker Desktop. Under the hood it uses the Nix-installed binaries managed by [process-compose](https://github.com/F1bonacc1/process-compose), a lightweight process manager. If Docker Desktop's memory footprint has ever made your laptop fan spin up during a standup, this is worth knowing about.

```bash
# Enter devbox shell first
devbox shell

# Start all services
devbox services start

# PostgreSQL is now running on a project-specific Unix socket
# $PGHOST and $PGDATA are set by the devbox postgresql plugin

# Connect
psql -h $PGHOST -U $USER postgres

# Create your app database
createdb -h $PGHOST learningdb

# Stop when done
devbox services stop
exit
```

PostgreSQL data files live inside `.devbox/virtenv/postgresql16/data/` — entirely within the project folder. Delete the project, and the database goes with it. No leftover system state.

Configured via `process-compose.yaml`:

```yaml
version: "0.5"
processes:
  postgres:
    command: "postgres -D $PGDATA -k $PGHOST"
    is_daemon: true       # postgres backgrounds itself; tell process-compose to track it as a daemon
    availability:
      restart: "on_failure"
      max_restarts: 3
    readiness_probe:
      exec:
        command: "pg_isready -h $PGHOST"
    shutdown:
      command: "pg_ctl stop -D $PGDATA"
```

---

## 5. Under the Hood — Nix

devbox is a user-friendly wrapper around **Nix** — a powerful but notoriously steep package manager. You don't need to understand Nix for day-to-day devbox usage, but knowing what's going on underneath explains why `devbox shell` is instant after the first run and why the environment is so reliably consistent.

### 5.1 Reproducibility

Reproducibility means **the same input always produces the same output — on any machine, at any time.**

Without it, here's what happens across a team:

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

# Developer A, Developer B, CI — all get:
# the exact same binary. byte for byte. always.
```

### 5.2 Binaries and Where Nix Stores Them

A binary is a compiled executable — the actual program your CPU runs.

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

That long hex string is a **content hash** — a fingerprint of the entire build. Two machines with the same hash have byte-for-byte identical files.

### 5.3 Why Hash? (The Speed and Exactness Problem)

A hash is a fixed-length fingerprint of its input. Change a single byte, and the hash changes completely. This solves a real problem:

**Without hashing:**
```
"Do you have PostgreSQL 16.5?"
→ Compare every file, byte by byte
→ Check the version string in the binary
→ But a version string can say "16.5" even if compiled differently
→ Slow and unreliable
```

**With hashing:**
```
"Do you have 6l498xrh9z690js5zmd3p2ps0r00ri9p?"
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

### 5.4 Content Addressable Storage (CAS)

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

You'll recognise this pattern from other tools:

| System | How it uses CAS |
|---|---|
| **Git** | Every commit, file, and tree stored by SHA-1/SHA-256 |
| **Docker** | Every image layer stored by SHA-256 |
| **npm/uv lock files** | Pin exact tarball hashes |
| **Nix** | Every build artifact, including all transitive dependencies |

**Why Nix's CAS goes further than Docker's:**

Docker hashes each layer independently. Nix hashes the **entire dependency graph recursively**:

```
postgresql-16.5 hash includes:
└── openssl hash includes:
    └── glibc hash includes:
        └── linux-headers hash
```

Change anything deep in the tree and every hash above it changes too. Docker doesn't track this: two images can share the same tag while differing in their transitive dependencies.

### 5.5 How Nix Finds Packages — The Cache Hierarchy

When you run `devbox install`, Nix looks for packages in this order:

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

The Nix store is on your hard drive. If the hash exists, Nix uses it immediately — **no network needed.** This is why `devbox shell` is instant after the first run.

```bash
# See what's in your local cache
ls /nix/store/ | grep postgresql

# See the full store path for a binary
nix path-info $(which postgres)
```

Packages stay in `/nix/store/` permanently until you clean up with `nix-collect-garbage`.

**Step 2 — Remote Binary Cache (Substituters)**

If not found locally, Nix checks the remote binary caches listed in `substituters`. In a corporate environment that might look like:

```ini
# /etc/nix/nix.custom.conf
substituters = https://your-binary-cache.example.com/nix  ← checked first
               https://cache.nixos.org                     ← checked second
```

A corporate Nix binary cache can be hosted on any artifact manager that supports Nix — enterprise artifact repositories, AWS S3 with Nix signing, or a self-hosted [Attic](https://github.com/zhaofengli/attic) server. It acts as a **pull-through cache**: it proxies `cache.nixos.org` and stores each package locally the first time someone on the network downloads it.

**Step 3 — Build from Source (Last Resort)**

If a package isn't in any cache, Nix compiles it from scratch. This is:
- **Slow** — minutes to hours depending on the package
- **Failure-prone** — requires network access during compilation, which TLS inspection can block on corporate networks (covered in Section 10)

### 5.6 What is `.devbox/`?

When you run `devbox install` or `devbox shell`, devbox generates a `.devbox/` directory. Never edit it manually — it's fully regenerated whenever `devbox.json` changes.

```
.devbox/
├── gen/
│   ├── flake/
│   │   ├── flake.nix       ← pure Nix config (what actually drives everything)
│   │   └── flake.lock      ← exact Nix store hashes for every package
│   └── scripts/
│       ├── test.sh         ← your devbox run scripts, compiled to shell scripts
│       └── lint.sh
└── virtenv/
    └── postgresql16/       ← postgresql data directory (project-local!)
        └── data/
```

Peek at `.devbox/gen/flake/flake.nix` to see what devbox generates from your `devbox.json`. It's real Nix configuration — devbox is a convenience layer that writes it for you.

**Why is `.devbox/` in `.gitignore`?**

The generated files contain absolute paths specific to your machine (`/Users/<your-username>/...`). Committing them breaks everyone else's setup. Only `devbox.json` and `devbox.lock` belong in git — that's enough to reproduce the environment anywhere.

---

## 6. Comparisons

### devbox vs Docker

This is the most common question. They look like competitors, but they solve different problems.

| | devbox | Docker |
|---|---|---|
| **What it isolates** | Your dev tools | Your running application |
| **Who uses it** | Developer's terminal and CI | CI, staging, production |
| **Lives in** | Your shell (local or CI) | A container |
| **Replaces** | `brew install`, `pyenv`, `nvm` | `apt install` in a Dockerfile |
| **Overhead** | Near-zero (no daemon, no VM) | Significant (daemon + VM on Mac) |
| **Use case** | "I need Python 3.13 and ruff to build and test my app" | "I need to ship my app as a deployable image" |

**They complement each other:**

```
devbox shell              ← developer writes code with pinned tools
  → devbox run test       ← tests run with same tools as CI
  → devbox services start ← local PostgreSQL (no Docker needed)
  → docker build          ← packages the app for production
  → docker push           ← ships to production
```

The developer experience (devbox) and the shipping story (Docker) are separate concerns.

**What about Dev Containers?**

Without devbox, you'd often reach for a Dev Container — a full Docker container just to get a working terminal. Many teams find that heavy for day-to-day work. devbox gives you the same environment consistency with far less overhead: no daemon, no VM, no gigabytes of container layers just to run `python test.py`.

---

### devbox services vs Docker Compose

Both let you run services like PostgreSQL locally. Here's when to reach for each:

| Situation | Use |
|---|---|
| Local dev, single developer, simple services | `devbox services` |
| Need to match exact production container config | Docker Compose |
| Team already standardised on Docker Compose | Docker Compose |
| You want to avoid Docker Desktop entirely | `devbox services` |
| You need networking between multiple containers | Docker Compose |

`devbox services` runs PostgreSQL as a native process from the Nix store binary, managed by `process-compose`. Docker Compose runs it inside a container. For local dev, the native process is lighter and starts faster. For production parity, Docker Compose is the more accurate choice.

**Where PostgreSQL typically runs in each environment:**

| Environment | PostgreSQL runs on |
|---|---|
| Local dev | `devbox services start` (inside `.devbox/`) |
| CI | Docker service or managed DB test instance |
| Staging/Production | Managed cloud DB (e.g. AWS RDS) |

---

### pyproject.toml vs Pipfile vs requirements.txt

Python's dependency management has evolved through three generations:

| Tool | Era | Purpose |
|---|---|---|
| `requirements.txt` | Old standard | List deps; `pip freeze` for a lockfile |
| `Pipfile` + `Pipfile.lock` | Pipenv era | Declared deps + integrated lockfile |
| `pyproject.toml` + `uv.lock` | Modern standard (now) | Everything in one file |

**What each can do:**

| Capability | requirements.txt | Pipfile | pyproject.toml |
|---|---|---|---|
| Declare dependencies | Yes | Yes | Yes |
| Lock exact versions | Via `pip freeze` | `Pipfile.lock` | Via `uv.lock` / `poetry.lock` |
| Project metadata (name, version) | No | No | Yes |
| Build config (how to package) | No | No | Yes |
| Tool config (ruff, mypy, pytest) | No | No | Yes |
| PEP standard | No | No | Yes (PEP 517/518/621) |

**Why pyproject.toml wins:**

Before it existed, a Python project needed several files at once:
- `requirements.txt` for dependencies
- `setup.py` / `setup.cfg` for packaging
- `tox.ini`, `.flake8`, `mypy.ini` for tool configuration

`pyproject.toml` replaces all of them:

```toml
[project]
name = "learning-devbox"
version = "0.1.0"
requires-python = ">=3.13"
dependencies = ["requests>=2.28", "boto3>=1.26"]

[dependency-groups]
dev = [
    "pytest>=8.0.0",
    "ruff==0.9.2",
]

[tool.ruff]
line-length = 100

[tool.pytest.ini_options]
testpaths = ["."]
```

One file. Standardised. Natively supported by modern tools like `uv`.

---

### uv vs pip

`uv` is a Python package manager written in Rust, built by the same team behind `ruff`. It's designed as a drop-in replacement for `pip`, `pip-tools`, and `virtualenv`.

| | pip | uv |
|---|---|---|
| **Speed** | Baseline | 10–100× faster (Rust, parallelism) |
| **Lock file** | Via `pip freeze` (fragile) | Native `uv.lock` (robust) |
| **Virtual env** | Separate `venv` module | Built-in (`uv venv`) |
| **Python management** | No | Yes (`uv python install`) |
| **pyproject.toml support** | Partial | Native |
| **Workspace support** | No | Yes |

The key practical benefit: `uv` manages Python itself. When you run `uv sync` and no matching Python version is found on the system, it downloads one automatically — guided by the `requires-python` constraint in `pyproject.toml`. You can also trigger this explicitly with `uv python install 3.13`. This is why we keep `python@3` out of `devbox.json` — `uv` handles Python, while devbox handles the system tools around it.

---

## 7. The Modern Python Stack

With all the concepts and comparisons covered, here's how devbox, Nix, uv, and pyproject.toml fit together as one coherent stack:

```
devbox.json          ← pins system tools: uv, ruff, postgresql
     ↓ managed by
Nix store            ← stores exact binaries in /nix/store/<hash>/
     ↓ provides tools to

uv                   ← downloads Python itself + manages .venv
     ↓ reads
pyproject.toml       ← declares Python library dependencies + tool config
     ↓ locks to
uv.lock              ← exact Python package versions

process-compose.yaml ← defines local services (PostgreSQL)
```

**What each layer is responsible for:**

| Layer | Pins | Examples |
|---|---|---|
| `devbox.json` | System runtimes and tools | `uv`, `ruff`, `postgresql`, `node`, `kubectl` |
| `pyproject.toml` | Python library dependencies | `boto3`, `requests`, `pytest`, `ruff` |
| `uv.lock` | Exact Python package versions | `boto3==1.26.137`, `requests==2.31.0` |
| `devbox.lock` | Exact Nix store hashes | `/nix/store/abc...postgresql-16.5` |

Notice `ruff` appears in both `devbox.json` and `pyproject.toml`. That's intentional:
- `devbox.json` makes `ruff` available as a CLI tool in your shell
- `pyproject.toml` pins the same version as a dev dependency so editors and CI scripts using the venv stay in sync

A useful rule of thumb:
- **Python libraries your code imports** → `pyproject.toml`
- **Executables you run in the terminal** → `devbox.json`

They're complementary, not competing.

---

## 8. Our Hands-On Exercise

We built a minimal Python project to practice every concept above — here's the full picture.

### The Project Structure

```
learning-devbox/
├── devbox.json           ← project tool definitions
├── devbox.lock           ← exact Nix hashes (auto-generated)
├── pyproject.toml        ← Python package dependencies + tool config
├── uv.lock               ← exact Python package versions (auto-generated)
├── uv.toml               ← uv configuration (PyPI index settings)
├── process-compose.yaml  ← PostgreSQL service definition
├── Dockerfile            ← generated by devbox, for containerising the app
├── .envrc                ← generated by devbox, for direnv auto-activation
├── hello.py              ← the actual Python code (intentionally trivial)
└── test_hello.py         ← tests
```

### The Code

The Python code is intentionally trivial — the focus is on devbox, not the application:

```python
# hello.py
def greet(name: str) -> str:
    return f"Hello, {name.strip()}!"
```

```python
# test_hello.py
from hello import greet

def test_greet_returns_hello_message():
    assert greet("Alice") == "Hello, Alice!"

def test_greet_works_with_any_name():
    assert greet("World") == "Hello, World!"

def test_greet_strips_whitespace():
    assert greet("  Bob  ") == "Hello, Bob!"
```

### The devbox.json

```json
{
  "packages": [
    "uv@latest",
    "ruff@0.9.2",
    "postgresql@16"
  ],
  "env": {
    "LOG_LEVEL": "DEBUG",
    "DATABASE_URL": "postgresql://localhost:5432/learningdb"
  },
  "shell": {
    "init_hook": [
      "uv sync --quiet",
      "source .venv/bin/activate",
      "[ -d \"$PGDATA\" ] || initdb -D $PGDATA --no-instructions -q"
    ],
    "scripts": {
      "test": "pytest test_hello.py -v",
      "lint": "ruff check hello.py test_hello.py",
      "fmt":  "ruff format hello.py test_hello.py"
    }
  }
}
```

Notice that `python` is **not** in `packages`. We deliberately left it out and let `uv` manage Python via `pyproject.toml`:

```toml
[project]
name = "learning-devbox"
version = "0.1.0"
requires-python = ">=3.13"
dependencies = []

[dependency-groups]
dev = [
    "pytest>=8.0.0",
    "ruff==0.9.2",
]

[tool.pytest.ini_options]
testpaths = ["."]
python_files = ["test_*.py"]
```

When `uv sync` runs (via `init_hook`), it downloads Python 3.13 and creates the `.venv`. No Nix Python patching needed — which turns out to matter on corporate networks (see Section 10).

### Running Everything

```bash
# Clone and enter the environment
git clone <repo>
cd learning-devbox
devbox shell
# → uv sync runs silently
# → venv activates automatically
# → PostgreSQL is initialised if first run

# Run the tests
devbox run test
# collected 3 items
# test_greet_returns_hello_message PASSED
# test_greet_works_with_any_name PASSED
# test_greet_strips_whitespace PASSED
# 3 passed in 0.12s

# Lint the code
devbox run lint
# All checks passed!

# Start the database
devbox services start
psql -h $PGHOST -U $USER postgres
# psql (16.5)  ← project-local PostgreSQL

# Stop everything
devbox services stop
exit
```

A new developer can go from `git clone` to running tests in under two minutes, with zero manual setup.

---

## 9. Going Further

### CI/CD Integration

`devbox run <script>` works identically in any environment that has devbox installed — your laptop, a colleague's laptop, GitHub Actions, any CI system. That's the whole idea.

**GitHub Actions:**

```yaml
name: CI

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Install devbox
        uses: jetify-com/devbox-install-action@v0.16.0
        with:
          enable-cache: true  # caches /nix/store in GitHub's cache for fast runs

      - name: Run tests
        run: devbox run test

      - name: Run lint
        run: devbox run lint
```

There's no separate "install Python", "install ruff", or "set up virtualenv" step. `devbox run test` handles all of it, and `devbox.json` is the single spec for both local and CI environments.

**What this looks like in practice:**
- A new developer clones the repo, runs `devbox shell`, and gets the exact same environment as CI.
- Upgrading a tool is a one-line change to `devbox.json`. Every developer and every CI agent picks it up on the next run.
- No separate Dockerfiles, conda environments, or `.python-version` files to maintain.

---

### Generating a Dockerfile

devbox can generate a `Dockerfile` directly from your `devbox.json`:

```bash
devbox generate dockerfile
```

The generated file uses a multi-stage Nix-based build. Packages inside the container use the same Nix store paths as your laptop — same binaries, same hashes.

**Two approaches:**

| Approach | Pro | Con |
|---|---|---|
| `devbox generate dockerfile` | Zero maintenance, always matches `devbox.json` | Larger image, slower build |
| Hand-crafted slim image | Tiny image (< 100 MB), fast startup | Manual to maintain |

For production, hand-crafted slim images are usually the better choice. The devbox-generated Dockerfile is useful for quickly getting something running, or for dev containers that need the full local toolset.

---

### Auto-activation with direnv

If you have [direnv](https://direnv.net/) installed, you can skip typing `devbox shell` altogether — the environment activates automatically whenever you `cd` into the project:

```bash
devbox generate direnv   # generates .envrc
direnv allow .           # trust it (once per project)

# Now every cd into this folder activates devbox automatically
cd ~/my-project
# direnv: loading .envrc
# (devbox shell activates silently)
```

---

## 10. Corporate Network Setup

### What is an Artifact Manager?

By default, `pip install requests` or `devbox install` reaches out directly to public registries (`pypi.org`, `cache.nixos.org`, `registry.npmjs.org`). That's fine for a personal project.

For companies handling financial data, health records, or customer PII, pulling arbitrary packages directly from the internet isn't an acceptable risk. That's where an **artifact manager** comes in.

An artifact manager (also called a binary repository manager) is an internal server that sits between your developers and the public internet. Every package request flows through it:

```
Developer / CI server
        ↓
  Artifact Manager        ← company controls this
        ↓ (fetches on first request, caches forever after)
  Public Registry
  (pypi.org, cache.nixos.org, npmjs.org...)
```

After the first request, every subsequent download is served from the internal cache — fast, offline-capable, and fully auditable.

### Why Companies Adopt an Artifact Manager

#### 1. Security

The software supply chain is a real attack surface. Some incidents that have happened in the wild:

- The npm package `event-stream` was handed to a malicious maintainer who added code to steal cryptocurrency wallet credentials. Millions of projects downloaded it before anyone noticed.
- Attackers register packages with names similar to popular ones — `requuests` instead of `requests` — hoping developers make a typo. This is called **typosquatting**.
- In 2022, the maintainer of the widely-used `colors` and `faker` npm packages intentionally broke them to protest how corporations use open source.
- Malicious packages are uploaded to PyPI routinely — PyPI's security team removes hundreds per year.

An artifact manager helps on all of these fronts:

- **Package scanning** — every package entering the company's cache is scanned for malware, known CVEs, and licence violations before anyone can use it.
- **Allowlisting** — only pre-approved packages are accessible. A developer can't accidentally pull an unknown package.
- **Immutability** — once a package version is cached, it can't change. Even if the upstream author deletes or replaces the package (the `left-pad` incident in 2016 broke thousands of builds in one afternoon), your builds are unaffected.
- **Audit trail** — every download is logged: who, when, from which machine. Essential for security investigations and compliance audits.

#### 2. Reliability

Public registries go down. `pypi.org` has had outages. `npmjs.org` has had outages. When they do, every developer and every CI pipeline at the company is blocked until the registry recovers.

With an artifact manager, packages come from an internal server the company controls. A public outage has zero impact once packages are cached.

#### 3. Compliance and Licence Control

In regulated industries — finance, healthcare, government — you need to be able to answer questions like: exactly which third-party software is running in production? Does any of it carry a GPL licence that conflicts with your proprietary code? Has any dependency been flagged with a critical CVE?

An artifact manager gives you one place to enforce licence policies (e.g. block AGPL-licensed packages) and generate software bill of materials (SBOM) reports for auditors.

#### 4. Hosting Internal Packages

Companies build internal libraries — shared auth helpers, internal SDKs, proprietary data models — that should never be published publicly. The artifact manager hosts these alongside proxied public packages, so developers use a single package source for everything with no special configuration.

#### 5. Network Efficiency and Speed

Fifty developers each installing the same 50 MB Python package adds up to 2.5 GB of internet traffic — every time. With an artifact manager, the package is downloaded once and served internally at LAN speed forever after.

#### 6. Air-Gapped Environments

Some systems — defence networks, banking core infrastructure — have zero internet access by policy. An artifact manager is the only way to get packages into these environments.

---

### How it All Fits Together

```
Without artifact manager:
  Developer → internet → pypi.org         (slow, risky, unaudited)

With artifact manager:
  Developer → internal cache → pypi.org   (fast, scanned, audited, offline-capable)
                            ↑
                   first request only
```

The artifact manager isn't just a proxy — it's the company's **gate** for all software entering the build pipeline. Every package running in production passed through it at some point.

### Popular Artifact Managers in the Market

| Product | Vendor | Common at |
|---|---|---|
| **JFrog Artifactory** | JFrog | Large enterprises; supports almost every package format (Nix, PyPI, npm, Docker, Maven, Helm, etc.) |
| **Sonatype Nexus Repository** | Sonatype | Java/Maven-heavy orgs; also supports npm, PyPI, Docker |
| **AWS CodeArtifact** | Amazon | AWS-native shops; supports PyPI, npm, Maven, Gradle |
| **Google Artifact Registry** | Google | GCP-native shops; supports Docker, Python, npm, Maven |
| **Azure Artifacts** | Microsoft | Teams on Azure DevOps; supports PyPI, npm, Maven, NuGet |
| **GitHub Packages** | GitHub | Teams already on GitHub; supports Docker, npm, Maven, Gradle |
| **Cloudsmith** | Cloudsmith | SaaS option; broad format support |
| **Gitea / Forgejo Packages** | Open source | Self-hosted, lightweight; Docker, npm, PyPI |

All of these can act as a Nix binary cache substituter. The URL and authentication method differ, but the concept is the same: Nix asks "do you have hash X?" and the artifact manager answers yes or no.

### Setting Up devbox on a Corporate Machine

On a home network, `devbox install` just works — it pulls packages directly from `cache.nixos.org`. On a corporate network, that direct internet access is typically blocked and you need to point devbox (and Nix underneath it) at the company's internal artifact manager.

Four things to configure:

#### 1. Point Nix at the corporate binary cache

Nix reads its cache configuration from `/etc/nix/nix.custom.conf`:

```ini
trusted-users = root <your-username>
substituters = https://your-binary-cache.example.com/nix https://cache.nixos.org
trusted-public-keys = cache.nixos.org-1:6NCHdD59X431o0gWypbMrAURkbJ16ZPMQFGspcDShjY=
# If your corporate cache signs with its own key (not passing through the original NixOS
# signature), add that key here too — your infra team will provide it.
netrc-file = /Users/<your-username>/.config/nix/netrc
sandbox = false
```

| Setting | Why |
|---|---|
| `trusted-users` | Allows the user (not just root) to use binary caches |
| `substituters` | Corporate cache is checked first; `cache.nixos.org` is listed as fallback |
| `trusted-public-keys` | Trusts the cache.nixos.org signing key; most pull-through caches pass the original NixOS signature through, so this key covers them — but if yours re-signs with its own key, add that key here too |
| `netrc-file` | Path to credentials for authenticating with the corporate cache |
| `sandbox = false` | Allows builds to access the system network and certificates. On Linux this disables Nix's build isolation — discuss the trade-off with your security team |

#### 2. Add credentials for the corporate cache

Create `~/.config/nix/netrc` so the Nix daemon can authenticate:

```
machine your-binary-cache.example.com
login <your-username>
password <ACCESS_TOKEN>
```

Your infra or platform team will provide the hostname and token. This file should not be committed to git.

#### 3. Point uv at the corporate PyPI proxy

Create `uv.toml` in the project root:

```toml
[[index]]
name = "company-pypi"
url = "https://your-binary-cache.example.com/pypi/simple"
default = true
```

> `default = true` replaces PyPI as the fallback index — it does not add the index at the top of the priority list. If you want your corporate proxy to be the sole source, do not define any other non-explicit indexes.

Pass credentials via environment variables in `devbox.json`, referencing variables already set in your shell. uv derives the variable name by uppercasing the index name and replacing non-alphanumeric characters with underscores (`company-pypi` → `COMPANY_PYPI`):

```json
"env": {
  "UV_INDEX_COMPANY_PYPI_USERNAME": "$PYPI_USERNAME",
  "UV_INDEX_COMPANY_PYPI_PASSWORD": "$PYPI_ACCESS_TOKEN"
}
```

#### 4. Let uv manage Python — not Nix

On macOS, installing `python@3` via Nix involves a patching step that can trigger a source build when certain packages are missing from the corporate cache. The cleaner approach is to leave Python out of `devbox.json` and let `uv` download it instead:

```json
// Avoid this on a corporate machine — python@3 may trigger a source build
"packages": ["python@3.13", "uv@latest", "ruff@0.9.2", "postgresql@16"]

// Prefer this — uv, ruff, postgresql all ship as pre-built binaries
"packages": ["uv@latest", "ruff@0.9.2", "postgresql@16"]
```

With `requires-python = ">=3.13"` in `pyproject.toml`, `uv sync` (running via `init_hook`) downloads Python 3.13 through the corporate PyPI proxy automatically — no Nix build step, no source compilation.

#### How the Corporate Setup Looks End-to-End

```
devbox shell
      ↓
Nix looks up packages by hash
      ↓
Corporate Nix cache          ← pre-built binaries served here
      ↓ (uv, ruff, postgresql arrive as binaries)
init_hook runs: uv sync
      ↓
uv downloads Python + libraries
      ↓
Corporate PyPI proxy          ← Python packages served here
      ↓
.venv is created and activated
      ↓
Shell is ready
```

Everything flows through the company's artifact manager. No direct internet access required after initial setup.

---

## 11. Quick Reference Cheat Sheet

### Shell Commands

```bash
devbox shell              # enter the isolated environment
exit                      # leave it

devbox run test           # run tests (from scripts in devbox.json)
devbox run lint           # run linter
devbox run fmt            # format code
```

### Package Management

```bash
devbox install            # install/update packages from devbox.json
devbox add nodejs@22      # add a package (updates devbox.json automatically)
devbox rm ruff@0.9.2      # remove a package
devbox search postgresql  # search available packages and versions
devbox update             # update all packages to latest compatible versions
```

### Services

```bash
devbox services start     # start background services (PostgreSQL etc.)
devbox services stop      # stop them
devbox services ls        # list running services
devbox services restart postgresql  # restart a specific service
```

### Code Generation

```bash
devbox generate dockerfile  # generate a Dockerfile from devbox.json
devbox generate direnv      # generate .envrc for auto-activation via direnv
direnv allow .              # trust the .envrc (run once per project)
```

### Nix Store

```bash
ls /nix/store/ | grep postgresql      # find a package in local cache
nix path-info $(which postgres)       # see the full store path of a binary
nix-collect-garbage                   # remove unreachable store paths (safe — preserves rollback generations)
nix-collect-garbage -d                # also delete old profile generations (cannot roll back after this)
```

### uv Commands (inside devbox shell)

```bash
uv sync                   # install/update Python deps from pyproject.toml
uv add requests           # add a Python library
uv remove requests        # remove a dependency from pyproject.toml and update lock file
uv run pytest             # run a command in the venv (without activating it)
uv python install 3.13    # install a specific Python version
```

---

## Summary

Here's the whole thing in one mental model:

```
Your Machine
├── /nix/store/          ← immutable, content-addressed, shared by all projects
│   ├── abc123-python-3.13/
│   ├── def456-ruff-0.9.2/
│   └── ghi789-postgresql-16.5/
│
└── ~/learning-devbox/   ← your project
    ├── devbox.json      ← "I need uv, ruff, postgresql" (committed)
    ├── devbox.lock      ← exact Nix hashes (committed)
    ├── pyproject.toml   ← Python lib deps + tool config (committed)
    ├── uv.lock          ← exact Python package versions (committed)
    ├── .devbox/         ← generated Nix config + local DB data (gitignored)
    └── .venv/           ← Python virtual environment (gitignored)
```

When you run `devbox shell`:
1. Nix reads `devbox.lock` and resolves hashes
2. Missing packages are downloaded to `/nix/store/`
3. Your `PATH` is updated to point at the right `/nix/store/` paths
4. `init_hook` runs: `uv sync` creates the venv, the venv activates, the DB initialises
5. You have a fully configured environment in seconds

When a colleague clones the repo and runs `devbox shell`, they go through the same steps and get **byte-for-byte identical tools** — provided those packages are available in a binary cache, which covers the vast majority of common packages. That's the devbox promise.
