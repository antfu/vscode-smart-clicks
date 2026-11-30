import { expect, it, vi } from 'vitest'
import { parseJS } from '../src/parsers/javascript'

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
