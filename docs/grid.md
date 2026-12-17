# The 8 + 4 grid

UI8Kit is an 8 px grid design system: every size and every space is a multiple of 8 px. A 4 px step is allowed
only for small elements and inside controls. There are no half steps and no arbitrary values.

## The rule

| What | Step | Examples |
| --- | --- | --- |
| Layout spacing (padding, gap) | 8 px | cards, sections, lists, page insets |
| Spacing inside controls and small elements | 4 px | Button, Input, Select, Textarea, Checkbox, Radio, Switch, Badge, Chip, Delta |
| Fixed widths and heights | 8 px | panels, cells, tiles, columns |
| Sizes of small elements | 4 px | icons (12, 16, 20, 24, 32), checkbox, radio, switch, badge, chip, delta, status dot, progress |
| Standard control heights | 32, 40 or 48 px | Button, Input, Select: sm 32, default 40, lg 48; an icon button is 40 x 40 |
| Line heights | 8 px | text-xs 16, text-sm 24, text-base 24, text-lg 24, text-xl 32, text-2xl 32, text-3xl 40, text-4xl 48 |
| Measured block sizes | 8 px | every component variant height, every block of a screen (and its width on desktop) |

Some details are paint, not layout, and take no space: a 1 px border (strokes are never included in the auto
layout), the 1 px line of a Separator (drawn inside an 8 px band), a 4 px leading border of an event or a deadline,
a focus ring.

Two widths are device widths and are allowed as they are: the 375 px phone frame and its 343 px content
(375 - 2 x 16). Inside a phone frame, columns follow the device width; heights stay on the grid. A view that needs
exact columns on a phone (the day calendar) uses 336 px (42 x 8) and leaves the rest of the row empty.

shadcn values that break the rule are moved onto the grid: shadcn controls are 32, 36 and 40 px high; UI8Kit
draws them 32, 40 and 48 px high. Each such change is listed in the "Derived from shadcn" notes of the component.

## The checks

| Rule | Checks |
| --- | --- |
| GRID001 | Padding and gaps: 8 px steps, 4 px only inside controls and small elements. |
| GRID002 | Padding and gaps are bound to a `space/N` variable. |
| GRID003 | Fixed widths and heights of every level: 8 px steps, 4 px for small elements (1 px hairlines and the 375 / 343 px device widths excepted). |
| GRID004 | Button, Input and Select are 32, 40 or 48 px high (36 px fails). |
| GRID005 | The sizes FigCraft measures after auto layout, read back from the built file: every component variant height and every screen block height on the grid (4 px for small elements), and on desktop screens every block width that does not hug its text. |

GRID001 to GRID004 run on the spec (`bun run check --quick`, no engine needed). GRID005 runs on the built `.fig`
in the full check. The lists of controls and small elements are `CONTROLS` and `SMALL` in
`packages/checks/index.ts`.
