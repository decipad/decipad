import { updateParse } from './parse';

it('parses only the necessary parts', () => {
  const program = [
    {
      id: '0',
      source: 'A = 1',
    },
  ];
  const firstParse = updateParse(program);
  expect(firstParse).toMatchObject([
    {
      id: '0',
      block: {
        args: [{ type: 'assign' }],
      },
    },
  ]);

  // Will return the exact same object
  expect(updateParse(program, firstParse)[0]).toBe(firstParse[0]);

  // Will return a different object
  program[0].source = 'A = 2';
  expect(updateParse(program, firstParse)[0]).not.toBe(firstParse[0]);
});
