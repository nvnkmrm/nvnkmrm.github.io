---
title: "devbox in Practice — Python, CI/CD, and Docker"
description: "Using devbox on a real project: the modern Python stack with uv and pyproject.toml, a hands-on exercise, CI/CD integration, and how devbox fits alongside Docker."
date: "2026-12-28"
tags: ["devbox", "Python", "uv", "CI/CD", "Docker"]
author: "Naveen Kumar"
series: "devbox"
order: 3
---

In [part 1](./06_getting-started-with-devbox.md), we learned the core devbox concepts, and in [part 2](./07_devbox-under-the-hood-nix.md) we saw how Nix makes them work. Now we put devbox to work on a real project.

This is **part 3 of a 4-part series** on devbox. In this post, we cover:

- The modern Python stack — where devbox, uv, and `pyproject.toml` each fit
- A hands-on project, wired up end-to-end
- CI/CD integration
- devbox vs Docker, and generating a Dockerfile
- Auto-activating the environment with direnv

> **The series**
> 1. [Getting Started with devbox — Core Concepts](./06_getting-started-with-devbox.md)
> 2. [devbox Under the Hood — How Nix Works](./07_devbox-under-the-hood-nix.md)
> 3. **devbox in Practice — Python, CI/CD, and Docker** ← we are here
> 4. [devbox on a Corporate Network](./09-devbox-on-a-corporate-network.md)


# The Modern Python Stack

Before we build anything, it helps to know which tool is responsible for what. devbox handles system tools — but Python libraries are a separate concern.

## pyproject.toml vs Pipfile vs requirements.txt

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

Before `pyproject.toml` existed, a Python project needed several files at once:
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

## uv vs pip

`uv` is a Python package manager written in Rust, built by the same team behind `ruff`. It's designed as a drop-in replacement for `pip`, `pip-tools`, and `virtualenv`.

| | pip | uv |
|---|---|---|
| **Speed** | Baseline | 10–100× faster (Rust, parallelism) |
| **Lock file** | Via `pip freeze` (fragile) | Native `uv.lock` (robust) |
| **Virtual env** | Separate `venv` module | Built-in (`uv venv`) |
| **Python management** | No | Yes (`uv python install`) |
| **pyproject.toml support** | Partial | Native |
| **Workspace support** | No | Yes |

The key practical benefit: `uv` manages Python itself. When we run `uv sync` and no matching Python version is found on the system, it downloads one automatically — guided by the `requires-python` constraint in `pyproject.toml`. We can also trigger this explicitly with `uv python install 3.13`. This is why we keep `python@3` out of `devbox.json` — `uv` handles Python, while devbox handles the system tools around it.

## How the Layers Fit Together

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
- `devbox.json` makes `ruff` available as a CLI tool in the shell
- `pyproject.toml` pins the same version as a dev dependency so editors and CI scripts using the venv stay in sync

A useful rule of thumb:
- **Python libraries our code imports** → `pyproject.toml`
- **Executables we run in the terminal** → `devbox.json`

They're complementary, not competing.


# Hands-On: A Real Project

We built a minimal Python project to practise every concept in this series — here's the full picture.

## The Project Structure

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

## The Code

The Python code is intentionally trivial — our focus is on devbox, not the application:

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

## The devbox.json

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

Notice that `python` is **not** in `packages`. We deliberately leave it out and let `uv` manage Python via `pyproject.toml`:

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

