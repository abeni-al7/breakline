# Breakline

See which clients an API change breaks.

Paste the OpenAPI document clients use now and the one you want to ship. Breakline compares them the way a client experiences them, which is different on each side of the wire.

Clients **send** requests. They break when the API gets stricter about what it accepts: a new required field or parameter, a tighter `maxLength` or `maximum`, a removed enum value, a parameter that moved from query to header, a new security requirement.

Clients **read** responses. They break when the API gets looser about what it returns: a field that can now be null or missing, a removed field, a type that widened from integer to number, a removed success status. A new enum value in a response is marked "may break", because clients that switch over every known value fail on it and the rest do not.

The same edit can be harmless on one side and breaking on the other, so every change is graded on its own side: breaks clients, may break some, or safe. Each change points at its line in both documents. Breakline then suggests the version bump (major, minor, patch) and writes a changelog in Markdown.

The page is drawn as a machinist's inspection report. Each changed operation is a part on the chart with two plug gauges, one for clients sending and one for clients reading. A gauge reads "No go" (old clients stop), "Check" (some may) or "Go" (they still fit).

**Live:** https://breakline-api.vercel.app (open an example, or paste your own; nothing leaves the tab)

![Breakline on an orders API](docs/media/breakline-demo.gif)

## Examples

| API | What Breakline finds |
| --- | --- |
| An orders API, version 2 | `customer_id` became required in `POST /orders`, so old clients that leave it out are rejected. `status` gained `on_hold`, which is safe to send but may break clients reading orders. `total` can now be null and `currency` is gone from every response. `POST /orders` returns 201 instead of 200. `DELETE /orders/{id}` was removed. `GET /orders/{id}` only renamed its path parameter, which no client can see. Suggested bump: major. |
| A profiles API, additions only | New optional fields in requests and responses, a looser length limit on a field clients send, and a new endpoint. Nothing breaks. Suggested bump: minor. |
| A catalog with a recursive schema | Category IDs switch from integers to strings in a tree that refers to itself. Breakline reports the change once at the top instead of once per level, and also catches the dropped `slug`. |

## Use it

In the browser, paste or drop two documents (YAML or JSON, OpenAPI 3.0 or 3.1, up to 1 MB each), or open an example. Select an operation on the chart to see only its changes. Share makes a link with both documents compressed into the part after `#`, which browsers never send to a server. Explain asks Gemini with your own key and sends the list of changes, never the documents.

In CI:

```sh
npx breakline diff main/openapi.yaml openapi.yaml --fail-on breaking
npx breakline diff old.json new.json --format markdown > CHANGELOG-api.md
```

`--fail-on` is `breaking` (the default), `risky` or `never`. `--format` is `text`, `markdown` or `json`. The exit code is 1 when the chosen level is found and 2 when a document cannot be read.

## What it does not do

- It follows `$ref`s inside the same document. References to other files or URLs are skipped, so changes behind them are not seen.
- It compares schemas structurally. It does not know that a renamed field kept its meaning, or that a server already rejected a value the old schema allowed.
- `oneOf` and `anyOf` are compared by count, not branch by branch.
- Swagger 2.0 is not supported; convert it to OpenAPI 3 first.

## Run it locally

```sh
npm install
npm run dev -w web        # http://localhost:5240
npm test -w core && npm test -w web
```

## Docs

- [Spec](docs/SPEC.md)
- [Architecture](docs/ARCHITECTURE.md)
- Decisions: [1. Grade by side of the wire](docs/adr/0001-grade-by-side.md), [2. Match operations by shape](docs/adr/0002-match-operations-by-shape.md), [3. Stop at recursion](docs/adr/0003-stop-at-recursion.md), [4. No server](docs/adr/0004-no-server.md)
