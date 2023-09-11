import { Result } from '@decipad/computer';
import {
  ELEMENT_VARIABLE_DEF,
  CellValueType,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';

import { useMemo } from 'react';

import { DropdownOption } from '../types';
import { useMaterializedDropdownResult } from './useMaterializedDropdownResult';

interface UseDropDownConsumerProps {
  blockId: string | undefined;
  cellType: CellValueType | undefined;
}

interface UseDropDownConsumerResults {
  dropdownResult: Result.Result | undefined;
  dropdownOptions: DropdownOption[];
}

export const useDropdownConsumer = ({
  blockId,
  cellType,
}: UseDropDownConsumerProps): UseDropDownConsumerResults => {
  const editor = useTEditorRef();

  const materializedDropdownResult = useMaterializedDropdownResult(blockId);

  const dropdownOptions: DropdownOption[] = useMemo(() => {
    if (!cellType || cellType.kind !== 'dropdown') return [];

    const dropdown = editor.children.find((child) => child.id === cellType.id);
    if (!dropdown) {
      return [];
    }
    assertElementType(dropdown, ELEMENT_VARIABLE_DEF);
    if (dropdown.variant !== 'dropdown') return [];
    const { options } = dropdown.children[1];

    return options.map((o) => ({
      ...o,
      focused: blockId === o.id,
    }));
  }, [cellType, editor.children, blockId]);

  return useMemo(
    () => ({
      dropdownResult: materializedDropdownResult,
      dropdownOptions,
    }),
    [dropdownOptions, materializedDropdownResult]
  );
};
