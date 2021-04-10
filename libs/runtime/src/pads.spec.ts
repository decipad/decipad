import { nanoid } from 'nanoid';
import { DeciRuntime } from './';

describe('pads', () => {
  let workspaceId = '';
  let workspaceId2 = '';
  let folderId = '';
  let folderId2 = '';
  let padId = '';

  beforeAll(async () => {
    // Make sure we have no workspaces
    const deci = new DeciRuntime('TEST_ACTOR_ID');
    const workspaces = deci.workspaces.list();
    const subscription = workspaces.subscribe((workspaces) => {
      expect(workspaces).toHaveLength(0);
    });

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

    workspaceId2 = nanoid();

    const workspacePermission2 = {
      id: nanoid(),
      role: 'user:user_id',
      isOwner: true,
      canRead: true,
      canWrite: true,
    };

    const newWorkspace2 = {
      id: workspaceId2,
      name: 'Workspace for folders',
      permissions: [workspacePermission2],
    };

    await deci.workspaces.create(newWorkspace2);

    deci.stop();
  });

  beforeAll(async () => {
    // create a folder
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

    folderId2 = nanoid();

    const folderPermission2 = {
      id: nanoid(),
      role: 'user:user_id',
      isOwner: true,
      canRead: true,
      canWrite: true,
    };

    folderId = nanoid();

    const folder2 = {
      id: folderId2,
      name: 'Folder 1',
      workspaceId: workspaceId,
      permissions: [folderPermission2],
    };

    await deci.folders.create(folder2);

    deci.stop();
  });

  test('can list pads', (done) => {
    const deci = new DeciRuntime('TEST_ACTOR_ID');

    const pads = deci.pads.listChildrenOf(workspaceId, folderId);
    pads.subscribe(({ loading, data: pads }) => {
      if (!loading) {
        expect(pads).toHaveLength(0);
        deci.stop();
        done();
      }
    });
  });

  test('can add a pad', async () => {
    const deci = new DeciRuntime('TEST_ACTOR_ID');

    padId = nanoid();

    const pad = {
      id: padId,
      name: 'Pad 1',
      workspaceId,
      folderId,
      lastUpdatedAt: new Date(),
    };

    await deci.pads.create(pad);

    deci.stop();
  });

  test('pad is there', (done) => {
    const deci = new DeciRuntime('TEST_ACTOR_ID');

    const pads = deci.pads.listChildrenOf(workspaceId, folderId);
    pads.subscribe(({ loading, data: pads }) => {
      if (!loading) {
        expect(pads).toHaveLength(1);
        expect(pads![0].name).toBe('Pad 1');
        deci.stop();
        done();
      }
    });
  });

  test('can rename a pad', async (done) => {
    const deci = new DeciRuntime('TEST_ACTOR_ID');

    await deci.pads.update(padId, { name: 'new pad name' });

    const pads = deci.pads.listChildrenOf(workspaceId, folderId);
    pads.subscribe(({ loading, data: pads }) => {
      if (!loading) {
        expect(pads).toHaveLength(1);
        expect(pads![0].id).toBe(padId);
        expect(pads![0].name).toBe('new pad name');
        deci.stop();
        done();
      }
    });
  });

  test('can move a pad', async (done) => {
    const deci = new DeciRuntime('TEST_ACTOR_ID');
    await deci.pads.move(padId, workspaceId2, folderId2);

    const pads = deci.pads.listChildrenOf(workspaceId, folderId);
    pads.subscribe(({ loading, data: pads }) => {
      if (!loading) {
        expect(pads).toHaveLength(0);

        const pads2 = deci.pads.listChildrenOf(workspaceId2, folderId2);
        pads2.subscribe(({ loading, data: pads }) => {
          if (!loading) {
            expect(pads).toHaveLength(1);
            expect(pads![0].id).toBe(padId);
            expect(pads![0].name).toBe('new pad name');
            deci.stop();
            done();
          }
        });
      }
    });
  });

  test('can remove pad', async (done) => {
    const deci = new DeciRuntime('TEST_ACTOR_ID');

    await deci.pads.remove(padId);

    const pads = deci.pads.listChildrenOf(workspaceId2, folderId2);
    pads.subscribe(({ loading, data: pads }) => {
      if (!loading) {
        expect(pads).toHaveLength(0);
        deci.stop();
        done();
      }
    });
  });
});
