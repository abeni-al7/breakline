---
name: Breakline
description: An OpenAPI change drawn as a machinist's inspection report, with a machine-tool charcoal header, a surface-plate grey bench, report paper with a fine drawing grid, and go/no-go plug gauges where gauge red marks the clients that break and tolerance ochre marks the ones that may.
colors:
  shell: "#26292b"
  shell-2: "#3a3e41"
  shell-tint: "#e3e6e6"
  on-shell: "#eef0ef"
  on-shell-2: "#b8bdbd"
  red: "#c0392b"
  red-ink: "#9e2a1f"
  ochre: "#a86b12"
  ochre-ink: "#855307"
  ground: "#dcdcd8"
  sheet: "#fbfbf9"
  sheet-2: "#f0f0ec"
  paper: "#fcfcfa"
  grid: "#ecece6"
  rule: "#c5c6c0"
  rule-2: "#dfe0da"
  ink: "#17191a"
  ink-2: "#474b4d"
  ink-3: "#64696b"
typography:
  display:
    fontFamily: "'Instrument Sans', system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 1.1rem + 1vw, 2.125rem)"
    fontWeight: 700
    lineHeight: 1.15
  wordmark:
    fontFamily: "'Instrument Sans', system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.5
  headline:
    fontFamily: "'Instrument Sans', system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "'Instrument Sans', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  body-sm:
    fontFamily: "'Instrument Sans', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  button:
    fontFamily: "'Instrument Sans', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    lineHeight: 1
  label:
    fontFamily: "'Instrument Sans', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  tag:
    fontFamily: "'Instrument Sans', system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    lineHeight: 1.5
  data:
    fontFamily: "'Chivo Mono', ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.6
  data-small:
    fontFamily: "'Chivo Mono', ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  none: "0"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
components:
  header-band:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.on-shell}"
    padding: "8px 24px"
    height: "56px"
  button-bar:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.on-shell}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "44px"
  button-bar-hover:
    backgroundColor: "{colors.shell-2}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "44px"
  button-ink-hover:
    backgroundColor: "{colors.shell}"
  button-quiet:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "44px"
  button-quiet-hover:
    backgroundColor: "{colors.sheet-2}"
  menu:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "4px 0"
    width: "380px"
  menu-item-hover:
    backgroundColor: "{colors.shell-tint}"
    textColor: "{colors.ink}"
    padding: "12px 16px"
  input-code:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.data}"
    rounded: "{rounded.none}"
    padding: "12px"
    height: "300px"
  input-text:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0 12px"
    height: "44px"
  panel:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
  panel-title:
    backgroundColor: "{colors.sheet-2}"
    textColor: "{colors.ink}"
    typography: "{typography.headline}"
    padding: "12px 24px"
  tab:
    backgroundColor: "{colors.sheet-2}"
    textColor: "{colors.ink-2}"
    height: "44px"
  tab-on:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
  verdict:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.display}"
    rounded: "{rounded.none}"
    padding: "24px"
  bump-stub:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink-2}"
    padding: "12px 24px"
  chart-paper:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
  chart-row:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.data}"
    padding: "0 12px"
    height: "48px"
  chart-row-open:
    backgroundColor: "{colors.shell-tint}"
    textColor: "{colors.ink}"
  gauge-word-nogo:
    textColor: "{colors.red-ink}"
    typography: "{typography.body}"
  gauge-word-check:
    textColor: "{colors.ochre-ink}"
    typography: "{typography.body}"
  gauge-word-go:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
  gauge-word-none:
    textColor: "{colors.ink-3}"
    typography: "{typography.body}"
  grade-breaking:
    backgroundColor: "{colors.red}"
    textColor: "{colors.paper}"
    typography: "{typography.tag}"
    rounded: "{rounded.none}"
    padding: "0 8px"
  grade-risky:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ochre-ink}"
    typography: "{typography.tag}"
    rounded: "{rounded.none}"
    padding: "0 8px"
  grade-safe:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.tag}"
    rounded: "{rounded.none}"
    padding: "0 8px"
---

# Design System: Breakline

## Overview

**Creative North Star: "The Inspection Bench"**

