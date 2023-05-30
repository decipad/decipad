import { TableHeaderElement, useTEditorRef } from '@decipad/editor-types';
import { useEffect } from 'react';
import { usePathMutatorCallback } from '@decipad/editor-hooks';
import { useComputer } from '@decipad/react-contexts';
import type { Path } from 'slate';

export const useTableHeaderCellDropdownNames = (
  element: TableHeaderElement,
  path?: Path
): Array<[string, string]> => {
  const editor = useTEditorRef();
  const computer = useComputer();

  // Fetch category results from the computer
  const dropDownNames = computer.getSpecialResults$.useWithSelector(
    (items) => items.filter((i) => i.definesVariable),
    'category'
  );

  const mutateDropdownType = usePathMutatorCallback(editor, path, 'cellType');

  return dropDownNames.map((result) => [result.id, result.definesVariable!]);
};
