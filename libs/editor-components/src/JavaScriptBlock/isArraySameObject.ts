const objectContructor = {}.constructor;

export function isArraySameObject(arr: Array<any>): arr is Array<object> {
  if (arr.length === 0) return true;

  const firstChild = arr[0];

  if (
    typeof firstChild !== 'object' ||
    firstChild.constructor !== objectContructor
  ) {
    return false;
  }

  for (const innerValue of Object.values(firstChild as object)) {
    if (
      typeof innerValue !== 'string' &&
      typeof innerValue !== 'boolean' &&
      typeof innerValue !== 'undefined' &&
      typeof innerValue !== 'number'
    ) {
      return false;
    }
  }

  const firstChildTypes = stringKeyAndType(arr[0]);
  for (let i = 1; i < arr.length; i += 1) {
    if (typeof arr[i] !== 'object' || arr[i].constructor !== objectContructor) {
      return false;
    }

    if (firstChildTypes !== stringKeyAndType(arr[i])) {
      return false;
    }
  }

  return true;
}

const stringKeyAndType = (obj: object) => {
  return JSON.stringify(Object.entries(obj).map(([k, v]) => [k, typeof v]));
};
