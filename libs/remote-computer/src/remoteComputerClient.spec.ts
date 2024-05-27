import { createRemoteComputerClient } from './RemoteComputerClient';
import { getIdentifiedBlocks } from './testUtils';

test('remote computer client', () => {
  const onError = (err: Error) => {
    throw err;
  };
  test('can push compute delta and observe results', async () => {
    const computer = await createRemoteComputerClient(onError);

    await computer.pushComputeDelta({
      program: {
        upsert: getIdentifiedBlocks('A = 1', 'B = 2', 'C = A + B'),
      },
    });

    computer.results$.observe().subscribe((results) => {
      expect(results).toEqual({
        A: 1,
        B: 2,
        C: 3,
      });
    });
  });
});