Breakline reads an API change the way a machinist reads a new drawing: the API is the hole, every client is a shaft already cut to the old drawing, and the question is whether the parts already made still go. The page is an inspection bench. A machine-tool charcoal band runs across the top; below it lies surface-plate grey, and on that sit white report sheets with 1px rules. The working instrument is the inspection chart: a table on report paper ruled with a fine 12px drawing grid, one row per changed operation with its method and path as the part number, and two plug gauges per row, one for clients sending requests and one for clients reading responses.

The world is steel, paper and ink. Words are set in Instrument Sans, a plain contemporary grotesque; everything copied from the documents (methods, paths, fields, line numbers, versions, counts, the bump) is Chivo Mono, so it reads as stamped on the part. The interface is dense and operational, recomputing as the reviewer types, and it refuses the category default for diffs: a red and green line-by-line text diff. Nothing in Breakline is green.

Colour is a two-owner vocabulary. Gauge red belongs to breaking changes, the lit NO GO end where old clients stop. Tolerance ochre belongs to "may break", the band inside the gauge handle. Safe and go are plain ink. Everything else is ink on paper, sheet and steel, and every coloured state also says its word.

**Key Characteristics:**
- Charcoal header band; surface-plate grey ground; white sheet panels with 1px rules; square corners everywhere.
- The inspection chart: report paper with a 12px drawing grid, fixed 48px rows, a 2px ink rule under the column heads, two plug gauges per operation.
- Two owned colours (red for breaking, ochre for may break), each always beside a word.
- Two fonts with fixed roles: Instrument Sans for every sentence, Chivo Mono for everything taken from the documents.
- Rank carried by weight, 2px ink rules and the ink-bordered verdict, not by size.
- No shadows, no rounded corners, no shaded gradients, no green.

## Colors

Ink on paper and steel, with gauge red and tolerance ochre each owning one meaning.

### Primary
- **Machine-Tool Charcoal** (shell): the header band, the browser theme colour and favicon ground, the global focus outline, and the hover fill of ink buttons.
- **Charcoal, Lit** (shell-2): hover fill of the outlined buttons on the band.
- **Band Lettering** (on-shell): the wordmark and its gauge glyph, bar-button text, and the focus outline on the band.
- **Band Lettering, Dim** (on-shell-2): the tagline and the 1px outline of bar buttons.
- **Charcoal Tint** (shell-tint): text selection, the Examples menu item hover and focus, the open row of the inspection chart, and a change lit from an Explain citation.

### Secondary
- **Gauge Red** (red): breaking only. The filled NO GO pin of a gauge and the filled "Breaks clients" grade tag.
- **Gauge Red Ink** (red-ink): red as text: the "No go" word beside a gauge and the breaking count in the verdict.

### Tertiary
- **Tolerance Ochre** (ochre): may break only. The band at the NO GO end of a gauge handle.
- **Tolerance Ochre Ink** (ochre-ink): ochre as text and frame: the "Check" word beside a gauge, the may-break count in the verdict, and the outline and text of the "May break some" grade tag.

### Neutral
- **Surface-Plate Grey** (ground): page background and scrollbar track.
- **Sheet** (sheet): every panel, input, the Examples menu, and text on ink buttons.
- **Sheet, Shaded** (sheet-2): panel title strips, unselected tabs, quiet-button hover, the problems and error boxes, and the knurled handle of a plug gauge.
- **Report Paper** (paper): the inspection chart, the unlit pins of a gauge, and text on the red grade tag.
- **Drawing Grid** (grid): the 1px lines of the chart's 12px grid; nowhere else.
- **Rule** (rule): panel borders, title-strip rules, chart borders and row rules, the verdict's inner divider, tab dividers, and the strokes of an unchanged gauge.
- **Faint Rule** (rule-2): separators between changes and between verdict counts.
- **Ink** (ink): body text, ink buttons, the verdict border, the 2px rule under chart heads, the open row's 2px outline, gauge strokes and a lit GO pin, input focus borders, the selected tab's top rule, the safe grade outline, the problems and error frames.
- **Ink, Second** (ink-2): hints, intros, chart column heads, gauge counts, "Clients sending" and "Clients reading" labels, change details and line references, the bump stub text, unselected tab text, the footer.
- **Ink, Third** (ink-3): change numbers (C1), the title-strip count, input and quiet-button borders, the knurl strokes, the bump stub's dashed tear line, the "Unchanged" word.

