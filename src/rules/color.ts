import type { Handler } from '../types'

/**
 * Color code selection.
 *
 * Supports:
 * - Hex: #FF5733, #F57, #FF5733AA
 * - RGB/RGBA: rgb(255, 87, 51), rgba(255, 87, 51, 0.5)
 * - HSL/HSLA: hsl(120, 100%, 50%), hsla(120, 100%, 50%, 0.3)
 * - Named colors: red, blue, transparent, etc.
 *
 * ```css
 *      ▽
 * color: #FF5733;
 *        └─────┘
 * ```
 *
 * ```css
 *             ▽
 * background: rgb(255, 87, 51);
 *             └──────────────┘
 * ```
 *
 * @name color
 */
export const colorHandler: Handler = {
  name: 'color',
  handle({ doc, anchor }) {
    // Hex colors: #RGB, #RRGGBB, #RRGGBBAA
    const hexRange = doc.getWordRangeAtPosition(
      anchor,
      /#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})\b/i,
    )
    if (hexRange)
      return hexRange

    // RGB/RGBA: rgb(255, 87, 51) or rgba(255, 87, 51, 0.5)
    const rgbRange = doc.getWordRangeAtPosition(
      anchor,
      /rgba?\s*\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(?:,\s*[\d.]+\s*)?\)/i,
    )
    if (rgbRange)
      return rgbRange

    // HSL/HSLA: hsl(120, 100%, 50%) or hsla(120, 100%, 50%, 0.3)
    const hslRange = doc.getWordRangeAtPosition(
      anchor,
      /hsla?\s*\(\s*\d{1,3}\s*,\s*\d{1,3}%\s*,\s*\d{1,3}%\s*(?:,\s*[\d.]+\s*)?\)/i,
    )
    if (hslRange)
      return hslRange

    // Named colors (common CSS colors)
    const namedRange = doc.getWordRangeAtPosition(
      anchor,
      /\b(aliceblue|antiquewhite|aqua|aquamarine|azure|beige|bisque|black|blanchedalmond|blue|blueviolet|brown|burlywood|cadetblue|chartreuse|chocolate|coral|cornflowerblue|cornsilk|crimson|cyan|darkblue|darkcyan|darkgoldenrod|darkgray|darkgrey|darkgreen|darkkhaki|darkmagenta|darkolivegreen|darkorange|darkorchid|darkred|darksalmon|darkseagreen|darkslateblue|darkslategray|darkslategrey|darkturquoise|darkviolet|deeppink|deepskyblue|dimgray|dimgrey|dodgerblue|firebrick|floralwhite|forestgreen|fuchsia|gainsboro|ghostwhite|gold|goldenrod|gray|grey|green|greenyellow|honeydew|hotpink|indianred|indigo|ivory|khaki|lavender|lavenderblush|lawngreen|lemonchiffon|lightblue|lightcoral|lightcyan|lightgoldenrodyellow|lightgray|lightgrey|lightgreen|lightpink|lightsalmon|lightseagreen|lightskyblue|lightslategray|lightslategrey|lightsteelblue|lightyellow|lime|limegreen|linen|magenta|maroon|mediumaquamarine|mediumblue|mediumorchid|mediumpurple|mediumseagreen|mediumslateblue|mediumspringgreen|mediumturquoise|mediumvioletred|midnightblue|mintcream|mistyrose|moccasin|navajowhite|navy|oldlace|olive|olivedrab|orange|orangered|orchid|palegoldenrod|palegreen|paleturquoise|palevioletred|papayawhip|peachpuff|peru|pink|plum|powderblue|purple|rebeccapurple|red|rosybrown|royalblue|saddlebrown|salmon|sandybrown|seagreen|seashell|sienna|silver|skyblue|slateblue|slategray|slategrey|snow|springgreen|steelblue|tan|teal|thistle|tomato|turquoise|violet|wheat|white|whitesmoke|yellow|yellowgreen|transparent|currentColor|inherit|initial|unset)\b/i,
    )
    if (namedRange)
      return namedRange

    return undefined
  },
}
