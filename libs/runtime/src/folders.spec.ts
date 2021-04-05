import { nanoid } from 'nanoid'
import { DeciRuntime } from './'

describe('folders', () => {
  let workspaceId = ''

  beforeAll(async () => {
    // Make sure we have no workspaces
    const deci = new DeciRuntime('TEST_ACTOR_ID')
    const workspaces = deci.workspaces.list()
    const subscription = workspaces.subscribe((workspaces) => {
      expect(workspaces).toHaveLength(0)
    })

    subscription.unsubscribe()

    workspaceId = nanoid()

    const workspacePermission = {
      id: nanoid(),
      role: 'user:user_id',
      isOwner: true,
      canRead: true,
      canWrite: true
    }

    const newWorkspace = {
      id: workspaceId,
      name: 'Workspace for folders',
      permissions: [workspacePermission]
    }

    await deci.workspaces.create(newWorkspace)

    deci.stop()
  })

  test('can create a folder', async () => {
    const deci = new DeciRuntime('TEST_ACTOR_ID')

    const folderPermission = {
      id: nanoid(),
      role: 'user:user_id',
      isOwner: true,
      canRead: true,
      canWrite: true
    }

    const folder = {
      id: nanoid(),
      name: 'Folder 1',
      parentWorkspaceId: workspaceId,
      permissions: [folderPermission]
    }

    await deci.folders.create(folder)

    deci.stop()
  })

  test('can list folders', () => {
    const deci = new DeciRuntime('TEST_ACTOR_ID')

    expect.assertions(2)
    const folders = deci.folders.listChildrenOf(workspaceId)
    const subscription = folders.subscribe((folders) => {
      expect(folders).toHaveLength(1)
      expect(folders[0].name).toBe('Folder 1')
    })
    subscription.unsubscribe()
  })
})
