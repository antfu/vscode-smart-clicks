import { describe, expect, it } from 'vitest'
import { urlPathHandler } from '../src/rules/url-path'
import { Range } from '../test/vscode.mock'

function createContext(lineText: string, character: number) {
  return {
    doc: {
      lineAt: () => ({ text: lineText }),
      getWordRangeAtPosition: (position: any, regex?: RegExp) => {
        if (!regex) return undefined
        
        const text = lineText
        const offset = position.character
        const re = new RegExp(regex.source, 'g')
        let match: RegExpExecArray | null
        
        while ((match = re.exec(text)) !== null) {
          const start = match.index
          const end = start + match[0].length
          
          if (offset >= start && offset <= end) {
            return new Range(0, start, 0, end)
          }
        }
        return undefined
      },
    },
    anchor: { line: 0, character },
  } as any
}

describe('url-path handler', () => {
  describe('HTTP/HTTPS URLs with query parameters and fragments', () => {
    it('should select complete HTTPS URL with query parameters', () => {
      const text = 'Visit https://example.com/path?id=123 for info'
      const result = urlPathHandler.handle(createContext(text, 15))
      
      expect(result).toBeDefined()
      expect(result!.start.line).toBe(0)
      expect(result!.end.line).toBe(0)
      expect(text.substring(result!.start.character, result!.end.character)).toBe('https://example.com/path?id=123')
    })

    it('should select complete HTTP URL with fragment', () => {
      const text = 'See http://example.com/docs#section-1 for details'
      const result = urlPathHandler.handle(createContext(text, 10))
      
      expect(result).toBeDefined()
      expect(result!.start.line).toBe(0)
      expect(result!.end.line).toBe(0)
      expect(text.substring(result!.start.character, result!.end.character)).toBe('http://example.com/docs#section-1')
    })
  })

  describe('Relative paths with ./ and ../ prefixes', () => {
    it('should select relative path with ./', () => {
      const text = 'import Button from "./src/components/Button.tsx"'
      const result = urlPathHandler.handle(createContext(text, 25))
      
      expect(result).toBeDefined()
      expect(result!.start.line).toBe(0)
      expect(result!.end.line).toBe(0)
      expect(text.substring(result!.start.character, result!.end.character)).toBe('./src/components/Button.tsx')
    })

    it('should select relative path with ../', () => {
      const text = 'import utils from "../utils/helper.js"'
      const result = urlPathHandler.handle(createContext(text, 22))
      
      expect(result).toBeDefined()
      expect(result!.start.line).toBe(0)
      expect(result!.end.line).toBe(0)
      expect(text.substring(result!.start.character, result!.end.character)).toBe('../utils/helper.js')
    })
  })

  describe('Absolute Unix paths starting with /', () => {
    it('should select absolute Unix path', () => {
      const text = 'Binary at /usr/local/bin/node here'
      const result = urlPathHandler.handle(createContext(text, 15))
      
      expect(result).toBeDefined()
      expect(result!.start.line).toBe(0)
      expect(result!.end.line).toBe(0)
      expect(text.substring(result!.start.character, result!.end.character)).toBe('/usr/local/bin/node')
    })
  })

  describe('Windows paths with drive letters', () => {
    it('should select Windows path', () => {
      const text = 'File at C:\\Users\\App\\config.json here'
      const result = urlPathHandler.handle(createContext(text, 15))
      
      expect(result).toBeDefined()
      expect(result!.start.line).toBe(0)
      expect(result!.end.line).toBe(0)
      expect(text.substring(result!.start.character, result!.end.character)).toBe('C:\\Users\\App\\config.json')
    })
  })

  describe('Home directory paths with ~/', () => {
    it('should select home directory path', () => {
      const text = 'Config in ~/Documents/projects/my-app/config.yml here'
      const result = urlPathHandler.handle(createContext(text, 20))
      
      expect(result).toBeDefined()
      expect(result!.start.line).toBe(0)
      expect(result!.end.line).toBe(0)
      expect(text.substring(result!.start.character, result!.end.character)).toBe('~/Documents/projects/my-app/config.yml')
    })
  })

  describe('No URL or path at position', () => {
    it('should return undefined when clicking on plain text', () => {
      const text = 'This is just plain text without URLs or paths'
      const result = urlPathHandler.handle(createContext(text, 10))
      
      expect(result).toBeUndefined()
    })

    it('should return undefined when clicking outside URL', () => {
      const text = 'Visit https://example.com for more info'
      const result = urlPathHandler.handle(createContext(text, 30))
      
      expect(result).toBeUndefined()
    })
  })
})