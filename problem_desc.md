When the cursor is positioned within a color value, select the entire color. All matching is case-insensitive.

**Supported formats:**
- Hex colors: `#RGB`, `#RGBA`, `#RRGGBB`, `#RRGGBBAA`
- RGB/RGBA: `rgb(R, G, B)`, `rgba(R, G, B, A)`
- HSL/HSLA: `hsl(H, S%, L%)`, `hsla(H, S%, L%, A)`
- Named colors: CSS keywords including `transparent`, `currentColor`, `inherit`, `initial`, `unset`

## Agent Instructions

Create `src/rules/color.ts` exporting `colorHandler` with `name` set to `"color"`.
