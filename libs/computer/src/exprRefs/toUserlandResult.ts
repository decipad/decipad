import { AnyResult } from 'libs/language/src/result';
import { Computer, ErrSpec, IdentifiedResult, Unit } from '..';

const translateIdentifier = (
  identifier: string,
  computer: Computer
): string => {
  return computer.latestExprRefToVarNameMap.get(identifier) ?? identifier;
};

const toUserlandError = (err: ErrSpec, computer: Computer): ErrSpec => {
  switch (err.errType) {
    case 'bad-overloaded-builtin-call': {
      return {
        ...err,
        functionName: translateIdentifier(err.functionName, computer),
      };
    }
    case 'formula-cannot-call-itself': {
      return {
        ...err,
        fname: translateIdentifier(err.fname, computer),
      };
    }
    case 'expected-arg-count': {
      return {
        ...err,
        expectedArgCount: [
          translateIdentifier(err.expectedArgCount[0], computer),
          ...(err.expectedArgCount.slice(1) as [number, number]),
        ],
      };
    }
  }
  return err;
};

const toUserlandUnit = <T extends Unit[] | null | undefined>(
  units: T,
  computer: Computer
): T => {
  if (units == null) {
    return units;
  }
  return units.map((unit) => {
    if (!unit.quality) {
      return unit;
    }
    return {
      ...unit,
      quality: translateIdentifier(unit.quality, computer),
    };
  }) as T;
};

const toUserlandType = (
  type: AnyResult['type'],
  computer: Computer
): AnyResult['type'] => {
  if (type.kind === 'table' || type.kind === 'materialized-table') {
    return {
      ...type,
      columnTypes: type.columnTypes.map((colType) =>
        toUserlandType(colType, computer)
      ),
    };
  }
  if (type.kind === 'column') {
    return {
      ...type,
      cellType: toUserlandType(type.cellType, computer),
    };
  }
  if (type.kind === 'number' && type.unit) {
    return {
      ...type,
      unit: type.unit && toUserlandUnit(type.unit, computer),
    };
  }
  if (type.kind === 'type-error') {
    return {
      ...type,
      errorCause: toUserlandError(type.errorCause, computer),
    };
  }
  return type;
};

export const toUserlandResult = (
  result: IdentifiedResult,
  computer: Computer
): IdentifiedResult => ({
  ...result,
  result: {
    ...result.result,
    type: toUserlandType(result.result.type, computer),
  },
});