When `uv sync` runs (via `init_hook`), it downloads Python 3.13 and creates the `.venv`. No Nix Python patching needed — which turns out to matter on corporate networks (see [part 4](./09-devbox-on-a-corporate-network.md#let-uv-manage-python--not-nix)).

## Running Everything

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


# CI/CD Integration

`devbox run <script>` works identically in any environment that has devbox installed — our laptop, a colleague's laptop, GitHub Actions, any CI system. That's the whole idea.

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
- A new developer clones the repo, runs `devbox shell`, and gets the exact same environment as CI — no extra setup.
- Upgrading a tool is a one-line change to `devbox.json`. Every developer and every CI agent picks it up on the next run.
- No separate Dockerfiles, conda environments, or `.python-version` files to maintain.


# devbox vs Docker

This is the most common question we get. They look like competitors, but they solve different problems.

| | devbox | Docker |
|---|---|---|
| **What it isolates** | Dev tools | The running application |
| **Who uses it** | Developer's terminal and CI | CI, staging, production |
| **Lives in** | The shell (local or CI) | A container |
| **Replaces** | `brew install`, `pyenv`, `nvm` | `apt install` in a Dockerfile |
| **Overhead** | Near-zero (no daemon, no VM) | Significant (daemon + VM on Mac) |
| **Use case** | "We need Python 3.13 and ruff to build and test our app" | "We need to ship our app as a deployable image" |

**They complement each other:**

```
devbox shell              ← we write code with pinned tools
  → devbox run test       ← tests run with same tools as CI
  → devbox services start ← local PostgreSQL (no Docker needed)
  → docker build          ← packages the app for production
  → docker push           ← ships to production
```

The developer experience (devbox) and the shipping story (Docker) are separate concerns.

**What about Dev Containers?**

Without devbox, the natural fallback is a Dev Container — a full Docker container just to get a working terminal. Many teams find that heavy for day-to-day work. devbox delivers the same environment consistency with far less overhead: no daemon, no VM, no gigabytes of container layers just to run `python test.py`.


## devbox services vs Docker Compose

Both let us run services like PostgreSQL locally. Here's when to reach for each:

| Situation | Use |
|---|---|
| Local dev, single developer, simple services | `devbox services` |
| Need to match exact production container config | Docker Compose |
| Team already standardised on Docker Compose | Docker Compose |
| Avoiding Docker Desktop entirely is a priority | `devbox services` |
| Networking between multiple containers is needed | Docker Compose |

`devbox services` runs PostgreSQL as a native process from the Nix store binary, managed by `process-compose`. Docker Compose runs it inside a container. For local dev, the native process is lighter and starts faster. For production parity, Docker Compose is the more accurate choice.

**Where PostgreSQL typically runs in each environment:**

| Environment | PostgreSQL runs on |
|---|---|
| Local dev | `devbox services start` (inside `.devbox/`) |
| CI | Docker service or managed DB test instance |
| Staging/Production | Managed cloud DB (e.g. AWS RDS) |


## Generating a Dockerfile

devbox can generate a `Dockerfile` directly from our `devbox.json`:

```bash
devbox generate dockerfile
```

The generated file uses a multi-stage Nix-based build. Packages inside the container use the same Nix store paths as our local machine — same binaries, same hashes.

**Two approaches:**

| Approach | Pro | Con |
|---|---|---|
| `devbox generate dockerfile` | Zero maintenance, always matches `devbox.json` | Larger image, slower build |
| Hand-crafted slim image | Tiny image (< 100 MB), fast startup | Manual to maintain |

For production, hand-crafted slim images are usually the better choice. The devbox-generated Dockerfile is useful for quickly getting something running, or for dev containers that need the full local toolset.


# Auto-activation with direnv

With [direnv](https://direnv.net/) installed, we don't need to type `devbox shell` at all — the environment activates automatically when we `cd` into the project:

```bash
devbox generate direnv   # generates .envrc
direnv allow .           # trust it (once per project)

# Now every cd into this folder activates devbox automatically
cd ~/my-project
# direnv: loading .envrc
# (devbox shell activates silently)
```


# Quick Reference

```bash
# uv (inside devbox shell)
uv sync                   # install/update Python deps from pyproject.toml
uv add requests           # add a Python library
uv remove requests        # remove a dependency from pyproject.toml and update lock file
uv run pytest             # run a command in the venv (without activating it)
uv python install 3.13    # install a specific Python version

# Code generation
devbox generate dockerfile  # generate a Dockerfile from devbox.json
devbox generate direnv      # generate .envrc for auto-activation via direnv
direnv allow .              # trust the .envrc (run once per project)
```


# What's Next

Everything so far assumes we can reach `cache.nixos.org` and `pypi.org` directly. On a corporate network, that's often not the case. In **[part 4 — devbox on a Corporate Network](./09-devbox-on-a-corporate-network.md)**, we look at artifact managers and how to point devbox, Nix, and uv at them.
