import { Result, Value } from '@decipad/language-interfaces';

export const singleColumnMeta = (
  column: Value.Value[]
): Result.Result['meta'] => {
  return () => ({
    labels: Promise.all([
      Promise.all(column.map(async (value) => value.getData())).then((data) =>
        data.map((value) => value?.toString() ?? '')
      ),
    ]),
  });
};
