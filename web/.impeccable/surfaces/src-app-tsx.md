---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Breakline web app

Scope: the single page at web/src/App.tsx. Mode: Operate. Audience: backend engineers changing an API, reviewers of OpenAPI pull requests, platform teams owning versioning. Job: see which clients a change breaks, on which side of the wire, at which line, and the version bump and changelog. Content: the two documents, the verdict and bump, the inspection chart (every changed operation with its sending and reading gauges), the changes grouped by operation with lines in both files, the changelog, share and explain. Constraints: documents never leave the tab unless shared (URL fragment) or explained (the list of changes only).

Owner away ("continue without stopping"); direction taken from the roll unattended, no decision page served.

## Direction contract

THESIS: An API contract is a fit between two machined parts. The API is the hole, clients are shafts cut to the old drawing. A change is a new drawing, and the question is the machinist's: does every part already made still go? On the sending side, a tighter hole (a new required field, a smaller limit) stops shafts that used to go. On the reading side, the API hands parts out, and a looser part (a nullable field, a new enum value) no longer fits the client's socket. Breakline draws the change as an inspection report with go/no-go gauges: each operation is a part number, each side of the wire a gauge, the red no-go end lit where old clients stop. Refuses the category default: a GitHub-style red/green line diff.

OWN-WORLD: The inspection bench. Surface-plate grey ground (#dcdcd8 family); inspection report paper (#fcfcfa) with a fine 1px drawing grid in the gauge chart only; the shell in machine-tool charcoal (#26292b) with pale lettering. Gauge red (#c0392b, text #9e2a1f) belongs only to breaking changes (the no-go end). Tolerance ochre (#a86b12, text #855307) belongs only to "may break". Safe and go are plain ink with an engraved outline; no green. Instrument Sans for words; Chivo Mono for paths, fields, line numbers and anything copied from the documents. Square corners, 1px rules, 2px ink for gauges, no shadows, no gradients.

STORY: The reviewer pastes both documents (or opens an example), reads the verdict and the suggested bump, scans the inspection chart for red no-go ends by operation and side, opens an operation's changes to see each with its field, reason and lines in both files, copies the changelog, and shares a link or asks for an explanation.

FIRST VIEWPORT: Charcoal header band: wordmark, Examples, Share, Explain. Left 5 of 12: two document panels, "In use now" and "Proposed" (mono textareas), problems by line. Right 7: verdict band (verdict, bump, counts by grade), then the inspection chart (signature), then changes, then the changelog.

FORM: Machinist's limits-and-fits chart with go/no-go gauges, candidate 7 of 7, seed:11afadc5f6a87540. Signature move: the inspection chart. A table on drawing-grid paper: one row per changed operation (method and path in mono as the part number), two gauge columns, "Clients sending" and "Clients reading". Each cell draws a plug gauge: a bar with a GO end and a NO GO end; the NO GO end fills gauge red when old clients break on that side, a tolerance-ochre band marks "may break", an untouched gauge reads "Go"; the count sits beside it in the same type size. Selecting a row opens its changes below the chart. Raises: one fixed row height and a column rhythm that reads down the board at a glance (from the split-flap board's platform columns); one item owning focus when selected while the rest stay legible (from the vertical feed, taken only as the single open row); every claim paired with the detail that proves it, the line in both files (from the monochrome product page's claim-and-proof pairing); contours rule the truth: the gauge drawing is the data, never decoration (from the orienteering map); the version bump as a numbered stub (from the boarding pass's sequence number); disciplined angles only, no curves in gauge drawings (from the transit diagram). All six challengers declined.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
