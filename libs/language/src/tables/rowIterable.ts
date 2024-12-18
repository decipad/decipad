import { Value } from '@decipad/language-interfaces';

export const rowIterableFromColumns = (
  otherColumns: Map<string, Value.ColumnLikeValue>
) => {
  return async function* rowIterable() {
    const otherColumnsIterable = Object.fromEntries(
      await Promise.all(
        [...otherColumns.entries()].map(
          async ([columnName, columnValue]) =>
            [columnName, columnValue.values()] as const
        )
      )
    );

    outerLoop: while (true) {
      const acc: Record<string, Value.Value> = {};

      for (const [columnName, rowValue] of Object.entries(
        otherColumnsIterable
      )) {
        const value = await rowValue.next();

        if (value.done) {
          break outerLoop;
        } else {
          acc[columnName] = value.value;
        }
      }

      yield acc;
    }
  };
};

