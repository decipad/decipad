import { AST, Time, Type } from '..';
import { OverloadTypeName } from '../builtins/overloadBuiltin';
import { stringifyUnits } from './units';

export type ErrSpec =
  | {
      errType: 'free-form';
      url: string;
      message: string;
    }
  | {
      errType: 'missingVariable';
      url: string;
      missingVariable: [name: string];
    }
  | {
      errType: 'expectedButGot';
      url: string;
      expectedButGot: [Type | string, Type | string];
    }
  | {
      errType: 'expectedArgCount';
      url: string;
      expectedArgCount: [string, number, number];
    }
  | {
      errType: 'expectedUnit';
      url: string;
      expectedUnit: [AST.Units | null, AST.Units | null];
    }
  | {
      errType: 'unexpectedEmptyColumn';
      url: string;
    }
  | {
      errType: 'mismatchedSpecificity';
      url: string;
      expectedSpecificity: Time.Specificity;
      gotSpecificity: Time.Specificity;
    }
  | {
      errType: 'columnContainsInconsistentType';
      url: string;
      cellType: Type;
      got: Type;
    }
  | {
      errType: 'badOverloadedBuiltinCall';
      url: string;
      functionName: string;
      gotArgTypes: OverloadTypeName[];
    }
  | {
      errType: 'cannotConvertBetweenUnits';
      url: string;
      fromUnit: AST.Units;
      toUnit: AST.Units;
    }
  | {
      errType: 'cannotConvertToUnit';
      url: string;
      toUnit: AST.Units;
    }
  | {
      errType: 'unknownCategory';
      url: string;
      dimensionId: string | number;
    };

// exhaustive switch
// eslint-disable-next-line consistent-return
function specToString(spec: ErrSpec): string {
  switch (spec.errType) {
    case 'free-form': {
      return spec.message;
    }
    case 'missingVariable': {
      const [name] = spec.missingVariable;
      return `The variable ${name} is missing`;
    }
    case 'expectedButGot': {
      const [expected, got] = spec.expectedButGot.map((t) =>
        typeof t === 'string' ? t : t.toBasicString()
      );

      return `This operation requires a ${expected} and a ${got} was entered`;
    }
    case 'expectedUnit': {
      return 'This operation requires matching units';
    }
    case 'expectedArgCount': {
      const [fname, expected, got] = spec.expectedArgCount;

      return `The function ${fname} requires ${expected} parameters and ${got} parameters were entered`;
    }
    case 'unexpectedEmptyColumn': {
      return `Unexpected empty column`;
    }
    case 'mismatchedSpecificity': {
      const { expectedSpecificity, gotSpecificity } = spec;
      return `Expected time specific up to the ${expectedSpecificity}, but got ${gotSpecificity}`;
    }
    case 'columnContainsInconsistentType': {
      const { cellType, got } = spec;
      return `Column cannot contain both ${cellType.toBasicString()} and ${got.toBasicString()}`;
    }
    case 'badOverloadedBuiltinCall': {
      const gotArgTypes = spec.gotArgTypes
        .map((argType) => argType.replace('-', ' '))
        .join(', ');
      return `The function ${spec.functionName} cannot be called with (${gotArgTypes})`;
    }
    case 'cannotConvertBetweenUnits': {
      return `Don't know how to convert between units ${stringifyUnits(
        spec.fromUnit
      )} and ${stringifyUnits(spec.toUnit)}`;
    }
    case 'cannotConvertToUnit': {
      return `Cannot convert to unit ${stringifyUnits(spec.toUnit)}`;
    }
    case 'unknownCategory': {
      return `Unknown category ${spec.dimensionId}`;
    }
  }
}

export class InferError {
  spec: ErrSpec;

  constructor(spec: string | ErrSpec) {
    if (typeof spec === 'string') {
      this.spec = {
        errType: 'free-form',
        url: 'https://dev.decipad.com/docs/docs/language',
        message: spec,
      };
    } else {
      this.spec = spec;
    }
  }

  static missingVariable(varName: string) {
    return new InferError({
      errType: 'missingVariable',
      url: 'https://dev.decipad.com//docs/docs/language/name-assignment',
      missingVariable: [varName],
    });
  }

  static expectedButGot(
    expected: Type | string,
    got: Type | string
  ): InferError {
    return new InferError({
      errType: 'expectedButGot',
      url: 'https://dev.decipad.com/docs/docs/language',
      expectedButGot: [expected, got],
    });
  }

  static expectedArgCount(
    fname: string,
    expected: number,
    got: number
  ): InferError {
    return new InferError({
      errType: 'expectedArgCount',
      url: 'https://dev.decipad.com//docs/docs/language/calling-functions',
      expectedArgCount: [fname, expected, got],
    });
  }

  static expectedUnit(expected: AST.Units | null, got: AST.Units | null) {
    return new InferError({
      errType: 'expectedUnit',
      url: 'https://dev.decipad.com/docs/docs/language/composing-units',
      expectedUnit: [expected, got],
    });
  }

  static unexpectedEmptyColumn() {
    return new InferError({
      errType: 'unexpectedEmptyColumn',
      url: 'https://dev.decipad.com/docs/docs/language/lists',
    });
  }

  static mismatchedSpecificity(
    expectedSpecificity: Time.Specificity,
    gotSpecificity: Time.Specificity
  ) {
    return new InferError({
      errType: 'mismatchedSpecificity',
      url: 'https://dev.decipad.com/docs/docs/language',
      expectedSpecificity,
      gotSpecificity,
    });
  }

  static columnContainsInconsistentType(cellType: Type, got: Type) {
    return new InferError({
      errType: 'columnContainsInconsistentType',
      url: 'https://dev.decipad.com/docs/docs/language/lists#a-list-must-be-coherent',
      cellType,
      got,
    });
  }

  static badOverloadedBuiltinCall(
    functionName: string,
    gotArgTypes: OverloadTypeName[]
  ) {
    return new InferError({
      errType: 'badOverloadedBuiltinCall',
      url: 'https://dev.decipad.com/docs/docs/language',
      functionName,
      gotArgTypes,
    });
  }

  static cannotConvertBetweenUnits(fromUnit: AST.Units, toUnit: AST.Units) {
    return new InferError({
      errType: 'cannotConvertBetweenUnits',
      url: 'https://dev.decipad.com/docs/docs/language/converting-between-units',
      fromUnit,
      toUnit,
    });
  }

  static cannotConvertToUnit(toUnit: AST.Units) {
    return new InferError({
      errType: 'cannotConvertToUnit',
      url: 'https://dev.decipad.com/docs/docs/language/converting-between-units',
      toUnit,
    });
  }

  static unknownCategory(dimensionId: number | string) {
    return new InferError({
      errType: 'unknownCategory',
      url: 'https://dev.decipad.com/docs/docs/language/dimensions-and-freedom',
      dimensionId,
    });
  }

  get message() {
    return specToString(this.spec);
  }

  get url() {
    return this.spec.url;
  }
}
