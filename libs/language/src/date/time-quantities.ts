import Fraction from '@decipad/fraction';
import { Time, timeUnitToJSDateUnit, TimeQuantity, toLuxonUTC } from '.';
import { getDefined } from '../utils';

export const convertToMs: Partial<Record<Time.Unit, bigint>> = {
  week: BigInt(7 * 24 * 60 * 60 * 1000),
  day: BigInt(24 * 60 * 60 * 1000),
  hour: BigInt(60 * 60 * 1000),
  minute: BigInt(60 * 1000),
  second: BigInt(1000),
  millisecond: BigInt(1),
};

const addSingleQuantity = (
  date: bigint,
  quantity: bigint,
  timeUnit: Time.Unit
): bigint => {
  const [composedUnit, compositeMultiplier] = getDefined(
    timeUnitToJSDateUnit[timeUnit],
    `bad time unit ${timeUnit}`
  );

  const added = toLuxonUTC(date).plus({
    [composedUnit]: Number(BigInt(quantity) * compositeMultiplier),
  });

  return BigInt(added.toMillis());
};

export const addTimeQuantity = (date: bigint, quantities: TimeQuantity) =>
  Array.from(quantities.timeUnits.entries()).reduce(
    (date, [unit, quant]) => addSingleQuantity(date, quant, unit),
    date
  );

export const addTimeQuantities = (
  quantities1: TimeQuantity,
  quantities2: TimeQuantity
): TimeQuantity => {
  const quantitiesMap = new Map<Time.Unit, bigint>(quantities1.timeUnits);
  for (const [unit, value] of quantities2.timeUnits.entries()) {
    const existing = quantitiesMap.get(unit);
    if (existing != null) {
      quantitiesMap.set(unit, existing + value);
    } else {
      quantitiesMap.set(unit, value);
    }
  }
  return new TimeQuantity(quantitiesMap);
};

export const negateTimeQuantity = (quantity: TimeQuantity) => {
  const retMap = new Map();

  quantity.timeUnits.forEach((quantity, unit) => {
    retMap.set(unit, -quantity);
  });

  return new TimeQuantity(retMap);
};

export const convertTimeQuantityTo = (
  quantity: TimeQuantity,
  convertTo: Time.Unit
): Fraction => {
  if (
    quantity.timeUnitsDiff &&
    quantity.timeUnitsDiff.size === 1 &&
    quantity.timeUnitsDiff.has(convertTo)
  ) {
    return new Fraction(quantity.timeUnitsDiff.get(convertTo) as bigint);
  }
  const { timeUnits } = quantity;
  if (timeUnits.size === 0) {
    return new Fraction(0);
  }
  if (timeUnits.size === 1 && timeUnits.has(convertTo)) {
    return new Fraction(timeUnits.get(convertTo) as bigint);
  }

  let accInMs = 0n;
  for (const [unit, value] of timeUnits.entries()) {
    const convertRatio = convertToMs[unit];
    if (!convertRatio) {
      throw new TypeError(
        `time quantity: don't know how to convert from ${unit}`
      );
    }
    accInMs += value * convertRatio;
  }

  const convertRatio = convertToMs[convertTo];
  if (!convertRatio) {
    throw new TypeError(
      `time quantity: don't know how to convert time quantity to ${convertTo}`
    );
  }

  return new Fraction(accInMs, convertRatio);
};
