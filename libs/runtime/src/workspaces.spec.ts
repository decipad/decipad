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

  // test('can subscribe and create a workspace', async (done) => {
  //   const deci = new DeciRuntime('TEST_ACTOR_ID');
  //   const workspaces = deci.workspaces.list();
  //   const expectedWorkspaces: Workspace[] = [];

  //   expect.assertions(3);

  //   workspaces.subscribe(({ loading, data: workspaces }) => {
  //     if (!loading) {
  //       expect(workspaces).toHaveLength(expectedWorkspaces.length);
  //       if (workspaces!.length > 0) {
  //         for (const i in expectedWorkspaces) {
  //           expect(workspaces![i]).toMatchObject(expectedWorkspaces[i]);
  //         }
  //       }
  //     }
  //   });

  //   const workspace: Workspace = {
  //     id: nanoid(),
  //     name: 'Test workspace',
  //     permissions: [],
  //   };
  //   expectedWorkspaces.push(workspace);

  //   await deci.workspaces.create(workspace);

  //   deci.stop();
  //   done();
  // });

  // test('can resubscribe and recreate the workspaces', (done) => {
  //   const deci = new DeciRuntime('TEST_ACTOR_ID');
  //   const workspaces = deci.workspaces.list();

  //   workspaces.subscribe(({ loading, data: workspaces }) => {
  //     if (!loading) {
  //       expect(workspaces).toHaveLength(1);
  //       expect(workspaces![0].name).toBe('Test workspace');
  //       done();
  //     }
  //   });

  //   deci.stop();
  // });

  // test('can create another workspace', async () => {
  //   const deci = new DeciRuntime('TEST_ACTOR_ID');
  //   const workspaces = deci.workspaces.list();

  //   expect.assertions(5);

  //   const expectedWorkspaceNames = ['Test workspace'];

  //   workspaces.subscribe(({ loading, data: workspaces }) => {
  //     if (!loading) {
  //       expect(workspaces).toHaveLength(expectedWorkspaceNames.length);
  //       workspaces!.forEach((workspace, i) =>
  //         expect(workspace!.name).toBe(expectedWorkspaceNames[i])
  //       );
  //     }
  //   });

  //   const permission = {
  //     id: nanoid(),
  //     role: `user:user_id`,
  //     isOwner: true,
  //     canRead: true,
  //     canWrite: true,
  //   };

  //   workspaceId = nanoid();
  //   const workspace: Workspace = {
  //     id: workspaceId,
  //     name: 'Test workspace 2',
  //     permissions: [permission],
  //   };

  //   expectedWorkspaceNames.push(workspace.name);

  //   await deci.workspaces.create(workspace);

  //   deci.stop();
  // });

  // test('can remove a workspace', async () => {
  //   const deci = new DeciRuntime('TEST_ACTOR_ID');
  //   const workspaces = deci.workspaces.list();

  //   const expectedWorkspaceNames = ['Test workspace', 'Test workspace 2'];
  //   let firstId = '';

  //   expect.assertions(6);

  //   workspaces.subscribe(({ loading, data: workspaces }) => {
  //     if (!loading) {
  //       expect(workspaces).toHaveLength(expectedWorkspaceNames.length);
  //       workspaces!.forEach((workspace, i) => {
  //         expect(workspace!.name).toBe(expectedWorkspaceNames[i]);
  //         if (!firstId) {
  //           firstId = workspace!.id;
  //         }
  //       });
  //     }
  //   });

  //   expect(firstId).not.toHaveLength(0);

  //   expectedWorkspaceNames.shift();
  //   await deci.workspaces.remove(firstId);

  //   deci.stop();
  // });

  // test('can update a workspace', async (done) => {
  //   const deci = new DeciRuntime('TEST_ACTOR_ID');

  //   await deci.workspaces.update(workspaceId, {
  //     name: 'Changed Test workspace 2',
  //   });

  //   const workspaces = deci.workspaces.list();
  //   workspaces.subscribe(({ loading, data: workspaces }) => {
  //     if (!loading) {
  //       expect(workspaces).toHaveLength(1);
  //       expect(workspaces![0].name).toBe('Changed Test workspace 2');
  //       deci.stop();
  //       done();
  //     }
  //   });
  // });
});
