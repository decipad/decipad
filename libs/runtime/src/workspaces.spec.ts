import { nanoid } from 'nanoid';
import { DeciRuntime } from './';

const ACTOR_ID = 'workspace test actor id'

describe('workspaces', () => {
  let existingId = ''
  let workspaceId = ''
  test('starts with zero elements', (done) => {
    const deci = new DeciRuntime(ACTOR_ID);
    const workspaces = deci.workspaces.list();
    workspaces.subscribe(({ loading, data: ids }) => {
      if (!loading) {
        expect(ids).toHaveLength(0);
        deci.stop();
        done();
      }
    });
  });

  test('can push id', async () => {
    const deci = new DeciRuntime(ACTOR_ID);
    const workspaces = deci.workspaces.list();
    let lastSeen: Id[] | null = null
    workspaces.subscribe(({ data }) => {
      lastSeen = data
    });

    let id = existingId = nanoid()
    await deci.workspaces.push(id)
    expect(lastSeen).toHaveLength(1)
    expect(lastSeen![0]).toBe(id)
    deci.stop()
  })

  test('can insert id at given position', async () => {
    const deci = new DeciRuntime(ACTOR_ID);
    const workspaces = deci.workspaces.list();
    let lastSeen: Id[] | null = null
    workspaces.subscribe(({ data }) => {
      lastSeen = data
    });

    let id = nanoid()
    await deci.workspaces.insertAt(0, id)
    expect(lastSeen).toHaveLength(2)
    expect(lastSeen![0]).toBe(id)
    deci.stop()
  })

  test('errors if we try to remove nonexisting id', async () => {
    const deci = new DeciRuntime(ACTOR_ID);
    await expect(deci.workspaces.remove('does not exist'))
      .rejects.toThrow('element with id does not exist not found')
    deci.stop()
  })

  test('removes existing id', async () => {
    const deci = new DeciRuntime(ACTOR_ID);
    const workspaces = deci.workspaces.list();
    let lastSeen: Id[] | null = null
    workspaces.subscribe(({ data }) => {
      lastSeen = data
    });

    await deci.workspaces.remove(existingId)

    expect(lastSeen).toHaveLength(1)
    expect(lastSeen![0]).not.toBe(existingId)

    deci.stop()
  })

  test('getting non-existing workspace yields null', () => {
    const deci = new DeciRuntime(ACTOR_ID);
    let lastSeen: Workspace | null = null
    deci.workspaces.get('non existing workspace id').subscribe(({ data }) => {
      lastSeen = data
    })
    expect(lastSeen).toBeNull()
    deci.stop()
  })

  test('can create workspace', async () => {
    const deci = new DeciRuntime(ACTOR_ID);
    workspaceId = nanoid()
    const workspace = {
      id: workspaceId,
      name: 'Test workspace',
      permissions: []
    }

    await deci.workspaces.create(workspace)

    deci.stop()
  })

  test('can retrieve observable for existing workspace', () => {
    const deci = new DeciRuntime(ACTOR_ID);
    let lastSeen: Workspace | null = null
    deci.workspaces.get(workspaceId).subscribe(({ data }) => {
      lastSeen = data
    })
    expect(lastSeen).toMatchObject({
      id: workspaceId,
      name: 'Test workspace',
      permissions: []
    })
    deci.stop()
  })
});
