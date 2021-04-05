import { nanoid } from 'nanoid'
import { DeciRuntime } from './'

describe('workspaces', () => {
  test('can subscribe and remove subscription', (done) => {
    const deci = new DeciRuntime(nanoid())
    const workspaces = deci.workspaces.list()
    workspaces.subscribe((workspaces) => {
      expect(workspaces).toHaveLength(0)
      deci.stop()
      done()
    })
  })

  test('can subscribe and create a workspace', async (done) => {
    const deci = new DeciRuntime(nanoid())
    const workspaces = deci.workspaces.list()
    const expectedWorkspaces: Workspace[] = []

    expect.assertions(3)

    workspaces.subscribe((workspaces: Workspace[]) => {
      expect(workspaces).toHaveLength(expectedWorkspaces.length)
      if (workspaces.length > 0) {
        for (let i in expectedWorkspaces) {
          expect(workspaces[i]).toMatchObject(expectedWorkspaces[i])
        }
      }
    })

    await wait(500)

    const permission = {
      id: nanoid(),
      role: `user:user_id`,
      isOwner: true,
      canRead: true,
      canWrite: true
    }

    const workspace: Workspace = {
      id: nanoid(),
      name: 'Test workspace',
      permissions: [permission]
    }
    expectedWorkspaces.push(workspace)

    await deci.workspaces.create(workspace)

    await wait(500)
    deci.stop()
    done()
  })

  test('can resubscribe and recreate the workspaces', (done) => {
    const deci = new DeciRuntime(nanoid())
    const workspaces = deci.workspaces.list()

    workspaces.subscribe((workspaces: Workspace[]) => {
      expect(workspaces).toHaveLength(1)
      expect(workspaces[0].name).toBe('Test workspace')
      done()
    })

    deci.stop()
  })

  test('can create another workspace', () => {
    const deci = new DeciRuntime(nanoid())
    const workspaces = deci.workspaces.list()

    expect.assertions(5)

    const expectedWorkspaceNames = ['Test workspace']

    workspaces.subscribe((workspaces: Workspace[]) => {
      expect(workspaces).toHaveLength(expectedWorkspaceNames.length)
      for (const i in workspaces) {
        expect(workspaces[i].name).toBe(expectedWorkspaceNames[i])
      }
    })

    const permission = {
      id: nanoid(),
      role: `user:user_id`,
      isOwner: true,
      canRead: true,
      canWrite: true
    }

    const workspace: Workspace = {
      id: nanoid(),
      name: 'Test workspace 2',
      permissions: [permission]
    }

    expectedWorkspaceNames.push(workspace.name)

    deci.workspaces.create(workspace)

    deci.stop()
  })
})

function wait(ms: number) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(), ms)
  })
}