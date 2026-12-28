---
title: "Getting Started with devbox — Core Concepts"
description: "Why devbox exists, how to install it, and the core building blocks: isolated shells, pinned versions, env variables, init hooks, run scripts, and local services."
date: "2026-12-28"
tags: ["devbox", "Nix", "Developer Tools"]
author: "Naveen Kumar"
series: "devbox"
order: 1
---

Development environment inconsistencies are one of the most common sources of friction on a software team — and also one of the most avoidable. **devbox** is a command-line tool that tackles this directly: it gives every project a fully isolated, version-pinned toolbox that we can reproduce in a few minutes, on a laptop or in CI.

This is **part 1 of a 4-part series** on devbox. In this post, we cover:

- The problem devbox solves
- Installing devbox and creating our first project
- The core concepts we use every day

> **The series**
> 1. **Getting Started with devbox — Core Concepts** ← we are here
> 2. [devbox Under the Hood — How Nix Works](./07_devbox-under-the-hood-nix.md)
> 3. [devbox in Practice — Python, CI/CD, and Docker](./08_devbox-in-practice.md)
> 4. [devbox on a Corporate Network](./09-devbox-on-a-corporate-network.md)


# The Problem devbox Solves

Imagine we join a new team. The README says:

```
Install Python 3.13, then run:
  pip install -r requirements.txt
  pytest
```

Sounds straightforward. Here's what actually happens:

```bash
python --version
# Python 3.11.4  ← our system Python, not 3.13

pip install -r requirements.txt
# ERROR: some-library requires Python >=3.13

# Fine, install Python 3.13
brew install python@3.13
# ... installs, but now the global python points to 3.13
# ... another project needs 3.11
# ... now we're juggling pyenv, conda, or agonising over PATH
```

And it's not just Python. A project might also need a specific version of `ruff`, a local PostgreSQL, Node.js for some tooling — and exact versions of all of it. One colleague has a slightly different setup. CI has another. The code runs fine locally, fails on a different machine, and tracking down why takes longer than it should.

**devbox solves this by giving every project its own isolated, versioned toolbox.** We just `cd` into a project, type `devbox shell`, and every tool is exactly the right version — without touching anything else on the system.


# What is devbox?

