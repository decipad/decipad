import { deciRuntime } from './'

describe('workspaces', () => {
  test('can subscribe and remove subscription', () => {
    const workspaces = deciRuntime.workspaces.list()
    const subscription = workspaces.subscribe(() => {
      throw new Error('should not reach here')
    })
    subscription.unsubscribe()
  })
})