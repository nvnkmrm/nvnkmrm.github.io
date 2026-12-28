---
title: "devbox on a Corporate Network"
description: "What artifact managers are, why companies use them, and how to configure devbox, Nix, and uv to work through a corporate binary cache and PyPI proxy."
date: "2026-12-28"
tags: ["devbox", "Nix", "uv", "Artifact Manager", "Corporate Network"]
author: "Naveen Kumar"
series: "devbox"
order: 4
---

On a home network, `devbox install` just works — it pulls packages directly from `cache.nixos.org`, and `uv` pulls from `pypi.org`. On a corporate network, that direct internet access is typically blocked, and we need to point devbox (and Nix underneath it) at the company's internal **artifact manager**.

This is **part 4 of a 4-part series** on devbox. In this post, we cover:

- What an artifact manager is, and why companies adopt one
- Configuring Nix to use a corporate binary cache
- Configuring uv to use a corporate PyPI proxy
- Why we let uv manage Python instead of Nix

> **The series**
> 1. [Getting Started with devbox — Core Concepts](./06_getting-started-with-devbox.md)
> 2. [devbox Under the Hood — How Nix Works](./07_devbox-under-the-hood-nix.md)
> 3. [devbox in Practice — Python, CI/CD, and Docker](./08_devbox-in-practice.md)
> 4. **devbox on a Corporate Network** ← we are here


# What is an Artifact Manager?

By default, `pip install requests` or `devbox install` reaches out directly to public registries (`pypi.org`, `cache.nixos.org`, `registry.npmjs.org`). That's fine for a personal project.

For companies handling financial data, health records, or customer PII, pulling arbitrary packages directly from the internet isn't an acceptable risk. That's where an **artifact manager** comes in.

An artifact manager (also called a binary repository manager) is an internal server that sits between the development team and the public internet. Every package request flows through it:

```
Developer / CI server
        ↓
  Artifact Manager        ← company controls this
        ↓ (fetches on first request, caches forever after)
  Public Registry
  (pypi.org, cache.nixos.org, npmjs.org...)
```

After the first request, every subsequent download is served from the internal cache — fast, offline-capable, and fully auditable.


# Why Companies Adopt an Artifact Manager

## Security

The software supply chain is a real attack surface. Some incidents that have happened in the wild:

- The npm package `event-stream` was handed to a malicious maintainer who added code to steal cryptocurrency wallet credentials. Millions of projects downloaded it before anyone noticed.
- Attackers register packages with names similar to popular ones — `requuests` instead of `requests` — hoping developers make a typo. This is called **typosquatting**.
- In 2022, the maintainer of the widely-used `colors` and `faker` npm packages intentionally broke them to protest how corporations use open source.
- Malicious packages are uploaded to PyPI routinely — PyPI's security team removes hundreds per year.

An artifact manager helps on all of these fronts:

- **Package scanning** — every package entering the company's cache is scanned for malware, known CVEs, and licence violations before anyone can use it.
- **Allowlisting** — only pre-approved packages are accessible. We can't accidentally pull an unknown package.
- **Immutability** — once a package version is cached, it can't change. Even if the upstream author deletes or replaces the package (the `left-pad` incident in 2016 broke thousands of builds in one afternoon), our builds are unaffected.
- **Audit trail** — every download is logged: who, when, from which machine. Essential for security investigations and compliance audits.

## Reliability

Public registries go down. `pypi.org` has had outages. `npmjs.org` has had outages. When they do, every developer and every CI pipeline at the company is blocked until the registry recovers.

With an artifact manager, packages come from an internal server the company controls. A public outage has zero impact once packages are cached.

## Compliance and Licence Control

In regulated industries — finance, healthcare, government — teams need to answer questions like: exactly which third-party software is running in production? Does any of it carry a GPL licence that conflicts with proprietary code? Has any dependency been flagged with a critical CVE?

An artifact manager provides one place to enforce licence policies (e.g. block AGPL-licensed packages) and generate software bill of materials (SBOM) reports for auditors.

## Hosting Internal Packages

Companies build internal libraries — shared auth helpers, internal SDKs, proprietary data models — that should never be published publicly. The artifact manager hosts these alongside proxied public packages, so we use a single package source for everything with no special configuration.

## Network Efficiency and Speed

Fifty developers each installing the same 50 MB Python package adds up to 2.5 GB of internet traffic — every time. With an artifact manager, the package is downloaded once and served internally at LAN speed forever after.

## Air-Gapped Environments

Some systems — defence networks, banking core infrastructure — have zero internet access by policy. An artifact manager is the only way to get packages into these environments.


# How It All Fits Together

```
Without artifact manager:
  Developer → internet → pypi.org         (slow, risky, unaudited)

With artifact manager:
  Developer → internal cache → pypi.org   (fast, scanned, audited, offline-capable)
                            ↑
                   first request only
```

