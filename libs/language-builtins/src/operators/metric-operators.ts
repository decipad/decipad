// eslint-disable-next-line no-restricted-imports
import { metric, Type, Value } from '@decipad/language-types';
import { BuiltinSpec } from '../types';
import { getDefined } from '@decipad/utils';

export const metricOperators: Record<string, BuiltinSpec> = {
  metric: {
    argCount: [1, 2],
    functorNoAutomap: async ([type1, type2]) => {
      if (type2) {
        return (
          await Type.combine(
            (await (await type1.isColumn()).reduced()).isDate(),
            (await (await type2.isColumn()).reduced()).isScalar('number')
          )
        ).mapType(async (cellType) =>
          metric(getDefined((await type1.reduced()).date), cellType)
        );
      }
      return (await type1.isTable()).mapType(async (t) => {
        if (t.columnTypes?.length !== 2) {
          return t.withErrorCause('metric: expected table with 2 columns');
        }
        return (
          await Type.combine(
            t.columnTypes[0].isDate(),
            t.columnTypes[1].isScalar('number')
          )
        ).mapType((t2) => metric(getDefined(t.columnTypes?.[0].date), t2));
      });
    },
    fnValuesNoAutomap: async ([value1, value2]) => {
      if (value2) {
        return Value.Metric.from(
          Value.getColumnLike(value1),
          Value.getColumnLike(value2)
        );
      }
      const table = Value.getTableValue(value1);
      return Value.Metric.from(
        getDefined(table.columns[0]),
        getDefined(table.columns[1])
      );
    },
  },
};
