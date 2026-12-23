---
name: VoyaGo
description: Intercity ride sharing in India, lettered like the tailboard of a highway lorry.
colors:
  enamel: "#1b2c6b"
  enamel-deep: "#142154"
  enamel-soft: "#2a3d82"
  marigold: "#f2a516"
  marigold-deep: "#d18a05"
  vermilion: "#c3301f"
  vermilion-deep: "#a3261c"
  chalk: "#f5f1e8"
  chalk-deep: "#e8e1d2"
  tar: "#111317"
  tar-soft: "#3a3d45"
  white: "#ffffff"
typography:
  letter-xl:
    fontFamily: "Teko, Arial Narrow, sans-serif"
    fontSize: "clamp(3.75rem, 10vw, 8.5rem)"
    fontWeight: 600
    lineHeight: 0.82
    letterSpacing: "0"
  letter-lg:
    fontFamily: "Teko, Arial Narrow, sans-serif"
    fontSize: "3.5rem"
    fontWeight: 600
    lineHeight: 0.9
    letterSpacing: "0.01em"
  letter-md:
    fontFamily: "Teko, Arial Narrow, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 0.95
    letterSpacing: "0.02em"
  letter-sm:
    fontFamily: "Teko, Arial Narrow, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.08em"
  letter-xs:
    fontFamily: "Teko, Arial Narrow, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.12em"
  body:
    fontFamily: "Hind, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  body-lead:
    fontFamily: "Hind, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.55
  figures:
    fontFamily: "Hind, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.2
    fontFeature: "\"tnum\", \"lnum\""
rounded:
  none: "0px"
spacing:
  gutter-mobile: "20px"
  gutter-desktop: "40px"
  panel: "24px"
  section: "96px"
  section-lg: "128px"
  board: "84rem"
components:
  button-vermilion:
    backgroundColor: "{colors.vermilion}"
    textColor: "{colors.chalk}"
    typography: "{typography.letter-sm}"
    rounded: "{rounded.none}"
    padding: "12px 24px 8px"
  button-vermilion-hover:
    backgroundColor: "{colors.vermilion-deep}"
  button-marigold:
    backgroundColor: "{colors.marigold}"
    textColor: "{colors.tar}"
    typography: "{typography.letter-sm}"
    rounded: "{rounded.none}"
    padding: "12px 24px 8px"
  button-marigold-hover:
    backgroundColor: "{colors.marigold-deep}"
  button-enamel:
    backgroundColor: "{colors.enamel}"
    textColor: "{colors.chalk}"
    typography: "{typography.letter-sm}"
    rounded: "{rounded.none}"
    padding: "12px 24px 8px"
  button-enamel-hover:
    backgroundColor: "{colors.enamel-deep}"
  button-chalk:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.tar}"
    typography: "{typography.letter-sm}"
    rounded: "{rounded.none}"
    padding: "12px 24px 8px"
  button-chalk-hover:
    backgroundColor: "{colors.white}"
  button-outline-tar-hover:
    backgroundColor: "{colors.tar}"
    textColor: "{colors.chalk}"
  button-outline-chalk-hover:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.enamel}"
  field-box:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.tar}"
    rounded: "{rounded.none}"
    padding: "8px 16px 12px"
  field-box-focus:
    backgroundColor: "{colors.white}"
  panel:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.tar}"
    rounded: "{rounded.none}"
    padding: "{spacing.panel}"
  plate:
    backgroundColor: "{colors.marigold}"
    textColor: "{colors.tar}"
    rounded: "{rounded.none}"
    padding: "4px 12px 4px 4px"
  status-open:
    backgroundColor: "{colors.marigold}"
    textColor: "{colors.tar}"
    typography: "{typography.letter-xs}"
    padding: "4px 8px 2px"
  status-filling:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.tar}"
    typography: "{typography.letter-xs}"
    padding: "4px 8px 2px"
  status-full:
    backgroundColor: "{colors.tar}"
    textColor: "{colors.chalk}"
    typography: "{typography.letter-xs}"
    padding: "4px 8px 2px"
  status-cancelled:
    backgroundColor: "{colors.vermilion}"
    textColor: "{colors.chalk}"
    typography: "{typography.letter-xs}"
    padding: "4px 8px 2px"
  admin-rail:
    backgroundColor: "{colors.tar}"
    textColor: "{colors.chalk}"
    width: "15rem"
---

# Design System: VoyaGo

## Overview

**Creative North Star: "The Lorry Tailboard"**

VoyaGo is lettered like the back of an Indian highway lorry, where a vehicle declares who it is, where it goes and that it is permitted. Trust is painted on plainly: enamel-blue boards, signwriter capitals, marigold and vermilion accents, and red-and-white reflector tape around the boards that matter. Every surface is a flat painted slab with a hard tar outline and square corners. There is no gradient, no glass and no soft shadow anywhere in the build.

Hierarchy comes from the size of the lettering, not from extra colours. Four enamel paints and tar ink are the whole palette. Statuses are words painted on small plates from a fixed ladder, so meaning never depends on colour alone. The VoyaGo mark appears as a marigold registration plate in the nav, and the small "Painted by VoyaGo" signature closes a board.