### Named Rules
**The No-Go Red Rule.** Red means old clients break: the NO GO pin, the "No go" word, the "Breaks clients" tag and the breaking count. It is never an error colour, a highlight, a hover or a brand colour.

**The Tolerance Rule.** Ochre means some clients may break: the band in the gauge handle, the "Check" word, the "May break some" tag and the may-break count. Nothing else is ochre.

**The Word Beside It Rule.** No colour tells a state alone. Every gauge says "No go", "Check", "Go" or "Unchanged"; every change carries "Breaks clients", "May break some" or "Safe"; every verdict count has its label.

**The No Green Rule.** Safe and go are drawn in ink. Nothing in Breakline is green, and nothing reads as a text diff.

## Typography

**Body Font:** Instrument Sans (with system-ui, sans-serif), weights 400 and 700 loaded.
**Label/Mono Font:** Chivo Mono (with ui-monospace, monospace), weights 400 and 700 loaded.

**Character:** A plain, even grotesque for every sentence Breakline writes, bold for titles, actions and verdict words, against a wide engineering mono for everything lifted from the OpenAPI documents, so paths and line numbers always read as stamped on the part. Mono sits a step below the text around it. Numerals are tabular throughout.

### Hierarchy
- **Display** (700, clamp(1.5rem, 1.1rem + 1vw, 2.125rem), 1.15, balanced): the verdict sentence only.
- **Wordmark** (700, 1.375rem): "Breakline" beside its gauge glyph; the empty-state heading uses the same size.
- **Headline** (700, 1.1875rem, 1.3): panel titles; the verdict counts and the bump value use this size in bold mono.
- **Body** (400, 1rem, 1.5): running text; intros capped at 75ch, the verdict line at 48ch, footer at 90ch. Gauge words ("No go", "Check", "Go") are this size at 700; "Unchanged" stays 400.
- **Body Small** (400, 0.9375rem): hints, the example story, the problems list, citation summaries, footer.
- **Button** (700, 0.9375rem, 1): every button; tabs use 1rem.
- **Label** (400, 0.875rem): chart column heads (700), the side of a change, change locations, Examples menu descriptions. Operation headings in the changes list are bold mono at this size.
- **Tag** (700, 0.8125rem): grade tags.
- **Data** (mono 400, 0.8125rem, 1.6): the document textareas, chart part numbers (method in 700), gauge counts, line references, the changelog, inline code; the stacked chart's side labels are sans at this size.
- **Data Small** (mono 400, 0.75rem): the document's title and OpenAPI version beside a panel title, the declared versions under the bump, change numbers.

### Named Rules
**The Stamped On The Part Rule.** Anything taken from the documents or computed from them (a method, path, field, line number, version, bump or count) is Chivo Mono; every sentence Breakline writes is Instrument Sans.

**The Fixed Steps Rule.** Mono never scales fluidly; it sits on 0.75, 0.8125 and 0.875rem, and 1.1875rem for the verdict figures. Only the verdict sentence uses clamp().

## Layout

A sticky charcoal header band (min 56px, 8px by 24px padding, 24px gaps) holds the wordmark, the tagline and three outlined actions on the right: Examples (with a menu), Share and Explain, each with a 16px stroke icon. Below it the work area is a 4 to 8 grid capped at 1600px with 24px gutters and padding. Left: "In use now" and "Proposed", each a panel with a 300px mono textarea, a hint and its problems by line, then the example story, then the Share and Explain tabs. Right: the verdict band, the inspection chart, the changes, the changelog. Panels in a column stack 24px apart.

The verdict band splits 5 to 6: the sentence on the left; on the right the bump stub (label and bold mono bump on one line, declared versions in small mono below, closed by a 2px dashed tear line) above three counts in rows split by faint rules. The inspection chart sits inside its panel with 24px margins: a column for the operation and two gauge columns of clamp(240px, 19vw, 280px), a 40px head row and fixed 48px body rows, cells padded 0 12px. Selecting a row's part number opens it: the row takes a 2px ink outline and the charcoal tint, and the changes panel narrows to that operation with a "Show every operation" quiet button.

