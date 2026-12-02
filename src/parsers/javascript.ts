import type { AstRoot, Parser } from '../types'
import { parse } from '@babel/parser'
import { channel } from '../log'

export const jsParser: Parser = {
  name: 'js',
  handle: async ({ ast, doc, langId }) => {
    const id = 'js-root'
    if (ast.find(i => i.id === id))
      return

    if (!['javascript', 'typescript', 'javascriptreact', 'typescriptreact'].includes(langId))
      return

    try {
      ast.push(parseJS(doc.getText(), id, 0))
    }
    catch (e) {
      channel.appendLine(`Failed to parse ${doc.uri.fsPath}`)
      channel.appendLine(String(e))
    }
  },
}

function parseWithDecorators(code: string, decorators: 'decorators' | 'decorators-legacy') {
  return parse(code, {
    sourceType: 'unambiguous',
    plugins: [decorators, 'decoratorAutoAccessors', 'jsx', 'typescript'],
  })
}

export function parseJS(code: string, id: string, start = 0): AstRoot {
  let root
  try {
    root = parseWithDecorators(code, 'decorators')
  }
  catch (error) {
    if (!(error instanceof SyntaxError && 'reasonCode' in error && error.reasonCode === 'UnsupportedParameterDecorator'))
      throw error

    root = parseWithDecorators(code, 'decorators-legacy')
  }
  return {
    type: 'js',
    id,
    start,
    end: start + code.length,
    root,
    raw: code,
  }
}