The world rejects the category default: a white travel SaaS page with a blue search card floating over a road photo. It also rejects playful and corporate looks.

**Key Characteristics:**
- Four paints plus tar, nothing else.
- Teko capitals for every heading, label and button. Hind for reading text and figures.
- Flat slabs with 3px tar outlines and square corners. Hover changes the fill.
- Reflector tape frames a major board once per frame.
- Statuses are lettered words on painted plates.
- Motion is the signwriter's brush: a left-to-right wipe, visible by default.

## Colors

A lorry painter's tin set: one deep body blue, two warm accents and a chalk ground, inked in tar.

### Primary
- **Lorry-body Enamel** (#1b2c6b): the tailboard itself. Hero and auth boards, the nav bar, the wizard header, the footer, section headings on chalk, and the enamel button. Enamel Deep (#142154) is its hover; Enamel Soft (#2a3d82) is reserved for lighter enamel fills.

### Secondary
- **Marigold** (#f2a516): the plate and the highlight. The nav registration plate, the second line of the hero headline, active nav and wizard steps, the drivers' section board, the `open`/`verified`/`active` status plates, the focus ring and text selection. Marigold Deep (#d18a05) is its hover.

### Tertiary
- **Vermilion** (#c3301f): the action and the warning. The primary call to action (FIND A RIDE), field labels (in Vermilion Deep, #a3261c), error lines, the input caret, the `cancelled`/`rejected`/`blocked` plates, and the red half of reflector tape.

### Neutral
- **Chalk** (#f5f1e8): the page ground, panels, fields and dialogs. Chalk Deep (#e8e1d2) sits under the scrollbar track.
- **Tar** (#111317): all ink, every outline, the `full` plate, the admin rail, and the gutter around framed boards. Tar Soft (#3a3d45) is the only softened ink.
- **White** (#ffffff): appears only as the hover or focus fill of a chalk button or field.

### Named Rules
**The Four Paints Rule.** Enamel, marigold, vermilion and chalk, inked in tar. Nothing else is added: no grey scale, no tints as new colours, no gradients.

**The Faint Ink Rule.** Secondary text is tar or chalk at 70% opacity or higher (tar/70, tar/75, tar/80, chalk/80, chalk/85). Placeholders sit at tar/62 inside a field and are never the only label.

## Typography

**Display Font:** Teko (with Arial Narrow, sans-serif), self-hosted, always at weight 600 and uppercase through the `.letter` class. Condensed signwriter capitals.
**Body Font:** Hind (with system-ui, sans-serif), self-hosted at 400 to 700. An Indian Type Foundry face for reading text, prices and times.

### Hierarchy
- **Letter XL** (600, clamp(3.75rem, 10vw, 8.5rem), line-height 0.82): the hero headline only, two lines.
- **Letter LG** (600, 3.5rem, 0.9, 0.01em): page and section headings. Pages step it up at desktop with one-off sizes (4rem, 4.5rem, 5rem) at similar tight leading.
- **Letter MD** (600, 2.25rem, 0.95, 0.02em): dialog titles, panel and card titles.
- **Letter SM** (600, 1.5rem, 1, 0.08em): nav links, medium buttons, lettered note lines.
- **Letter XS** (600, 1.125rem, 1, 0.12em): field labels, status plates, small buttons, the signature, wizard steps.
- **Body** (400, 1.0625rem, 1.55): reading text. Leads use 1.125rem to 1.25rem. Titles in running content use weight 600.
- **Figures** (600, tabular and lining numerals via `.figures`): times, prices and distances so columns line up.

**The Lettering Scale Rule.** Hierarchy comes from lettering size, not from adding a colour. A heading is enamel on chalk, chalk on enamel, or tar on marigold.

Headings balance their lines (`text-wrap: balance`); paragraphs, list items and definitions use `text-wrap: pretty`.

## Layout

Content sits on a board up to 84rem wide, centred, with 20px side gutters on phones and 40px from the `md` breakpoint (768px). Sections breathe at 96px vertical padding, 128px for the landing safety section. Panels pad 20px to 32px. Gaps follow a 4px rhythm, mostly 8px, 12px, 16px, 32px and 40px. Reading measures are capped (max-w-md to max-w-2xl, max-w-prose in the FAQ).

Major boards are framed in reflector tape inside an 8px tar gutter (16px from `md`). Two-column splits (hero copy and form on auth; safety heading and road) collapse to one column below `md`. The admin desk is a 15rem tar rail beside the page from `md`; below it, the rail becomes a horizontally scrolling tab row.

## Elevation & Depth

The system is flat. There are no shadows of any kind: depth comes from painted fills, 3px tar outlines, and the tar gutter around a framed board. Dialogs sit over a tar/60 backdrop with no lift.

**The Painted Slab Rule.** No `box-shadow`, soft or hard offset. A surface separates from its ground by fill and outline only, and hover changes the fill, never the elevation.

## Shapes

Every corner is square. Borders are 3px solid tar on panels, buttons, fields, tables, dialogs, toasts and the date picker; 2px on status plates, avatars and small insets. Rotated squares (marigold diamonds) mark bullet notes, route stops and the signature. A route line is a 3px enamel rule between diamond stops.

**Reflector tape** is a 135-degree vermilion-and-chalk stripe: a 14px `.tape` border-image frame on a major board, or a 10px `.tape-strip` band closing a bar (nav, wizard header, admin rail head, dialog top, footer).

**The One Tape Rule.** Reflector tape is used once per frame. A section strip is never stacked against a tape-framed board.

**The No Stripe Rule.** No side-stripe accents: no coloured left border on cards, alerts or list items. Emphasis is a fill or a lettered word.

## Components

### Buttons
A painted panel you can press. Teko capitals, 3px border, square corners, three sizes (small: letter-xs, 16px side padding; medium: letter-sm, 24px; large: 2.25rem, 36px), with top padding slightly larger than bottom to seat the capitals optically. Paints: vermilion (default action), marigold, enamel, chalk, outline-chalk (on enamel) and outline-tar (on chalk). Hover swaps to the deep paint or fills the outline; active nudges down 1px; disabled drops to 50% opacity with a not-allowed cursor. Transitions run 200ms on the brush ease. `PaintedLink` gives a router link the same paint.

### Fields
A lettered tailboard panel: vermilion-deep letter-xs label above a borderless input at 1.125rem, weight 500, inside a chalk box with a 3px tar outline. Focus within turns the box white; the caret is vermilion. Errors are a vermilion line below the box with `role="alert"`. Password fields carry a show/hide toggle at tar/70.

### Search board
Three chalk field boxes (From, To, Date) and a vermilion FIND A RIDE panel welded into one row on desktop, stacking on phones. Without a Maps key, place search falls back to the built-in list of Indian cities.

### Status plates
Lettered words from fixed ladders: rides `open`, `filling`, `full`, `cancelled`; IDs `pending`, `verified`, `rejected`, `unverified`; accounts `active`, `blocked`. Letter-xs on a 2px tar-outlined plate. The word carries the meaning; the paint repeats it.

### Navigation
An enamel bar, sticky at the top, closed by a tape strip. Where a tape-framed board comes straight after it (landing, publish, ride published, the auth boards), the nav is rendered with `tape={false}` so the tape never stacks. On the left, the registration plate: a marigold plate with a 3px tar border holding the logo in a chalk inset and VOYAGO lettered at 1.75rem. Links are letter-sm chalk, marigold when active or hovered. Signed in, it shows a small marigold Publish button and the avatar in a 3px chalk frame (default `public/avatar-default.svg`).

### Panels and cards
`.panel`: chalk fill, tar ink, 3px tar outline, 24px padding. Ride cards, route stops, the example ride plate and the auth form all use it.

### Dialog
Native `<dialog>` with focus trap, Escape and backdrop close. Chalk slab, 3px tar border, tape strip across the top, letter-md enamel title, outline-tar cancel (focused first) and vermilion confirm.

### Data table (admin)
Sortable, searchable and paginated. A 3px tar search box with a tar/70 icon, lettered headers, figures in tabular numerals and status plates in cells.

### Admin rail
A tar rail with the mark and a marigold ADMIN tag, a tape strip, then lettered links with icons; the active link is marigold on an enamel fill (a marigold bottom bar in the phone tab row).

### Signature
"Painted by VoyaGo", letter-xs beside a small marigold diamond, closing a board.

### Motion
The signwriter's brush. Headings (`Lettering`) wipe in left to right with a clip-path over 0.9s; panels (`Reveal`) settle 28px upward with a fade over 0.7s; both on the brush ease, cubic-bezier(0.16, 1, 0.3, 1). Content is visible by default: an element is armed only when it starts below the fold, and reduced motion turns reveals off. The hero headline uses a CSS brush-in. The loading bar is reflector tape rolling past, still under reduced motion.

## Do's and Don'ts

### Do:
- **Do** use only enamel (#1b2c6b), marigold (#f2a516), vermilion (#c3301f), chalk (#f5f1e8) and tar (#111317), with their deep and soft shades.
- **Do** letter every heading, label, button and status in Teko 600 capitals, sized from the letter scale.
- **Do** outline slabs with 3px solid tar and keep every corner square.
- **Do** show hover as a fill change to the deep paint or white.
- **Do** keep faint text at tar/70 or chalk/70 and above.
- **Do** write statuses as words from the fixed ladders.
- **Do** keep content visible by default and arm reveals only below the fold, never under reduced motion.
- **Do** use tabular figures for prices, times and distances.

### Don't:
- **Don't** use `box-shadow`, soft or hard offset, gradients (other than reflector tape) or glass.
- **Don't** add side-stripe accents or coloured left borders.
- **Don't** round corners.
- **Don't** signal a status with colour alone or with a coloured dot.
- **Don't** use reflector tape more than once per frame, or stack a tape strip against a tape-framed board.
- **Don't** add a fifth paint, grey ramps or tints as new colours.
