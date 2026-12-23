---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: ["src/components/User/Home/Home.tsx"]
---

# VoyaGo client: full redesign

Scope: every screen of the client (landing, auth, ride search/results/overview, publish wizard, ride plan, chat, profile, admin). Mode: Persuade for the landing and auth; Operate for the app and admin screens, inside the same world.
Audience and job: see PRODUCT.md. Landing must let a visitor search a ride first (user's answer). Must not look templated, playful or corporate (user's answer).
Constraints: keep routes, typed API layer, tests and e2e flows; selectors used by e2e (input names, button names, aria labels) stay.

## Direction contract

THESIS: VoyaGo is lettered like the tailboard of an Indian highway lorry, where a vehicle declares who it is, where it goes and that it is permitted. Trust is painted on, plainly and proudly. Refuses the category default: white travel SaaS with a blue search card over a road photo.

OWN-WORLD: Four enamel paints only: lorry-body blue #1b2c6b, marigold #f2a516, vermilion #d7362b, chalk #f5f1e8, with tar #111317 for ink. Red-and-white reflector tape frames the major boards. Condensed signwriter capitals (Teko) carry headings and labels; Hind (an Indian Type Foundry face) carries reading text and figures. Panels are flat painted slabs with hard tar outlines, square corners, no gradients or glass. Statuses are lettered words from a fixed ladder (open, filling, full, cancelled; pending, verified, rejected). The VoyaGo mark appears once per screen as the painter's signature.

STORY: A traveller lands and immediately types From, To, Date on a painted board and finds a ride; scrolling, they learn how VoyaGo keeps the ride safe (ID checked by a person, chat before booking, server-verified payment, seats never oversold), then see the driver path (offer a ride and cover fuel). They book or publish with confidence.

FIRST VIEWPORT: Full-bleed enamel-blue tailboard inside a reflector-tape frame. A marigold registration plate in the nav reads VOYAGO. A two-line Teko headline at ~8rem ("Share the long road"), one sentence of Hind beneath, then the working search: three chalk panels (From, To, Date) and a vermilion FIND A RIDE panel welded into one row. Bottom of the board: a lettered line "ID checked · Chat first · Pay safe" and the signature.

FORM: Lorry tailboard, candidate 7 of 7 of the grounded list (seed:04bab873405b94ce). Raises: one mark per screen (from the magazine program); four paints only (from rebel menu); fixed state ladder per ride (from glaze shelf); hierarchy by lettering scale (from type specimen); statuses lettered as words (from phosphor terminal).

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

Motion grammar: the signwriter's brush. Headings reveal as a left-to-right wipe (clip-path) once when they scroll into view, panels settle with a short exponential ease-out; the landing has one authored scroll sequence: the safety section's four "permits" letter themselves in as the road line draws down the page. All of it is disabled under prefers-reduced-motion and content is visible by default.
