import { replica } from './replica'

describe('replica', () => {
  test('it works gets inactive when it has no subscribers', () => {
    const r = replica<string>('test', 'test actor id', '');

    const expectedValues = ['', 'A', 'B']

    expect(r.isActive()).toBe(false)

    const s = r.observable.subscribe((s) => {
      expect(s).toBe(expectedValues.shift())
    })

    expect(r.isActive()).toBe(true)

    r.mutate((s) => s + 'A')
    r.mutate((s) => s + 'B')

    s.unsubscribe()

    expect(r.isActive()).toBe(false)

    expect(expectedValues).toHaveLength(0)

    const expectedValues2 = ['AB', 'ABC', 'ABCD']

    const s2 = r.observable.subscribe((s) => {
      expect(s).toBe(expectedValues2.shift())
    })

    expect(r.isActive()).toBe(true)

    r.mutate((s) => s + 'C')
    r.mutate((s) => s + 'D')

    expect(r.getValue()).toBe('ABCD')

    expect(expectedValues).toHaveLength(0)

    s2.unsubscribe()

    expect(r.isActive()).toBe(false)
  })
})
