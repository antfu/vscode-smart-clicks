import { describe, expect, it } from 'vitest'
import { colorHandler } from '../rules/color'

class Position {
  constructor(public line: number, public character: number) {}
}

class Range {
  constructor(public start: Position, public end: Position) {}
}

class MockTextDocument {
  constructor(private content: string) {}

  getText(range?: Range): string {
    if (!range)
      return this.content
    const lines = this.content.split('\n')
    if (range.start.line === range.end.line) {
      return lines[range.start.line].substring(range.start.character, range.end.character)
    }
    return this.content.substring(range.start.character, range.end.character)
  }

  getWordRangeAtPosition(position: Position, regex: RegExp): Range | undefined {
    const line = this.content.split('\n')[position.line]
    if (!line)
      return undefined

    const globalRegex = new RegExp(regex.source, regex.flags.includes('g') ? regex.flags : `${regex.flags}g`)
    const matches = line.matchAll(globalRegex)

    for (const match of matches) {
      if (match.index === undefined)
        continue

      const start = match.index
      const end = start + match[0].length

      if (position.character >= start && position.character <= end) {
        return new Range(
          new Position(position.line, start),
          new Position(position.line, end),
        )
      }
    }

    return undefined
  }
}

function createMockContext(content: string, line: number, character: number): any {
  const doc = new MockTextDocument(content) as any
  const anchor = new Position(line, character)

  return {
    doc,
    anchor,
    anchorIndex: character,
  }
}

