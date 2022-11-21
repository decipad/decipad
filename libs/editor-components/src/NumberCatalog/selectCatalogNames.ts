import { AutocompleteName } from '@decipad/computer';

export const selectCatalogNames = (
  items: AutocompleteName[]
): Array<AutocompleteName> => {
  return items.filter(
    ({ kind, type, name, blockId }) =>
      kind === 'variable' &&
      name &&
      blockId &&
      ['boolean', 'date', 'number', 'string', 'range'].includes(type.kind)
  );
};