devbox is a command-line tool created by [Jetify](https://www.jetify.com/). We define a project's development tools in a single file (`devbox.json`), and devbox spins up an isolated shell containing exactly those tools.

Think of it as `package.json` for our developer tools — not for our app's libraries, but for the actual executables: `python`, `postgres`, `node`, `ruff`, `kubectl`, and so on.

Key properties:
- **Isolated** — Tools exist only inside the project's shell. The host system is untouched.
- **Reproducible** — We pin exact versions. Every developer and every CI server gets byte-for-byte identical tools.
- **Declarative** — We describe what the project needs in `devbox.json`. devbox figures out how to deliver it.
- **Powered by Nix** — The most reliable package manager around (we dig into this in [part 2](./07_devbox-under-the-hood-nix.md)).


# Installation and First Run

We install devbox once, globally:

```bash
curl -fsSL https://get.jetify.com/devbox | bash
```

And verify it's working:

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
which python   # points to /nix/store/..., not our system Python

# Exit back to our normal shell
exit

which python   # back to our system Python, completely untouched
```

`devbox init` creates a minimal `devbox.json`. `devbox add` updates it and generates `devbox.lock` with the exact Nix store hash — so every machine that clones the project gets byte-for-byte the same binary. The prompt changes to `(devbox) $` inside the shell as a visual cue.


# Core Concepts

## devbox.json — The Configuration File

`devbox.json` is the single source of truth for a project's development environment. It's the equivalent of `package.json` in a Node.js project — except instead of declaring library dependencies, it declares the **tools** we need to build, run, and test our code.

It lives at the root of the project and is committed to git. Every developer on the team, and every CI server, reads this same file and gets an identical environment.

A fully configured `devbox.json` has four sections:

```json
{
  "packages": [...],      // the tools to install (python, node, postgres, ruff...)
  "env":      {...},      // environment variables to set when the shell starts
  "shell": {
    "init_hook": [...],   // commands to run automatically on shell entry
    "scripts":  {...}     // named commands we run with "devbox run <name>"
  }
}
```

Each section has a clear job:

| Section | What it does | Example |
|---|---|---|
| `packages` | Lists the tools and their versions to install via Nix | `"ruff@0.9.2"`, `"postgresql@16"` |
| `env` | Sets environment variables the moment the shell starts | `"LOG_LEVEL": "DEBUG"` |
| `init_hook` | Runs setup commands automatically on every shell entry | `uv sync`, `source .venv/bin/activate` |
| `scripts` | Defines named shortcuts for common commands | `"test": "pytest -v"` |

No more `brew install`, `pyenv install`, or `apt install` for a project. Everything a new developer needs is in this one file — clone the repo, run `devbox shell`, done.


## Isolated Tools

Say our system has Python 3.11 and the project needs 3.13. Installing it globally risks breaking another project that depends on 3.11. We reach for `pyenv`, or `conda`, or edit `PATH` by hand — and before long an afternoon is gone to tooling.

devbox sidesteps all of this. `devbox shell` drops us into an environment where only the project's tools exist. When we step out, the system is exactly as it was.

```bash
# Outside devbox — system Python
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

Under the hood, `devbox shell` modifies the `PATH` and sets environment variables scoped to that session — things like `PGHOST`, `PGDATA`, and package-specific paths from devbox plugins. On `exit`, everything is restored. Nothing was installed, modified, or removed from the host system.

Ten projects, ten different Python versions — they never interfere with each other.


## Pinned Versions (Reproducibility)

Here's a scenario we've all lived through. Running `pip install ruff` today returns `0.9.2`. A teammate runs the same command a month later and gets `0.9.4`. Now lint rules disagree, CI rejects code that passes locally, and nobody is sure which version is right.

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

Now everyone — every laptop, every CI agent — gets exactly `ruff 0.9.2`. We can verify it live:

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

Beyond the version number, `devbox.lock` (auto-generated and committed to git) stores the **exact Nix store hash** of every package. That's more precise than a version string — it pins the specific compiled binary, not just the label. We explain why in [part 2](./07_devbox-under-the-hood-nix.md#why-hash-the-speed-and-exactness-problem).


## env Variables

The `env` section of `devbox.json` declares environment variables that are set automatically the moment the shell starts — no `.env` files to copy, no exports to remember, no wondering why `DATABASE_URL` is empty.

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

**Security note:** `devbox.json` is committed to git, so we should never put secrets (passwords, tokens, API keys) in it directly. Instead, we reference an existing shell variable:

```json
{
  "env": {
    "MY_API_KEY": "$SOME_VAR_FROM_OUR_ZSHRC"
  }
}
```

The reference is safe to commit — the actual value lives in `~/.zshrc` or a git-ignored `.env` file and never touches the repo.


## init_hook (Automatic Setup)

`init_hook` is the project's boot script. It's a list of commands that run **automatically on every `devbox shell` entry** — so by the time the prompt appears, the venv is activated, dependencies are synced, and the database is ready. Nothing to remember, nothing to forget.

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

After this runs, our shell is fully ready:

```bash
devbox shell

which python
# /Users/<username>/learning-devbox/.venv/bin/python  ← project venv, not system Python

which ruff
# /nix/store/.../bin/ruff  ← exact pinned version from Nix store
```

We never have to remember to activate anything manually.


## devbox run Scripts (CI Parity)

"It passes locally but fails in CI" is one of the most demoralising phrases in software. It usually traces back to a subtle difference in how tests are invoked — a flag here, a different working directory there — because the local and CI commands were defined in two separate places and quietly drifted apart.

`devbox run` fixes this by making the command the same everywhere. We define it once in `devbox.json`:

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

And run them without entering the shell:

```bash
devbox run test
# collected 3 items ... 3 passed

devbox run lint
# All checks passed!

devbox run fmt
# (formats code in place)
```

The CI pipeline step is identical to what we type locally:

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
- Upgrading a tool (e.g. `ruff@0.9.3`) is a one-line change. CI and every developer pick it up on the next `devbox install`.
- No more "please update your ruff" messages on Slack.

We wire this into a full CI pipeline in [part 3](./08_devbox-in-practice.md#cicd-integration).


## devbox services (Local Services Without Docker)

`devbox services` runs backing services — PostgreSQL, Redis, Elasticsearch — as native processes, without Docker Desktop. Under the hood it uses the Nix-installed binaries managed by [process-compose](https://github.com/F1bonacc1/process-compose), a lightweight process manager. If Docker Desktop's memory footprint has ever spun up our laptop fans during a standup, this is worth knowing about.

```bash
# Enter devbox shell first
devbox shell

# Start all services
devbox services start

# PostgreSQL is now running on a project-specific Unix socket
# $PGHOST and $PGDATA are set by the devbox postgresql plugin

# Connect
psql -h $PGHOST -U $USER postgres

# Create the app database
createdb -h $PGHOST learningdb

# Stop when done
devbox services stop
exit
```

PostgreSQL data files live inside `.devbox/virtenv/postgresql16/data/` — entirely within the project folder. When we delete the project, the database goes with it. No leftover system state.

We configure it via `process-compose.yaml`:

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

Wondering when to use this instead of Docker Compose? We compare them in [part 3](./08_devbox-in-practice.md#devbox-services-vs-docker-compose).


# Quick Reference

```bash
# Shell
devbox shell              # enter the isolated environment
exit                      # leave it

# Scripts
devbox run test           # run tests (from scripts in devbox.json)
devbox run lint           # run linter
devbox run fmt            # format code

# Packages
devbox install            # install/update packages from devbox.json
devbox add nodejs@22      # add a package (updates devbox.json automatically)
devbox rm ruff@0.9.2      # remove a package
devbox search postgresql  # search available packages and versions
devbox update             # update all packages to latest compatible versions

# Services
devbox services start     # start background services (PostgreSQL etc.)
devbox services stop      # stop them
devbox services ls        # list running services
devbox services restart postgresql  # restart a specific service
```


# What's Next

We now have a working devbox project with pinned tools, environment variables, automatic setup, shared scripts, and a local database.

But why is `devbox shell` instant after the first run? And how can devbox promise *byte-for-byte* identical tools? In **[part 2 — devbox Under the Hood](./07_devbox-under-the-hood-nix.md)**, we look at Nix, content hashes, and the binary cache.
