---
title: "Getting Started with devbox — Core Concepts"
description: "Why devbox exists, how to install it, and the core building blocks: isolated shells, pinned versions, env variables, init hooks, run scripts, and local services."
date: "2026-12-28"
tags: ["devbox", "Nix", "Developer Tools"]
author: "Naveen Kumar"
series: "devbox"
order: 1
---

Different projects often need different tools and versions. Keeping those versions consistent across our laptops and CI can be harder than it sounds. **devbox** lets us define the tools a project needs and use them in a project-specific shell. In this post, we'll set up a small example and look at the main parts of its configuration.

> **Devbox series**
> 1. **Getting Started with devbox — Core Concepts** ← we are here
> 2. [devbox Under the Hood — How Nix Works](./07_devbox-under-the-hood-nix.md)
> 3. [devbox in Practice — Python, CI/CD, and Docker](./08_devbox-in-practice.md)
> 4. [devbox on a Corporate Network](./09-devbox-on-a-corporate-network.md)


# The Problem

For example, a project's README might ask us to:

```
Install Python 3.13, then run:
  pip install -r requirements.txt
  pytest
```

On a machine with Python 3.11, those instructions fail:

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

**devbox gives each project its own set of tools.** We `cd` into the project and run `devbox shell` to make those tools available without changing the system-wide versions.


# devbox

devbox is a command-line tool created by [Jetify](https://www.jetify.com/). We define a project's development tools in a single file (`devbox.json`), and devbox spins up an isolated shell containing exactly those tools.

It is similar to `package.json`, but it describes command-line tools rather than the libraries our application imports. We might list executables such as `python`, `postgres`, `node`, `ruff`, or `kubectl`.

Key properties:
- **Project-specific** — Tools are added to the shell for this project instead of replacing the versions on our system.
- **Pinned** — We can record package versions in `devbox.json` and their resolved inputs in `devbox.lock`.
- **Declarative** — The project describes the tools it needs; devbox and Nix provide them when we enter the shell. We look at Nix in [part 2](./07_devbox-under-the-hood-nix.md).


# Install devbox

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

`devbox init` creates a minimal `devbox.json`. `devbox add` updates it and generates `devbox.lock`, which records the resolved package inputs. When another developer uses the project, devbox can use that lock file to install the same package builds where they are available for their platform. Inside the shell, the prompt changes to `(devbox) $`.


# Main Concepts

## devbox.json

`devbox.json` is the single source of truth for a project's development environment. It's the equivalent of `package.json` in a Node.js project — except instead of declaring library dependencies, it declares the **tools** we need to build, run, and test our code.

It lives at the root of the project and is committed to git. Every developer on the team, and every CI server, reads this same file and gets an identical environment.

The `devbox.json` file can have four sections:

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

The project file gives new contributors one place to see which tools are needed. They can clone the repository and run `devbox shell` rather than figuring out the setup from a separate list of instructions.


## Project Tools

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


## Pin Versions

If we install the latest version of a tool without pinning it, two developers may get different versions. For example, one person might install `ruff` 0.9.2 today while a teammate gets 0.9.4 a month later. Differences between those versions can make local checks disagree with CI.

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

With `ruff@0.9.2` in the configuration, devbox resolves that version for the project. We can check which version is active:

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

Beyond the version number, `devbox.lock` records the resolved package inputs. We look at how Nix uses hashes in [part 2](./07_devbox-under-the-hood-nix.md#how-nix-uses-hashes).


## Environment Variables

The `env` section of `devbox.json` sets environment variables when the shell starts. This is useful for values such as a local database URL that commands in the project need to read.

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


## Setup on Startup

`init_hook` is a list of commands that devbox runs **when we enter the shell**. We can use it for setup that should happen each time, such as syncing dependencies or activating a virtual environment.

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

After the hook runs, we can check which executables are active:

```bash
devbox shell

which python
# /Users/<username>/learning-devbox/.venv/bin/python  ← project venv, not system Python

which ruff
# /nix/store/.../bin/ruff  ← exact pinned version from Nix store
```

The virtual environment is ready when the shell opens, so we don't need to activate it separately.


## Run Scripts in CI

Local and CI checks can drift when their commands are maintained in different places. `devbox run` lets us define a command once in `devbox.json` and use it in both environments.

For example:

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

Keeping the commands in `devbox.json` means a tool version or test command can be changed in one place. See the [CI example in part 3](./08_devbox-in-practice.md#using-devbox-in-ci).


## Local Services

`devbox services` can run local services such as PostgreSQL, Redis, or Elasticsearch as native processes instead of in containers. It uses Nix-installed binaries and [process-compose](https://github.com/F1bonacc1/process-compose) to manage them. This can be useful when we want a local service without running Docker Desktop.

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

We compare this approach with Docker Compose in [part 3](./08_devbox-in-practice.md#devbox-services-and-docker-compose).


# Common Commands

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


# Next: Nix

We have a project shell with pinned tools, environment variables, setup commands, and scripts. [Part 2](./07_devbox-under-the-hood-nix.md) looks at how Nix stores and retrieves those tools.
