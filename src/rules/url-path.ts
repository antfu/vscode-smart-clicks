import type { Handler } from '../types'
import { Range } from 'vscode'

/**
 * URLs and file paths.
 *
 * ```
 *           ▽
 * https://example.com/path
 * └──────────────────────┘
 * ```
 *
 * ```
 *    ▽
 * ./src/file.ts
 * └───────────┘
 * ```
 *
 * @name url-path
 */
export const urlPathHandler: Handler = {
  name: 'url-path',
  handle({ doc, anchor }) {
    const line = doc.lineAt(anchor.line)
    const text = line.text
    const offset = anchor.character

    // URL Pattern: includes # for fragments
    const urlRegex = /\b(?:https?):\/\/[^\s<>"'{}|\\^`\[\]()]+/g
    
    // File path patterns - ORDER MATTERS!
    const pathPatterns = [
      // Relative paths: ./ or ../ (check first)
      /(?:\.\.?\/)+[\w\-./]+/g,
      // Home paths: ~/Documents (check before absolute)
      /~\/[\w\-./]+/g,
      // Windows paths: C:\Windows\System32
      /[a-zA-Z]:\\[\w\-.\\]+/g,
      // Absolute Unix paths: /usr/local/bin (check last)
      /\/[\w\-./]+/g,
    ]

    // Check URL first
    let match = findMatchAtOffset(text, offset, urlRegex)
    if (match) {
      return new Range(anchor.line, match.start, anchor.line, match.end)
    }

    // Check file paths
    for (const pattern of pathPatterns) {
      match = findMatchAtOffset(text, offset, pattern)
      if (match) {
        return new Range(anchor.line, match.start, anchor.line, match.end)
      }
    }

    return undefined
  },
}

function findMatchAtOffset(text: string, offset: number, pattern: RegExp) {
  const regex = new RegExp(pattern.source, 'g')
  let match: RegExpExecArray | null

  while ((match = regex.exec(text)) !== null) {
    const start = match.index
    const end = start + match[0].length

    // Check if cursor is within this match
    if (offset >= start && offset <= end) {
      return { start, end }
    }
  }

  return null
}