At 1180px and below the chart stacks: the part number takes its own line and the two gauges sit side by side beneath it, each labelled "Clients sending" or "Clients reading". At 900px and below the work area becomes one column with the reading first (verdict, chart, changes, changelog), then the two documents, the example story and the tabs. At 760px and below the header wraps with the three actions sharing one row, page padding drops to 12px and panel sides to 16px, and the verdict stacks the stub and counts under the sentence. At 480px and below each gauge drawing takes the full cell width with its word and count beneath.

Spacing steps are 4, 8, 12, 16, 24 and 32px (s-1 to s-6). Panel bodies use 16px top and 24px sides and bottom; title strips 12px by 24px; panel heads with an action 8px 12px 8px 24px; change rows 12px tall padding; the empty state 32px.

### Named Rules
**The One Row Height Rule.** Every operation in the chart takes the same 48px row and the same column rhythm, so the board reads down at a glance and a red NO GO end lines up with every other.

**The Claim And Proof Rule.** Every change pairs its claim with its proof: the field and reason, then the line in the version in use and the line in the proposed version, both in mono.

## Elevation & Depth

Flat. Depth is told by material and rule: surface-plate grey, white sheet, report paper with its grid, and the ink border of the verdict band. The single box-shadow in the system is an inset 3px ink rule on top of the selected tab, a rule rather than elevation. The Examples menu is a sheet with a 1px ink border and no shadow. The chart's drawing grid is drawn with hard-stop 1px lines (two linear-gradient layers at a 12px pitch); it is a printed grid, not a shade, and no surface carries a gradient fill.

### Named Rules
**The On The Bench Rule.** Nothing floats. A surface is promoted by material (paper on sheet on plate), a heavier ink rule or a shaded strip, never by shadow.

## Shapes

Square everywhere: panels, inputs, buttons, tabs, grade tags, the menu and every part of a gauge. Borders are 1px rules on panels and inputs, 1px ink on the verdict, the menu and the problems box, 2px ink under the chart's column heads and around an open row, and a 2px dashed tear line in third ink closing the bump stub. The plug gauge is drawn only in rectangles and straight diagonals: a long thin GO pin, a knurled handle with four parallel 1px diagonal knurl strokes, an ochre band at the handle's NO GO end, and a thicker NO GO pin, all stroked 1.5px in ink. The wordmark glyph and favicon draw the same gauge in three blocks: an outlined GO end, a solid handle, a solid NO GO end.

### Named Rules
**The Straight Angles Rule.** Gauge drawings use rectangles and straight lines only; no curves, no rounded ends, no arcs.

## Components

### Buttons
Square, bold, plain.
- **Shape:** square (0), 44px min height, 0 16px padding, 1px border, 8px gap to a 16px stroke icon.
- **Bar:** on the charcoal band, transparent with a dim-lettering outline; hover fills with lit charcoal; focus outline switches to band lettering. On phones the three share one row equally.
- **Ink:** the primary action in a panel (Make a link, Copy link, Explain these changes, Copy markdown). Ink fill, sheet text; hover turns charcoal.
- **Quiet:** secondary action (Show every operation). Third-ink outline; hover shades to sheet-2.
- **Link:** "choose one" in a hint is an underlined inline text button (3px offset).
- **Disabled:** 55% opacity, not-allowed cursor.
- **Motion:** background and border colour change over 160ms on the shared ease; nothing moves.

### Tabs
Share and Explain sit as two full-width 44px tabs split by a 1px rule. Unselected tabs are shaded sheet in second ink; the selected tab is sheet with ink text and a 3px inset ink rule on its top edge.

### Cards / Containers (panels)
- **Corner Style:** square.
- **Background:** sheet on the surface-plate ground.
- **Border:** 1px rule; ink on the verdict band.
- **Title strip:** headline type on sheet-2 with a 1px rule beneath; a count follows in third ink at regular weight, or the document's title and OpenAPI version in small mono second ink. A strip with an action puts it on the right.
- **Internal Padding:** 16px top, 24px sides and bottom (16px sides on phones).

