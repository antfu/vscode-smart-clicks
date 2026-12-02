import type { HandlerContext } from '../src/types'
import { expect, it, vi } from 'vitest'
import { parseJS } from '../src/parsers/javascript'
import { jsAssignHandler } from '../src/rules/js-assign'

vi.mock('../src/log', () => ({ channel: { appendLine: vi.fn() } }))

it.each([
  '@SomeDecorator()\nclass SomeDecoratedClass {}',
  'export @SomeDecorator() class SomeDecoratedClass<T> {}',
  'class SomeDecoratedClass { @SomeDecorator() accessor value = 0 }',
])('preserves assignment offsets after %s', (declaration) => {
  const assignment = 'let x = 1;'
  const code = `${declaration}\n\n${assignment}`
  const ast = parseJS(code, 'js-root')

  expect(ast.root.program.body[1]).toMatchObject({
    type: 'VariableDeclaration',
    start: code.indexOf(assignment),
    end: code.length,
  })
})

vi.mock('vscode', () => {
  class Range {
    constructor(public start: number, public end: number) {}
  }
  return { Range, Selection: Range }
})

it.each([
  ['class Service { constructor(@Inject() dep: Service) {} }\n', 'let x = 1;', ''],
  ['class Example { ', '@observe accessor value = 1;', ' }'],
])('selects the assignment in a decorated class or file', (before, assignment, after) => {
  const code = before + assignment + after
  const index = code.indexOf('=')
  const context = {
    chars: ['='],
    anchor: index,
    anchorIndex: index,
    withOffset: (position: number, offset: number) => position + offset,
    getAst: () => [parseJS(code, 'js-root')],
    doc: {
      getText: ({ start, end }: { start: number, end: number }) => code.slice(start, end),
      positionAt: (offset: number) => offset,
    },
  }
  expect(jsAssignHandler.handle(context as unknown as HandlerContext)).toMatchObject({
    start: before.length,
    end: before.length + assignment.length,
  })
})
