# Architecture

Breakline is a TypeScript library with two front ends: a static web app and a command-line tool. There is no server. The comparison runs wherever the library runs.

```
core/src
  spec.ts      read YAML or JSON, check the OpenAPI version, keep a map from paths to line numbers, follow local $refs
  schema.ts    compare two schemas for one side of the wire (request or response)
  diff.ts      match operations, then compare security, parameters, request bodies and responses
  report.ts    count by grade, pick the verdict and version bump, write text and Markdown
  share.ts     pack both documents into a URL fragment and unpack them, with limits
  examples.ts  three made-up API pairs
  cli.ts       breakline diff
web/src
  App.tsx              state: the two documents, the open operation, the share/explain tab
  components/Chart.tsx the inspection chart: one row per operation, a gauge per side
  components/Changes.tsx, Verdict.tsx, Inputs.tsx, Panels.tsx
  lib/view.ts          rows and gauge states from a report
  lib/explain.ts       the Gemini prompt and its citation check
```

## How a comparison runs

1. `readSpec` parses each document with the `yaml` package, which keeps source positions. Problems (broken YAML, Swagger 2.0, no `paths`) are returned with line numbers instead of thrown. A path inside the document, such as `paths./orders.post.requestBody`, can be turned back into a line, which is how every change knows where it is in both files.
2. `diffSpecs` lists the operations in both documents. An operation's key is its method and its path with every parameter name replaced by `{}`, so `/orders/{id}` and `/orders/{orderId}` are the same operation (ADR 2).
3. For each matched operation it compares security, parameters, the request body and the responses. Parameters and bodies are compared as the request side, responses as the response side.
4. `compareSchemas` walks both schemas together. It resolves local `$ref`s, merges `allOf`, folds 3.0 `nullable` into the 3.1 type list, and applies each rule in the direction its side needs (ADR 1). A `$ref` pair already being compared higher up the same path ends the walk, so recursive schemas finish (ADR 3).
5. `compare` counts the changes by grade and picks the bump: major when anything breaks, minor when something is added or may break, patch when every change is safe and adds nothing (a looser limit, a deprecation), none when nothing changed. Descriptions and examples are not compared.

## Limits and failure modes

- Each document is capped at 1 MB before parsing. The walk is capped at depth 40.
- A `$ref` that does not resolve, or points outside the document, is skipped silently rather than reported as a removal. A wrong document should not produce a page of false breaking changes.
- Share links over about 12,000 characters are refused with a message, because chat tools and browsers cut longer ones. On opening, the unpacked data is capped at 2 MB and must have the expected shape, or the page says the link could not be read.
- Explain sends only the numbered list of changes. Gemini's answer is shown as text, and every `C` number it cites is checked against the list; any that do not exist are pointed out.

## Security

The site serves a strict Content Security Policy (`vercel.json`): scripts, styles and fonts from the site only, and network requests only to the site and Google's Gemini endpoint. The documents are never sent anywhere unless the user shares a link (the data stays in the fragment) or asks for an explanation (only the change list goes, with the user's own key). The key is kept in session storage unless the user ticks "remember".
