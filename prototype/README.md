# Emeris Smart Campus Fitness & Wellness Platform — Prototype

**P&B Technologies · INSY7315 · Task 1 Prototype**

A clickable prototype of the Emeris platform. Design and interaction only — there is no back end,
no real authentication and no database. All data is held in `src/mockData.ts` and mutated in local
React state, so the prototype behaves like a working system for the duration of a session.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build into dist/
npm run preview  # serve the production build locally
```

Node 22 or later.

## Surfaces and roles

The prototype renders three surfaces from one codebase. Use the **Demo: view as** control in the
top-right to switch between them — it is a demonstration affordance, not a product feature.

| Surface | Roles | Rendering |
|---|---|---|
| Mobile application | Member, Trainer, Maintenance | 390 × 844 phone frame |
| Web console | Administrator | Full-width responsive desktop layout |
| Entry scanner | — (fixed device) | Landscape terminal panel |

## Structure

```
src/
  App.tsx              role switcher, shared cross-role state
  mockData.ts          all seed data — members, classes, equipment, tickets, facility
  member/              MemberApp + Home, Classes, Scan, Progress, Profile tabs
  trainer/             TrainerApp
  maintenance/         MaintenanceApp
  admin/               AdminApp + Dashboard, Members, Renewals, Occupancy, Announcements
  surfaces/            ScannerPanel, shared types
  index.css            design tokens and global styles
```

### Cross-role state

Equipment status lives in `App.tsx` rather than inside any one role, so a change made by one role is
visible to the others. Resolving ticket MT-3081 in the maintenance app returns Treadmill 4 to
service, which updates the member's equipment list and the administrator's out-of-service count in
the same session.

## Design system

Eight colour tokens, defined once in `src/index.css` and used everywhere:

| Token | Hex | Use |
|---|---|---|
| `--ink` | `#0F221D` | Primary text, dark surfaces |
| `--pine` | `#1B4D42` | Brand surfaces, app bar, console sidebar |
| `--court` | `#2F6BFF` | Primary actions, links, active state |
| `--lane` | `#FFC53D` | Warnings, waiting list, capacity threshold |
| `--flag` | `#C8422F` | Errors, refused entry, out of service |
| `--chalk` | `#F4F6F3` | Page background |
| `--paper` | `#FFFFFF` | Cards and surfaces |
| `--slate` | `#6B7A76` | Secondary text, labels, borders |

Type: Archivo 600–700 for headings and figures, Inter 400–600 for body and interface text.

## Deploying to Vercel

1. Push this repository to GitHub.
2. In Vercel, import the repository. The Vite preset is detected automatically:
   build command `npm run build`, output directory `dist`.
3. Deploy. The resulting URL is the prototype link for the Task 1 submission.

No environment variables are required.

## Tooling declaration

The initial version of this prototype was generated using Figma Make from a written specification
produced by the team, then exported, cleaned and extended in the repository. Figma-specific build
configuration and superseded components were removed during export, and the Vite configuration was
replaced with a standard one so the project builds independently of Figma.

## Known limitations

Deliberate, given the scope of Task 1:

- No back end, API or database. Data resets on page reload.
- No authentication. The role switcher stands in for signing in as different users.
- Charts are presentational and are not driven by a charting library.
- The mobile application is rendered as responsive web inside a phone frame. The Task 2
  implementation targets React Native for the mobile surface, with this prototype as the design
  reference.
