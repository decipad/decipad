import { singular } from 'pluralize';
import { Realm } from './Realm';
import { Expression, Units } from '../parser/ast-types';
import { convertTimeQuantityTo, Time } from '../date';
import { evaluate } from './evaluate';
import { fromJS, Value, TimeQuantity } from './Value';
import { stringifyUnits } from '../type/units';

export async function evaluateAs(
  realm: Realm,
  expression: Expression,
  units: Units
): Promise<Value> {
  const evalResult = await evaluate(realm, expression);

  if (units.length > 1) {
    throw new TypeError(`Don't know how to convert to composed unit $`);
  }

  const unitAsString = units[0].unit;

  if (evalResult instanceof TimeQuantity) {
    return fromJS(
      convertTimeQuantityTo(
        evalResult as TimeQuantity,
        singular(unitAsString) as Time.Unit
      )
    );
  }

  const evalResultData = evalResult.getData();
  if (typeof evalResultData === 'number') {
  }

  throw new TypeError(
    `Don't know how to convert value to ${stringifyUnits(units)}`
  );
}
