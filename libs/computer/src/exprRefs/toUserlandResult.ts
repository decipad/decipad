import { AnyResult } from 'libs/language/src/result';
import { Computer, ErrSpec, IdentifiedResult } from '..';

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

const toUserlandType = (
  type: AnyResult['type'],
  computer: Computer
): AnyResult['type'] => {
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