The artifact manager isn't just a proxy — it's the company's **gate** for all software entering the build pipeline. Every package running in production passed through it at some point.

## Popular Artifact Managers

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

Any of these that support the Nix format can act as a Nix binary cache substituter (as can AWS S3 with Nix signing, or a self-hosted [Attic](https://github.com/zhaofengli/attic) server). The URL and authentication method differ, but the concept is the same: Nix asks "do you have hash X?" and the artifact manager answers yes or no. (We covered how Nix uses hashes in [part 2](./07_devbox-under-the-hood-nix.md#how-nix-finds-packages--the-cache-hierarchy).)


# Setting Up devbox on a Corporate Machine

We need to configure four things.

## Point Nix at the corporate binary cache

Nix reads its cache configuration from `/etc/nix/nix.custom.conf`:

```ini
trusted-users = root <username>
substituters = https://our-binary-cache.example.com/nix https://cache.nixos.org
trusted-public-keys = cache.nixos.org-1:6NCHdD59X431o0gWypbMrAURkbJ16ZPMQFGspcDShjY=
# If our corporate cache signs with its own key (not passing through the original NixOS
# signature), add that key here too — the infra team will provide it.
netrc-file = /Users/<username>/.config/nix/netrc
sandbox = false
```

| Setting | Why |
|---|---|
| `trusted-users` | Allows our user (not just root) to use binary caches |
| `substituters` | Corporate cache is checked first; `cache.nixos.org` is listed as fallback |
| `trusted-public-keys` | Trusts the cache.nixos.org signing key; most pull-through caches pass the original NixOS signature through, so this key covers them — but if ours re-signs with its own key, we add that key here too |
| `netrc-file` | Path to credentials for authenticating with the corporate cache |
| `sandbox = false` | Allows builds to access the system network and certificates. On Linux this disables Nix's build isolation — we should discuss the trade-off with our security team |

## Add credentials for the corporate cache

We create `~/.config/nix/netrc` so the Nix daemon can authenticate:

```
machine our-binary-cache.example.com
login <username>
password <ACCESS_TOKEN>
```

The infra or platform team provides the hostname and token. This file must never be committed to git.

## Point uv at the corporate PyPI proxy

We create `uv.toml` in the project root:

```toml
[[index]]
name = "company-pypi"
url = "https://our-binary-cache.example.com/pypi/simple"
default = true
```

> `default = true` replaces PyPI as the fallback index — it does not add the index at the top of the priority list. If we want our corporate proxy to be the sole source, we don't define any other non-explicit indexes.

We pass credentials via environment variables in `devbox.json`, referencing variables already set in our shell. uv derives the variable name by uppercasing the index name and replacing non-alphanumeric characters with underscores (`company-pypi` → `COMPANY_PYPI`):

```json
"env": {
  "UV_INDEX_COMPANY_PYPI_USERNAME": "$PYPI_USERNAME",
  "UV_INDEX_COMPANY_PYPI_PASSWORD": "$PYPI_ACCESS_TOKEN"
}
```

## Let uv manage Python — not Nix

On macOS, installing `python@3` via Nix involves a patching step that can trigger a source build when certain packages are missing from the corporate cache. The cleaner approach is to leave Python out of `devbox.json` and let `uv` handle it instead:

```json
// Avoid this on a corporate machine — python@3 may trigger a source build
"packages": ["python@3.13", "uv@latest", "ruff@0.9.2", "postgresql@16"]

// Prefer this — uv, ruff, postgresql all ship as pre-built binaries
"packages": ["uv@latest", "ruff@0.9.2", "postgresql@16"]
```

With `requires-python = ">=3.13"` in `pyproject.toml`, `uv sync` (running via `init_hook`) downloads Python 3.13 through the corporate PyPI proxy automatically — no Nix build step, no source compilation. (We explained how uv manages Python in [part 3](./08_devbox-in-practice.md#uv-vs-pip).)


# The Corporate Setup End-to-End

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


# Wrapping Up the Series

Across these four posts, we went from "works on my machine" to a fully reproducible environment that runs the same everywhere:

1. **[Core concepts](./06_getting-started-with-devbox.md)** — isolated shells, pinned versions, env, init hooks, scripts, and services
2. **[Under the hood](./07_devbox-under-the-hood-nix.md)** — Nix, content hashes, and the binary cache
3. **[In practice](./08_devbox-in-practice.md)** — the modern Python stack, CI/CD, and Docker
4. **Corporate networks** — artifact managers, binary caches, and PyPI proxies

When a colleague clones our repo and runs `devbox shell`, they get **byte-for-byte identical tools** — at home, in CI, or behind a corporate firewall. That's the devbox promise.
