import { nanoid } from 'nanoid';
import { DeciRuntime } from './';

describe('workspaces', () => {
  let workspaceId = '';
  test('can subscribe and remove subscription', (done) => {
    const deci = new DeciRuntime(nanoid());
    const workspaces = deci.workspaces.list();
    workspaces.subscribe(({ loading, data: workspaces }) => {
      if (!loading) {
        expect(workspaces).toHaveLength(0);
        deci.stop();
        done();
      }
    });
  });

  test('can subscribe and create a workspace', async (done) => {
    const deci = new DeciRuntime('TEST_ACTOR_ID');
    const workspaces = deci.workspaces.list();
    const expectedWorkspaces: Workspace[] = [];

    expect.assertions(3);

    workspaces.subscribe(({ loading, data: workspaces }) => {
      if (!loading) {
        expect(workspaces).toHaveLength(expectedWorkspaces.length);
        if (workspaces!.length > 0) {
          for (const i in expectedWorkspaces) {
            expect(workspaces![i]).toMatchObject(expectedWorkspaces[i]);
          }
        }
      }
    });

    const permission = {
      id: nanoid(),
      role: `user:user_id`,
      isOwner: true,
      canRead: true,
      canWrite: true,
    };

    const workspace: Workspace = {
      id: nanoid(),
      name: 'Test workspace',
      permissions: [permission],
    };
    expectedWorkspaces.push(workspace);

    await deci.workspaces.create(workspace);

    deci.stop();
    done();
  });

  test('can resubscribe and recreate the workspaces', (done) => {
    const deci = new DeciRuntime('TEST_ACTOR_ID');
    const workspaces = deci.workspaces.list();

    workspaces.subscribe(({ loading, data: workspaces }) => {
      if (!loading) {
        expect(workspaces).toHaveLength(1);
        expect(workspaces![0].name).toBe('Test workspace');
        done();
      }
    });

    deci.stop();
  });

  test('can create another workspace', async () => {
    const deci = new DeciRuntime('TEST_ACTOR_ID');
    const workspaces = deci.workspaces.list();

    expect.assertions(5);

    const expectedWorkspaceNames = ['Test workspace'];

    workspaces.subscribe(({ loading, data: workspaces }) => {
      if (!loading) {
        expect(workspaces).toHaveLength(expectedWorkspaceNames.length);
        workspaces!.forEach((workspace, i) =>
          expect(workspace!.name).toBe(expectedWorkspaceNames[i])
        );
      }
    });

    const permission = {
      id: nanoid(),
      role: `user:user_id`,
      isOwner: true,
      canRead: true,
      canWrite: true,
    };

    workspaceId = nanoid();
    const workspace: Workspace = {
      id: workspaceId,
      name: 'Test workspace 2',
      permissions: [permission],
    };

    expectedWorkspaceNames.push(workspace.name);

    await deci.workspaces.create(workspace);

    deci.stop();
  });

  test('can remove a workspace', async () => {
    const deci = new DeciRuntime('TEST_ACTOR_ID');
    const workspaces = deci.workspaces.list();

    const expectedWorkspaceNames = ['Test workspace', 'Test workspace 2'];
    let firstId = '';

    expect.assertions(6);

    workspaces.subscribe(({ loading, data: workspaces }) => {
      if (!loading) {
        expect(workspaces).toHaveLength(expectedWorkspaceNames.length);
        workspaces!.forEach((workspace, i) => {
          expect(workspace!.name).toBe(expectedWorkspaceNames[i]);
          if (!firstId) {
            firstId = workspace!.id;
          }
        });
      }
    });

    expect(firstId).not.toHaveLength(0);

    expectedWorkspaceNames.shift();
    await deci.workspaces.remove(firstId);

    deci.stop();
  });

  test('can update a workspace', async (done) => {
    const deci = new DeciRuntime('TEST_ACTOR_ID');

    await deci.workspaces.update(workspaceId, {
      name: 'Changed Test workspace 2',
    });

    const workspaces = deci.workspaces.list();
    workspaces.subscribe(({ loading, data: workspaces }) => {
      if (!loading) {
        expect(workspaces).toHaveLength(1);
        expect(workspaces![0].name).toBe('Changed Test workspace 2');
        deci.stop();
        done();
      }
    });
  });
});
