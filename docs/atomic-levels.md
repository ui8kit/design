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
| GRID001 | Padding or gap off the grid: 8 px steps; 4 px steps only inside controls. |
| GRID002 | Padding or gap not bound to a `space/N` variable. |
| GRID003 | A fixed size of a primitive or a component off the grid (1 px hairlines and the icon scale excepted). |
| TEXT001 | Cyrillic characters in the repository or in a file. |
| DET001, DET002 | Two builds differ, or the rebuild differs from the committed `.fig`. |
| FIG001 to FIG003 | The committed file is missing, stale, or FigCraft reports a problem re-importing it. |

## The 8 + 4 grid

From rule 03 of [ui8kit/contract](https://github.com/ui8kit/contract): layout spacing uses 8 px steps; 4 px steps
are allowed only inside controls (Button, Input, Textarea, Select and its options, Checkbox, Radio, Switch, Badge);
no half steps and no arbitrary values. shadcn classes that break the rule are snapped by `tw()`
(`gap-1.5` becomes 8 px in a control, `py-3` becomes 16 px outside one), and each snap is listed in the
"Derived from shadcn" notes of the component's documentation frame.
