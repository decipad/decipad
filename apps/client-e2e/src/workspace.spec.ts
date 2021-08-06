import { setUp } from './page-utils/Workspace';

describe('Workspace', () => {
  beforeAll(async () => {
    await setUp();
  });

  test('can create a new pad', async () => {});
  test.todo('can list pads');
  test.todo('can remove pad');
  test.todo('can duplicate pad');
  test.todo('can navigate to pad detail');
});
