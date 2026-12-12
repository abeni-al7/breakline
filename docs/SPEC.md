# Breakline: spec

## Problem

An API change that looks harmless in review breaks clients in production: a request field becomes required, an enum gains a value that a mobile app's exhaustive switch does not handle, a response field becomes nullable, a 200 becomes a 201. Diff tools show that the YAML changed; they do not say who breaks. The rule that decides it is asymmetric and easy to get backwards: what clients send may only get looser, what clients read may only get tighter.

## Users

Backend engineers changing an API, reviewers of pull requests that touch an OpenAPI file, and platform teams that own API versioning. They read OpenAPI; they do not hold the compatibility rules in their head for every keyword.

## What it does

1. Reads two OpenAPI 3.0 or 3.1 documents (YAML or JSON): the version clients use now and the proposed one. Resolves local `$ref`s, including recursive ones, and merges `allOf`.
2. Compares every operation (path and method, matched across renamed path parameters) on both sides of the wire:
   - **What clients send**: parameters and request bodies. Breaking: a new required field or parameter, a type changed, an enum value removed, a limit tightened (maxLength, maximum, pattern added), a field removed when `additionalProperties: false`, a content type removed, a parameter moved.
   - **What clients read**: responses. Breaking: a field removed, a type changed, a field that was required becomes optional or nullable, an enum value added (clients with exhaustive switches), a status code or content type removed.
   - Whole operations: removed, or a security requirement added.
3. Grades each change: breaks clients, may break some clients, or safe; and says which clients (old clients sending, old clients reading), with the JSON path and the line in both files.
4. Suggests the version bump (major, minor or patch) and writes a changelog in markdown grouped by endpoint.
5. Shares by link (both documents compressed into the URL fragment). Explains with Gemini on the user's own key; only the list of changes is sent, never the documents.

## Out of scope

Remote `$ref`s, callbacks and webhooks, Swagger 2.0, running requests.

## Success

On the example orders API, the reviewer sees within a minute that `customer_id` became required in `POST /orders` (old clients sending break), that `status` gained `on_hold` (old clients reading may break), and that `GET /orders/{id}` renamed its path parameter only (safe), with the suggested version bump of major.
