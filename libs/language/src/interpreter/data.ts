import { getDefined } from '@decipad/utils';
import { Type as ArrowType } from '@apache-arrow/es5-cjs';
import { Realm } from './Realm';
import { DataTable } from '../data/DataTable';
import { Column, Value, Date } from './Value';

type Scalar = number | string | boolean | Date;

interface ToStringable {
  toString: () => string;
}

export async function evaluateData(
  realm: Realm,
  data: DataTable
): Promise<Value> {
  return realm.stack.withPush(async () => {
    const colNames: string[] = [];
    const colValues: Value[] = [];

    for (let colIndex = 0; colIndex < data.numCols; colIndex += 1) {
      const column = getDefined(
        data.getColumnAt(colIndex),
        `expected column at ${colIndex}`
      );
      // TODO: Here we're extracting the values and copying them to a column.
      // TODO: This is extremely innefficient. We should instead use values in the table directly.
      const values: Scalar[] = [];
      for (let rowIndex = 0; rowIndex < column.length; rowIndex += 1) {
        values.push(fromArrow(column.type, column.get(rowIndex)));
      }
      colValues.push({
        cardinality: values.length,
        getData: () => values,
      });
    }

    return Column.fromNamedValues(colValues, colNames);
  });
}

function fromArrow(_type: ArrowType, arrowValue: Scalar): Scalar {
  let type: ArrowType | string = _type;
  if (
    typeof _type === 'object' &&
    typeof (_type as ToStringable).toString === 'function'
  ) {
    type = (_type as ToStringable).toString();
  }
  switch (type) {
    case 'Bool':
    case ArrowType.Bool:
    case 'Float':
    case 'Float16':
    case 'Float32':
    case 'Float64':
    case 'Utf8':
    case ArrowType.Float:
    case ArrowType.Float16:
    case ArrowType.Float32:
    case ArrowType.Float64:
    case ArrowType.Utf8:
      return arrowValue;
    // TODO: all the other date specificities
    case 'Date64<DAY>':
    case ArrowType.DateDay:
      return Date.fromDateAndSpecificity(arrowValue as number, 'day');
    case 'Date64<MILLISECOND>':
    case ArrowType.DateMillisecond:
      return Date.fromDateAndSpecificity(arrowValue as number, 'time');
    default:
      throw new Error(`don't know how to translate arrow type ${type}`);
  }
}
