# Documentation

Setup and a quick overview live in the [root README](../README.md). This folder holds the deeper docs.

## Backend

| Document | What it covers |
|----------|----------------|
| [Architecture](backend/architecture.md) | Folder layout, request lifecycle, authentication, data models, configuration |
| [API reference](backend/api.md) | Every endpoint: method, path, who can call it |
| [Known issues](backend/known-issues.md) | Bugs and security gaps found while documenting — fix and remove entries as you go |

## Frontend

| Document | What it covers |
|----------|----------------|
| [Architecture](frontend/architecture.md) | Running it, folder layout, pages, Redux store, API layer, auth flow, styling |
| [Known issues](frontend/known-issues.md) | Bugs and cleanup found while documenting |

## Keeping docs up to date

- Change the docs **in the same PR** as the code they describe.
- Adding or changing an endpoint → update [api.md](backend/api.md).
- Adding a model or environment variable → update [architecture.md](backend/architecture.md) and [.env.example](../.env.example).
- Adding a page, slice or API service on the frontend → update [frontend/architecture.md](frontend/architecture.md).
