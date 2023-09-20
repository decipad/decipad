import { once } from '@decipad/utils';
import stringify from 'json-stringify-safe';
import { JSONPatchISOFormat, create, formatters } from 'jsondiffpatch';
import md5 from 'md5';

export const diff = once(() => {
  const differ = create({
    propertyFilter: (name: string) => !name.startsWith('_'),
    objectHash: (obj: Record<string, unknown>) =>
      obj.id ? obj.id : md5(stringify(obj), { asString: true }),
    arrays: {
      detectMove: true,
    },
    textDiff: {
      minLength: 5,
    },
  });

  return (left: unknown, right: unknown): JSONPatchISOFormat => {
    const ops = differ.diff(left, right);
    if (ops) {
      return formatters.jsonpatch.format(ops, left);
    }
    return [];
  };
});