describe('color handler', () => {
  describe('hex colors', () => {
    it('should select 3-digit hex color', () => {
      const content = 'color: #F57;'
      const context = createMockContext(content, 0, 8)
      const result = colorHandler.handle(context)

      expect(result).toBeDefined()
      if (result && 'start' in result) {
        const selectedText = content.substring(result.start.character, result.end.character)
        expect(selectedText).toBe('#F57')
      }
    })

    it('should select 4-digit hex color with alpha', () => {
      const content = 'color: #F57A;'
      const context = createMockContext(content, 0, 8)
      const result = colorHandler.handle(context)

      expect(result).toBeDefined()
      if (result && 'start' in result) {
        const selectedText = content.substring(result.start.character, result.end.character)
        expect(selectedText).toBe('#F57A')
      }
    })

    it('should select 6-digit hex color', () => {
      const content = 'color: #FF5733;'
      const context = createMockContext(content, 0, 10)
      const result = colorHandler.handle(context)

      expect(result).toBeDefined()
      if (result && 'start' in result) {
        const selectedText = content.substring(result.start.character, result.end.character)
        expect(selectedText).toBe('#FF5733')
      }
    })

    it('should select 8-digit hex color with alpha', () => {
      const content = 'color: #FF5733AA;'
      const context = createMockContext(content, 0, 12)
      const result = colorHandler.handle(context)

      expect(result).toBeDefined()
      if (result && 'start' in result) {
        const selectedText = content.substring(result.start.character, result.end.character)
        expect(selectedText).toBe('#FF5733AA')
      }
    })

    it('should be case-insensitive for hex', () => {
      const content = 'color: #ff5733;'
      const context = createMockContext(content, 0, 10)
      const result = colorHandler.handle(context)

      expect(result).toBeDefined()
      if (result && 'start' in result) {
        const selectedText = content.substring(result.start.character, result.end.character)
        expect(selectedText).toBe('#ff5733')
      }
    })
  })

  describe('rgb colors', () => {
    it('should select rgb color', () => {
      const content = 'background: rgb(255, 87, 51);'
      const context = createMockContext(content, 0, 15)
      const result = colorHandler.handle(context)

      expect(result).toBeDefined()
      if (result && 'start' in result) {
        const selectedText = content.substring(result.start.character, result.end.character)
        expect(selectedText).toBe('rgb(255, 87, 51)')
      }
    })

    it('should select rgba color with alpha', () => {
      const content = 'box-shadow: rgba(255, 87, 51, 0.5);'
      const context = createMockContext(content, 0, 20)
      const result = colorHandler.handle(context)

      expect(result).toBeDefined()
      if (result && 'start' in result) {
        const selectedText = content.substring(result.start.character, result.end.character)
        expect(selectedText).toBe('rgba(255, 87, 51, 0.5)')
      }
    })

    it('should be case-insensitive for rgb', () => {
      const content = 'color: RGB(255, 87, 51);'
      const context = createMockContext(content, 0, 12)
      const result = colorHandler.handle(context)

      expect(result).toBeDefined()
      if (result && 'start' in result) {
        const selectedText = content.substring(result.start.character, result.end.character)
        expect(selectedText).toBe('RGB(255, 87, 51)')
      }
    })
  })

  describe('hsl colors', () => {
    it('should select hsl color', () => {
      const content = 'color: hsl(120, 100%, 50%);'
      const context = createMockContext(content, 0, 12)
      const result = colorHandler.handle(context)

      expect(result).toBeDefined()
      if (result && 'start' in result) {
        const selectedText = content.substring(result.start.character, result.end.character)
        expect(selectedText).toBe('hsl(120, 100%, 50%)')
      }
    })

    it('should select hsla color with alpha', () => {
      const content = 'border: hsla(120, 100%, 50%, 0.3);'
      const context = createMockContext(content, 0, 15)
      const result = colorHandler.handle(context)

      expect(result).toBeDefined()
      if (result && 'start' in result) {
        const selectedText = content.substring(result.start.character, result.end.character)
        expect(selectedText).toBe('hsla(120, 100%, 50%, 0.3)')
      }
    })

    it('should be case-insensitive for hsl', () => {
      const content = 'color: HSL(120, 100%, 50%);'
      const context = createMockContext(content, 0, 12)
      const result = colorHandler.handle(context)

      expect(result).toBeDefined()
      if (result && 'start' in result) {
        const selectedText = content.substring(result.start.character, result.end.character)
        expect(selectedText).toBe('HSL(120, 100%, 50%)')
      }
    })
  })

  describe('named colors', () => {
    it('should select red', () => {
      const content = 'color: red;'
      const context = createMockContext(content, 0, 8)
      const result = colorHandler.handle(context)

      expect(result).toBeDefined()
      if (result && 'start' in result) {
        const selectedText = content.substring(result.start.character, result.end.character)
        expect(selectedText).toBe('red')
      }
    })

    it('should select transparent', () => {
      const content = 'color: transparent;'
      const context = createMockContext(content, 0, 10)
      const result = colorHandler.handle(context)

      expect(result).toBeDefined()
      if (result && 'start' in result) {
        const selectedText = content.substring(result.start.character, result.end.character)
        expect(selectedText).toBe('transparent')
      }
    })

    it('should select currentColor', () => {
      const content = 'color: currentColor;'
      const context = createMockContext(content, 0, 10)
      const result = colorHandler.handle(context)

      expect(result).toBeDefined()
      if (result && 'start' in result) {
        const selectedText = content.substring(result.start.character, result.end.character)
        expect(selectedText).toBe('currentColor')
      }
    })

    it('should select inherit', () => {
      const content = 'color: inherit;'
      const context = createMockContext(content, 0, 10)
      const result = colorHandler.handle(context)

      expect(result).toBeDefined()
      if (result && 'start' in result) {
        const selectedText = content.substring(result.start.character, result.end.character)
        expect(selectedText).toBe('inherit')
      }
    })

    it('should select initial', () => {
      const content = 'color: initial;'
      const context = createMockContext(content, 0, 10)
      const result = colorHandler.handle(context)

      expect(result).toBeDefined()
      if (result && 'start' in result) {
        const selectedText = content.substring(result.start.character, result.end.character)
        expect(selectedText).toBe('initial')
      }
    })

    it('should select unset', () => {
      const content = 'color: unset;'
      const context = createMockContext(content, 0, 10)
      const result = colorHandler.handle(context)

      expect(result).toBeDefined()
      if (result && 'start' in result) {
        const selectedText = content.substring(result.start.character, result.end.character)
        expect(selectedText).toBe('unset')
      }
    })

    it('should be case-insensitive for named colors RED', () => {
      const content = 'color: RED;'
      const context = createMockContext(content, 0, 8)
      const result = colorHandler.handle(context)

      expect(result).toBeDefined()
      if (result && 'start' in result) {
        const selectedText = content.substring(result.start.character, result.end.character)
        expect(selectedText).toBe('RED')
      }
    })

    it('should be case-insensitive for named colors TRANSPARENT', () => {
      const content = 'color: TRANSPARENT;'
      const context = createMockContext(content, 0, 10)
      const result = colorHandler.handle(context)

      expect(result).toBeDefined()
      if (result && 'start' in result) {
        const selectedText = content.substring(result.start.character, result.end.character)
        expect(selectedText).toBe('TRANSPARENT')
      }
    })
  })

  describe('non-matches', () => {
    it('should return undefined for non-color text', () => {
      const content = 'const foo = "bar";'
      const context = createMockContext(content, 0, 10)
      const result = colorHandler.handle(context)

      expect(result).toBeUndefined()
    })

    it('should return undefined for random words', () => {
      const content = 'const myVariable = 123;'
      const context = createMockContext(content, 0, 8)
      const result = colorHandler.handle(context)

      expect(result).toBeUndefined()
    })
  })

  describe('handler properties', () => {
    it('should have name property set to color', () => {
      expect(colorHandler.name).toBe('color')
    })

    it('should have handle method', () => {
      expect(typeof colorHandler.handle).toBe('function')
    })
  })
})
