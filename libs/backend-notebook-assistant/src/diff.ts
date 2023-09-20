import { getDefined, once } from '@decipad/utils';
import stringify from 'json-stringify-safe';
import { create, formatters } from 'jsondiffpatch';
import md5 from 'md5';

export const diff = once(() => {
  const differ = create({
    propertyFilter: (name: string) => !name.startsWith('_'),
    objectHash: (obj: Record<string, unknown>) =>
      obj.id ? obj.id : md5(stringify(obj)),
    arrays: {
      detectMove: true,
    },
    textDiff: {
      minLength: 5,
    },
  });

  return (left: unknown, right: unknown) =>
    formatters.jsonpatch.format(getDefined(differ.diff(left, right)), left);
});
