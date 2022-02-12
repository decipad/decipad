import { ExternalData } from '..';

export function fakeFetch(
  data: Buffer,
  contentType: string
): ExternalData.FetchResult {
  const result: AsyncIterable<Uint8Array> = {
    [Symbol.asyncIterator]() {
      let replied = false;
      return {
        async next() {
          if (replied) {
            return { done: true, value: undefined };
          }

          // TODO: for now, we fetch the entire document at once.
          // In the future, we should do it chunk by chunk.
          const result = data;
          replied = true;

          return { value: result };
        },
      };
    },
  };

  return {
    contentType,
    result,
  };
}
