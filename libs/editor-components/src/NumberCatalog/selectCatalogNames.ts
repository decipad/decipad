import { AutocompleteName } from '@decipad/computer';

const acceptKinds = new Set(['boolean', 'date', 'number', 'string', 'range']);

export const selectCatalogNames = (
  items: AutocompleteName[]
): Array<AutocompleteName> =>
  items.filter(
    ({ kind, type, name, blockId }) =>
      kind === 'variable' && name && blockId && acceptKinds.has(type.kind)
  );
