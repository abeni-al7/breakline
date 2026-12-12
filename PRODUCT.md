# Product

<!-- impeccable:product-schema 1 -->

> Inferred from the owner's brief ("use the default choices"; the owner is away and asked for the work to continue without them); no interview was run. Facts marked (inferred) are open to correction.

## Platform

web

## Stack

delegated: a TypeScript core package (OpenAPI 3.0/3.1 reader with line numbers, $ref and allOf resolution, schema comparison by side of the wire, operation matching, version bump and changelog) that runs in the browser, in a Node CLI and in tests. React + Vite frontend, static, no backend: a shared link carries both documents compressed in the URL fragment. Gemini is called from the browser with the user's own key.

## Users

Backend engineers changing an API, reviewers of pull requests that touch an OpenAPI file, platform teams that own versioning. They read OpenAPI fluently; they do not hold every compatibility rule in their head, and they get the request/response asymmetry backwards under deadline. (inferred)

## Product Purpose

Breakline compares the API clients use now with the proposed one and says, change by change, who breaks: clients sending requests (a new required field, a tighter limit, a removed enum value) or clients reading responses (a removed or nullable field, a new enum value, a removed status). It points at the line in both files, grades each change as breaking, may break, or safe, suggests the version bump and writes the changelog. Success: a reviewer knows in a minute whether the change can ship as a minor release and which clients to warn.

## Positioning

YAML diffs show what text changed. Breakline shows which clients break, on which side of the wire, and why.

## Operating Context

A browser tab beside a pull request that edits `openapi.yaml`. Both versions are pasted or dropped. A shared link goes into the review; the documents travel in the link's fragment and never reach a server. In CI the same check runs as `breakline diff main.yaml branch.yaml --fail-on breaking`.

## Capabilities and Constraints

- Local `$ref`s only; remote refs are ignored and say so.
- OpenAPI 3.0 and 3.1, YAML or JSON, up to 1 MB each.
- Documents never leave the tab unless shared (URL fragment) or explained (the list of changes only).
- Built-in examples are made-up APIs.
- AI is optional and uses the user's own Gemini key.

## Evidence on Hand

No users or testimonials. Behaviour is fixed by tests: a tighter maxLength breaks requests and is harmless in responses; a looser one is the reverse; a new enum value is safe to send and risky to read; integer-to-number is safe for requests and breaking for responses; 3.0 nullable equals a 3.1 null type; a renamed path parameter is safe; a recursive schema is compared once; a document against itself has no changes.

## Product Principles

1. Say who breaks, not just what changed.
2. Keep the two sides of the wire apart.
3. Point at the line in both files.
4. Nothing leaves the tab unless the user asks.

## Accessibility & Inclusion

WCAG 2.2 AA. Breaking, may break and safe are told by words, never colour alone. Reduced motion respected. Keyboard reachable throughout.
