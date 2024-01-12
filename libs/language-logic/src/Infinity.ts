import DeciNumber, {
  lessThanOrEqualTo as lessThanOrEqualToF,
  lessThan as lessThanF,
  ZERO,
} from '@decipad/number';
// eslint-disable-next-line no-restricted-imports
import { logic } from '@decipad/language-types';

export const isInfinity = (n: unknown): n is logic.Infinity => {
  return n === logic.inf || n === logic.minusInf;
};

// comparations

export const lessThanOrEqualTo = (
  a: logic.LogicNumber,
  b: logic.LogicNumber
): boolean => {
  if (a === logic.minusInf && b !== logic.minusInf) {
    return true;
  }
  if (b === logic.inf && a !== logic.inf) {
    return true;
  }
  if (!isInfinity(a) && !isInfinity(b)) {
    return lessThanOrEqualToF(a, b);
  }
  return false;
};

export const lessThan = (
  a: logic.LogicNumber,
  b: logic.LogicNumber
): boolean => {
  if (a === logic.minusInf && b !== logic.minusInf) {
    return true;
  }
  if (b === logic.inf && a !== logic.inf) {
    return true;
  }

  if (!isInfinity(a) && !isInfinity(b)) {
    return lessThanF(a, b);
  }
  return false;
};

export const greaterThanOrEqualTo = (
  a: logic.LogicNumber,
  b: logic.LogicNumber
) => lessThan(b, a);

export const greaterThan = (a: logic.LogicNumber, b: logic.LogicNumber) =>
  lessThanOrEqualTo(b, a);

export const equals = (a: logic.LogicNumber, b: logic.LogicNumber): boolean => {
  if (isInfinity(a) || isInfinity(b)) {
    return a === b;
  }
  return a.equals(b);
};

// operations

export const add = (
  a: logic.LogicNumber,
  b: logic.LogicNumber
): logic.LogicNumber => {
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
  a: logic.LogicNumber,
  b: logic.LogicNumber
): logic.LogicNumber => {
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
    if (a === b && b === logic.minusInf) {
      return logic.minusInf;
    }
    return logic.inf;
  }
  if (isInfinity(a) || isInfinity(b)) {
    throw new Error(
      `Dont know how to subtract ${a.toString()} to ${b.toString()}`
    );
  }
  return a.sub(b);
};

export const mul = (
  a: logic.LogicNumber,
  b: logic.LogicNumber
): logic.LogicNumber => {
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
  a: logic.LogicNumber,
  b: logic.LogicNumber
): logic.LogicNumber => {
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
      return logic.minusInf;
    }
    return logic.inf;
  }
  if (isInfinity(a) || isInfinity(b)) {
    throw new Error(
      `Dont know how to divide ${a.toString()} to ${b.toString()}`
    );
  }
  return a.div(b);
};

// min and nax

export const min = (...ns: logic.LogicNumber[]): logic.LogicNumber => {
  if (ns.length < 1) {
    throw new Error("don't know the minimum of an empty set");
  }

  // eslint-disable-next-line complexity
  return ns.reduce((a, b) => {
    if (isInfinity(a) && isInfinity(b) && a === b) {
      return a;
    }
    if (isInfinity(a) && !isInfinity(b)) {
      if (a === logic.minusInf) {
        return a;
      }
      return b;
    }

    if (isInfinity(b) && !isInfinity(a)) {
      if (b === logic.minusInf) {
        return b;
      }
      return a;
    }

    if (isInfinity(a) || isInfinity(b)) {
      if (a === logic.minusInf || b === logic.minusInf) {
        return logic.minusInf;
      }
      return logic.inf;
    }

    return a.compare(b) < 0 ? a : b;
  });
};

export const max = (...ns: logic.LogicNumber[]): logic.LogicNumber => {
  if (ns.length < 1) {
    throw new Error('dont know the maximum of an empty set');
  }

  // eslint-disable-next-line complexity
  return ns.reduce((a, b) => {
    if (isInfinity(a) && isInfinity(b) && a === b) {
      return a;
    }
    if (isInfinity(a) && !isInfinity(b)) {
      if (a === logic.inf) {
        return a;
      }
      return b;
    }

    if (isInfinity(b) && !isInfinity(a)) {
      if (b === logic.inf) {
        return b;
      }
      return a;
    }

    if (isInfinity(a) || isInfinity(b)) {
      if (a === logic.inf || b === logic.inf) {
        return logic.inf;
      }
      return logic.minusInf;
    }

    return a.compare(b) > 0 ? a : b;
  });
};