### Inputs / Fields
- **Document textareas:** sheet, 1px third-ink border, 12px padding, data type, vertical resize, no wrap, 300px tall; a file can be dropped on the whole panel.
- **Text and mono inputs:** 44px tall, 1px third-ink border, 0 12px padding; the shared link is a read-only mono input that selects on focus.
- **Checkbox:** 18px, ink accent.
- **Focus:** border turns ink, no outline ring.
- **Problems / errors:** a list or line in a 1px ink box on sheet-2, each problem led by its mono line number. Errors are ink and bold, never red.

### Navigation
The header band is the only navigation: the wordmark home link with its gauge glyph, the tagline (hidden on phones), and the three bar buttons. Examples opens a menu up to 380px wide, a sheet with a 1px ink border; each item is a bold title over a second-ink one-line story, charcoal-tinted on hover and focus.

### The Inspection Chart (signature)
A panel titled "Inspection" with a one-line key ("No go: old clients stop. Check: some may. Go: they still fit."). The table sits on report paper with the 12px drawing grid inside a 1px rule frame. Column heads (Operation, Clients sending, Clients reading) sit on a 2px ink rule. Each row's part number is a full-width button in mono: the method bold, the path regular, underlined on hover, bold when open. Each gauge cell draws a plug gauge (up to 96px wide), then its word in bold sans, then its count in mono second ink. The reading lights the drawing: **No go** fills the NO GO pin gauge red with the word in red ink and the count as "2 of 3"; **Check** fills the handle's band ochre with the word in ochre ink; **Go** fills the GO pin with ink and gives the plain count; **Unchanged** draws the whole gauge in faint rule strokes with the word in third ink at regular weight. Screen readers hear the side and a full sentence for each cell; the drawing itself is hidden from them.

### Verdict band
The sentence in display type with a 48ch second-ink line under it, beside the bump stub and the counts. The stub reads "Version bump needed" with the bump (patch, minor, major) in bold mono at headline size, then the declared versions from both documents in small mono. The counts (Breaking changes, May break some clients, Safe changes) lead with a bold mono figure; a non-zero breaking figure is red ink and a non-zero may-break figure is ochre ink.

### Grade tag
A square tag, 1px border, 0.8125rem bold, 0 8px padding. "Breaks clients" is filled gauge red with paper text; "May break some" is outlined and lettered in ochre ink; "Safe" is outlined in ink. Each change reads: a third-ink mono number (C1), the tag, the side ("Clients sending", "Clients reading" or "The operation"), a bold title with fields in mono, the detail in second ink, and its location with "in use, line N" and "proposed, line N". A change cited from Explain lights in charcoal tint.

### Changelog
A panel with a Copy markdown ink button in its head and the generated markdown below as preformatted mono at data size, wrapping.

## Do's and Don'ts

### Do:
- **Do** keep gauge red for breaking changes and tolerance ochre for may-break changes; ink for everything else.
- **Do** print every state as a word beside its colour: "No go", "Check", "Go", "Unchanged", "Breaks clients", "May break some", "Safe".
- **Do** set every value from the documents (methods, paths, fields, line numbers, versions, the bump, counts) in Chivo Mono at its fixed steps, and every sentence in Instrument Sans.
- **Do** give every chart row the same 48px height and keep the two sides of the wire in their own gauge columns.
- **Do** pair each change with its line in both files.
- **Do** keep the drawing grid on the inspection chart's paper only.

### Don't:
- **Don't** draw a red and green line diff, or use green anywhere.
- **Don't** add shadows, shaded gradients or rounded corners to panels, buttons, tabs, tags, inputs or gauges.
- **Don't** draw curves in a gauge; rectangles and straight diagonals only.
- **Don't** use red for form errors or the problems list; errors are ink in a bordered box.
- **Don't** use red or ochre as accents, highlights, hover states or brand colour.
- **Don't** scale the mono face fluidly or set either face at weights the build does not load (400 and 700 only).
