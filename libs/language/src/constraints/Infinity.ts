import DeciNumber, {
  lessThanOrEqualTo as lessThanOrEqualToF,
  lessThan as lessThanF,
  ZERO,
} from '@decipad/number';
// eslint-disable-next-line no-restricted-imports
import { constraints as constraintTypes } from '@decipad/language-types';

export const isInfinity = (n: unknown): n is constraintTypes.Infinity => {
  return n === constraintTypes.inf || n === constraintTypes.minusInf;
};

// comparations

export const lessThanOrEqualTo = (
  a: constraintTypes.LogicNumber,
  b: constraintTypes.LogicNumber
): boolean => {
  if (a === constraintTypes.minusInf && b !== constraintTypes.minusInf) {
    return true;
  }
  if (b === constraintTypes.inf && a !== constraintTypes.inf) {
    return true;
  }
  if (!isInfinity(a) && !isInfinity(b)) {
    return lessThanOrEqualToF(a, b);
  }
  return false;
};

export const lessThan = (
  a: constraintTypes.LogicNumber,
  b: constraintTypes.LogicNumber
): boolean => {
  if (a === constraintTypes.minusInf && b !== constraintTypes.minusInf) {
    return true;
  }
  if (b === constraintTypes.inf && a !== constraintTypes.inf) {
    return true;
  }

  if (!isInfinity(a) && !isInfinity(b)) {
    return lessThanF(a, b);
  }
  return false;
};

export const greaterThanOrEqualTo = (
  a: constraintTypes.LogicNumber,
  b: constraintTypes.LogicNumber
) => lessThan(b, a);

export const greaterThan = (
  a: constraintTypes.LogicNumber,
  b: constraintTypes.LogicNumber
) => lessThanOrEqualTo(b, a);

export const equals = (
  a: constraintTypes.LogicNumber,
  b: constraintTypes.LogicNumber
): boolean => {
  if (isInfinity(a) || isInfinity(b)) {
    return a === b;
  }
  return a.equals(b);
};

// operations

export const add = (
  a: constraintTypes.LogicNumber,
  b: constraintTypes.LogicNumber
): constraintTypes.LogicNumber => {
  if (isInfinity(a) && !isInfinity(b)) {
    return a;
  }
  if (isInfinity(b) && !isInfinity(a)) {
    return b;
  }
  if (isInfinity(a) && isInfinity(b) && a === b) {
    return a;
  }
  if (isInfinity(a) || isInfinity(b)) {
    throw new Error(`Dont know how to add ${a.toString()} to ${b.toString()}`);
  }
  return a.add(b);
};

// eslint-disable-next-line complexity
export const sub = (
  a: constraintTypes.LogicNumber,
  b: constraintTypes.LogicNumber
): constraintTypes.LogicNumber => {
  if (isInfinity(a) && !isInfinity(b)) {
    return a;
  }
  if (isInfinity(b) && !isInfinity(a)) {
    return b;
  }
  if (isInfinity(a) && isInfinity(b) && a === b) {
    return a;
  }
  if (isInfinity(a) && isInfinity(b)) {
    if (a === b && b === constraintTypes.minusInf) {
      return constraintTypes.minusInf;
    }
    return constraintTypes.inf;
  }
  if (isInfinity(a) || isInfinity(b)) {
    throw new Error(
      `Dont know how to subtract ${a.toString()} to ${b.toString()}`
    );
  }
  return a.sub(b);
};

export const mul = (
  a: constraintTypes.LogicNumber,
  b: constraintTypes.LogicNumber
): constraintTypes.LogicNumber => {
  if (isInfinity(a) && isInfinity(b) && a === b) {
    return a;
  }
  if (isInfinity(a) || isInfinity(b)) {
    if (isInfinity(a)) {
      return a;
    }
    if (isInfinity(b)) {
      return b;
    }
    throw new Error(
      `Dont know how to multiply ${a.toString()} to ${b.toString()}`
    );
  }
  return a.mul(b);
};

// eslint-disable-next-line complexity
export const div = (
  a: constraintTypes.LogicNumber,
  b: constraintTypes.LogicNumber
): constraintTypes.LogicNumber => {
  if (isInfinity(a) && isInfinity(b)) {
    throw new Error('dont know how to divide two infinite numbers');
  }
  if (isInfinity(b) && !isInfinity(a)) {
    return ZERO;
  }
  if (isInfinity(a) && !isInfinity(b)) {
    return a;
  }
  if (
    b instanceof DeciNumber &&
    b.equals(ZERO) &&
    !isInfinity(a) &&
    !a.equals(ZERO)
  ) {
    if (a.compare(ZERO) < 0) {
      return constraintTypes.minusInf;
    }
    return constraintTypes.inf;
  }
  if (isInfinity(a) || isInfinity(b)) {
    throw new Error(
      `Dont know how to divide ${a.toString()} to ${b.toString()}`
    );
  }
  return a.div(b);
};

// min and nax

export const min = (
  ...ns: constraintTypes.LogicNumber[]
): constraintTypes.LogicNumber => {
  if (ns.length < 1) {
    throw new Error("don't know the minimum of an empty set");
  }

  // eslint-disable-next-line complexity
  return ns.reduce((a, b) => {
    if (isInfinity(a) && isInfinity(b) && a === b) {
      return a;
    }
    if (isInfinity(a) && !isInfinity(b)) {
      if (a === constraintTypes.minusInf) {
        return a;
      }
      return b;
    }

    if (isInfinity(b) && !isInfinity(a)) {
      if (b === constraintTypes.minusInf) {
        return b;
      }
      return a;
    }

    if (isInfinity(a) || isInfinity(b)) {
      if (a === constraintTypes.minusInf || b === constraintTypes.minusInf) {
        return constraintTypes.minusInf;
      }
      return constraintTypes.inf;
    }

    return a.compare(b) < 0 ? a : b;
  });
};

export const max = (
  ...ns: constraintTypes.LogicNumber[]
): constraintTypes.LogicNumber => {
  if (ns.length < 1) {
    throw new Error('dont know the maximum of an empty set');
  }

  // eslint-disable-next-line complexity
  return ns.reduce((a, b) => {
    if (isInfinity(a) && isInfinity(b) && a === b) {
      return a;
    }
    if (isInfinity(a) && !isInfinity(b)) {
      if (a === constraintTypes.inf) {
        return a;
      }
      return b;
    }

    if (isInfinity(b) && !isInfinity(a)) {
      if (b === constraintTypes.inf) {
        return b;
      }
      return a;
    }

    if (isInfinity(a) || isInfinity(b)) {
      if (a === constraintTypes.inf || b === constraintTypes.inf) {
        return constraintTypes.inf;
      }
      return constraintTypes.minusInf;
    }

    return a.compare(b) > 0 ? a : b;
  });
};
