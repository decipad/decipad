import { setUp, getPadContent } from './page-utils/Pad';

describe('pad content', () => {
  beforeAll(async () => await setUp());

  it('starts with an empty title and an empty body', async () => {
    expect(await getPadContent()).toMatchObject([
      { type: 'h1', text: '' },
      { type: 'p', text: '' },
    ]);
  });
});
