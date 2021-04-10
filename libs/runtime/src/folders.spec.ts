import { nanoid } from 'nanoid';
import { DeciRuntime } from './';

describe('folders', () => {
  let workspaceId = '';
  let workspaceId2 = '';
  let folderId = '';

  beforeAll(async () => {
    // Make sure we have no workspaces
    const deci = new DeciRuntime('TEST_ACTOR_ID');
    const workspaces = deci.workspaces.list();
    const subscription = workspaces.subscribe(
      ({ loading, data: workspaces }) => {
        if (!loading) {
          expect(workspaces).toHaveLength(0);
        }
      }
    );

    subscription.unsubscribe();

    workspaceId = nanoid();

    const workspacePermission = {
      id: nanoid(),
      role: 'user:user_id',
      isOwner: true,
      canRead: true,
      canWrite: true,
    };

    const newWorkspace = {
      id: workspaceId,
      name: 'Workspace for folders',
      permissions: [workspacePermission],
    };

    await deci.workspaces.create(newWorkspace);

    const workspacePermission2 = {
      id: nanoid(),
      role: 'user:user_id',
      isOwner: true,
      canRead: true,
      canWrite: true,
    };

    workspaceId2 = nanoid();

    const newWorkspace2 = {
      id: workspaceId2,
      name: 'Workspace for folders 2',
      permissions: [workspacePermission2],
    };

    await deci.workspaces.create(newWorkspace2);

    deci.stop();
  });

  test('can create a folder', async () => {
    const deci = new DeciRuntime('TEST_ACTOR_ID');

    const folderPermission = {
      id: nanoid(),
      role: 'user:user_id',
      isOwner: true,
      canRead: true,
      canWrite: true,
    };

    folderId = nanoid();

    const folder = {
      id: folderId,
      name: 'Folder 1',
      workspaceId: workspaceId,
      permissions: [folderPermission],
    };

    await deci.folders.create(folder);

    deci.stop();
  });

  test('can list folders', () => {
    const deci = new DeciRuntime('TEST_ACTOR_ID');

    expect.assertions(2);
    const folders = deci.folders.listChildrenOf(workspaceId);
    folders.subscribe(({ loading, data: folders }) => {
      if (!loading) {
        expect(folders).toHaveLength(1);
        expect(folders![0].name).toBe('Folder 1');
      }
    });
    deci.stop();
  });

  test('can update folder name', async (done) => {
    const deci = new DeciRuntime('TEST_ACTOR_ID');

    await deci.folders.update(workspaceId, folderId, {
      name: 'new name for Folder 1',
    });

    const folders = deci.folders.listChildrenOf(workspaceId);
    folders.subscribe(({ loading, data: folders }) => {
      if (!loading) {
        expect(folders).toHaveLength(1);
        expect(folders![0].name).toBe('new name for Folder 1');
        deci.stop();
        done();
      }
    });
  });

  test('can move folder and update name', async (done) => {
    const deci = new DeciRuntime('TEST_ACTOR_ID');

    await deci.folders.update(workspaceId, folderId, {
      name: 'second new name for Folder 1',
      workspaceId: workspaceId2,
    });

    const folders = deci.folders.listChildrenOf(workspaceId);
    folders.subscribe(({ loading, data: folders }) => {
      if (!loading) {
        expect(folders).toHaveLength(0);
        const folders2 = deci.folders.listChildrenOf(workspaceId2);
        folders2.subscribe(({ loading, data: folders }) => {
          if (!loading) {
            expect(folders).toHaveLength(1);
            expect(folders![0].workspaceId).toBe(workspaceId2);
            expect(folders![0].name).toBe('second new name for Folder 1');
            deci.stop();
            done();
          }
        });
      }
    });
  });

  test('can simply move folder', async (done) => {
    const deci = new DeciRuntime('TEST_ACTOR_ID');

    await deci.folders.move(workspaceId2, folderId, workspaceId);

    const folders = deci.folders.listChildrenOf(workspaceId2);
    folders.subscribe(({ loading, data: folders }) => {
      if (!loading) {
        expect(folders).toHaveLength(0);
        const folders2 = deci.folders.listChildrenOf(workspaceId);
        folders2.subscribe(({ loading, data: folders }) => {
          if (!loading) {
            expect(folders).toHaveLength(1);
            expect(folders![0].workspaceId).toBe(workspaceId);
            expect(folders![0].name).toBe('second new name for Folder 1');
            deci.stop();
            done();
          }
        });
      }
    });
  });

  test('can remove folder', async () => {
    const deci = new DeciRuntime('TEST_ACTOR_ID');

    await deci.folders.remove(workspaceId, folderId);
  });

  test('can list folders', () => {
    const deci = new DeciRuntime('TEST_ACTOR_ID');

    expect.assertions(1);
    const folders = deci.folders.listChildrenOf(workspaceId);
    folders.subscribe(({ loading, data: folders }) => {
      if (!loading) {
        expect(folders).toHaveLength(0);
      }
    });
    deci.stop();
  });
});
