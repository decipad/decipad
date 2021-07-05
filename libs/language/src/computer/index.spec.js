import { lastValueFrom, of } from 'rxjs';
import { toArray } from 'rxjs/operators';
import { makeComputer } from '.';

jest.mock('./Computer', () => ({
  Computer: class {
    async compute(program) {
      if (program.startsWith('wait')) {
        await new Promise((resolve) => setTimeout(resolve, 10));
      }

      return 'res-' + program;
    }
    cursorPosToValueLocation() {
      return null;
    }
  },
}));

const runThroughMock = async (things) => {
  const thingsStream = of(...things).pipe(makeComputer(), toArray());

  return await lastValueFrom(thingsStream);
};

it('can run requests through a computer', async () => {
  expect(await runThroughMock(['one', 'two'])).toEqual(['res-one', 'res-two']);
});
