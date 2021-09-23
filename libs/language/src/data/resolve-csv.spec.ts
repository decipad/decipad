import { resolveCsv } from './resolve-csv';

async function* strToAsyncIter(str: string) {
  yield Uint8Array.from(str.split('').map((char) => char.charCodeAt(0)));
}

it('resolves csv', async () => {
  expect(
    await resolveCsv(strToAsyncIter('Col1,Col2\n123,456'))
  ).toMatchInlineSnapshot();
});
