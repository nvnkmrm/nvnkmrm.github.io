---
title: "devbox in Practice — Python, CI/CD, and Docker"
description: "Using devbox on a real project: the modern Python stack with uv and pyproject.toml, a hands-on exercise, CI/CD integration, and how devbox fits alongside Docker."
date: "2026-12-28"
tags: ["devbox", "Python", "uv", "CI/CD", "Docker"]
author: "Naveen Kumar"
series: "devbox"
order: 3
---

In [part 1](./06_getting-started-with-devbox.md), we set up devbox, and in [part 2](./07_devbox-under-the-hood-nix.md) we looked at how Nix provides its packages. Here we'll use a small Python project to see how devbox fits with `uv`, `pyproject.toml`, CI, and Docker.

> **Devbox series**
> 1. [Getting Started with devbox — Core Concepts](./06_getting-started-with-devbox.md)
> 2. [devbox Under the Hood — How Nix Works](./07_devbox-under-the-hood-nix.md)
> 3. **devbox in Practice — Python, CI/CD, and Docker** ← we are here
> 4. [devbox on a Corporate Network](./09-devbox-on-a-corporate-network.md)


# Python Tools

First, it helps to separate the tools that provide the development environment from the libraries the Python application uses. devbox handles command-line tools; Python dependencies are managed separately.

## Python Dependency Files

Python projects use a few common formats to describe dependencies:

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

`pyproject.toml` brings project metadata and tool configuration into one standard file. Tools such as `uv` can read it directly.

## uv and pip

`uv` is a Python package manager written in Rust, built by the same team behind `ruff`. It's designed as a drop-in replacement for `pip`, `pip-tools`, and `virtualenv`.

| | pip | uv |
|---|---|---|
| **Speed** | Baseline | 10–100× faster (Rust, parallelism) |
| **Lock file** | Via `pip freeze` (fragile) | Native `uv.lock` (robust) |
| **Virtual env** | Separate `venv` module | Built-in (`uv venv`) |
| **Python management** | No | Yes (`uv python install`) |
| **pyproject.toml support** | Partial | Native |
| **Workspace support** | No | Yes |

`uv` can manage Python as well as install project dependencies. When we run `uv sync`, it can install a Python version that satisfies the `requires-python` constraint in `pyproject.toml`. We can also request one directly with `uv python install 3.13`. In this example, `uv` manages Python and devbox provides the other command-line tools.

## How the Tools Fit Together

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


# A Python Project

We'll use a small Python project to see how these files work together. The example keeps the application code simple so we can focus on its development environment.

## Project Structure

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
├── hello.py              ← application code
└── test_hello.py         ← tests
```

## Application Code

The Python code is small; the example is about setting up the tools, not building an application:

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

## devbox.json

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

When `uv sync` runs (via `init_hook`), it downloads Python 3.13 and creates the `.venv`. No Nix Python patching needed — which turns out to matter on corporate networks (see [part 4](./09-devbox-on-a-corporate-network.md#let-uv-install-python)).

## Run the Project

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

After the tools are installed, a developer can clone the project, enter the devbox shell, and run the same test and lint commands.


# Using devbox in CI

We can use the same `devbox run` command locally and in CI, as long as devbox is installed in both environments.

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

The CI job does not need separate steps to install Python, ruff, or create a virtual environment. Those tools and commands are described in the project configuration.

This keeps the tool and command definitions in `devbox.json`. When we change a pinned version, developers and CI can pick up that change by updating the environment.


# devbox and Docker

devbox and Docker are sometimes used for the same project, but they solve different problems.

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


## devbox services and Docker Compose

Both can be used to run services such as PostgreSQL locally. Which one fits depends on the project:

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


## Generate a Dockerfile

devbox can generate a `Dockerfile` directly from our `devbox.json`:

```bash
devbox generate dockerfile
```

The generated file uses a multi-stage Nix-based build. Packages inside the container use the same Nix store paths as our local machine — same binaries, same hashes.

**Two approaches:**

| Approach | Pro | Con |
|---|---|---|
| `devbox generate dockerfile` | Generated from `devbox.json` | Larger image, slower build |
| Hand-crafted slim image | Tiny image (< 100 MB), fast startup | Manual to maintain |

For production, hand-crafted slim images are usually the better choice. The devbox-generated Dockerfile is useful for quickly getting something running, or for dev containers that need the full local toolset.


# Activate with direnv

With [direnv](https://direnv.net/) installed, we don't need to type `devbox shell` at all — the environment activates automatically when we `cd` into the project:

```bash
devbox generate direnv   # generates .envrc
direnv allow .           # trust it (once per project)

# Now every cd into this folder activates devbox automatically
cd ~/my-project
# direnv: loading .envrc
# (devbox shell activates silently)
```


# Common Commands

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


# Next: Corporate Networks

This setup uses public package sources. In [part 4](./09-devbox-on-a-corporate-network.md), we configure Nix and uv to use a company's internal package services instead.
