# Atomic levels

| Rank | Level | Package | May use |
| --- | --- | --- | --- |
| 0 | Foundations | `foundations` | variables and styles |
| 1 | Primitives (atoms) | `primitives` | foundations (icons) |
| 2 | Components (molecules) | `components` | primitives and foundations |
| 3 | Patterns (organisms) | `patterns` | components, primitives, foundations |
| 4 | Templates | `templates` | patterns and below |
| 5 | Screens | `screens`, `apps/*` | instances of any level, plus layout frames |

A component may draw its own anatomy (a surface, a text layer, a divider) as long as every paint, radius, gap
and padding is bound to a variable and every text uses a text style. Anything reusable is a component of a lower
level and is placed as an instance.

## What the checks enforce

`bun run check` (and `bun test`) fail on any finding:

| Rule | Meaning |
| --- | --- |
| ATOM001 | A component uses a component of its own level or above. |
| ATOM002 | A screen holds a styled layer of its own: a frame with a fill, stroke or effect, a text or a vector. The root frame of a screen may bind only its canvas fill. |
| ATOM003 | An instance of a component the kit does not define. |
| TOKEN001 | A fill or a stroke without a variable binding (a raw colour). |
| TOKEN002 | A corner radius without a `radius-*` variable (0 and full pills excepted). |
| GRID001 | Padding or gap off the grid: 8 px steps; 4 px steps only inside controls and small elements. |
| GRID002 | Padding or gap not bound to a `space/N` variable. |
| GRID003 | A fixed width or height off the grid at any level: 8 px; 4 px for small elements (1 px hairlines and the 375 / 343 px device widths excepted). |
| GRID004 | A Button, Input or Select that is not 32, 40 or 48 px high. |
| GRID005 | A measured height (or a desktop screen block width) off the grid, read back from the built file. |
| TEXT001 | Cyrillic characters in the repository or in a file. |
| DET001, DET002 | Two builds differ, or the rebuild differs from the committed `.fig`. |
| FIG001 to FIG003 | The committed file is missing, stale, or FigCraft reports a problem re-importing it. |

## The 8 + 4 grid

From rule 03 of [ui8kit/contract](https://github.com/ui8kit/contract): every size and space is a multiple of 8 px;
4 px steps are allowed only for small elements and inside controls; no half steps and no arbitrary values.
Standard controls are 32, 40 or 48 px high. The full rule and its checks are in [grid.md](grid.md).
