import { Result, getExprRef, materializeResult } from '@decipad/computer';
import {
  ELEMENT_VARIABLE_DEF,
  CellValueType,
  useTEditorRef,
  MyElement,
  MyNodeEntry,
  ELEMENT_TH,
  ELEMENT_DROPDOWN,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useComputer } from '@decipad/react-contexts';
import { useMemo } from 'react';
import { useResolved } from '@decipad/react-utils';
import { DropdownOption } from '../types';
import { findNode } from '@udecode/plate';
import { getDefined } from '@decipad/utils';

interface UseDropDownConsumerProps {
  varName: string;
  cellType: CellValueType | undefined;
}

interface UseDropDownConsumerResults {
  dropdownResult: Result.Result | undefined;
  dropdownOptions: DropdownOption[];
}

export const useDropdownConsumer = ({
  varName,
  cellType,
}: UseDropDownConsumerProps): UseDropDownConsumerResults => {
  const computer = useComputer();
  const editor = useTEditorRef();

  const dropdownResult = computer.getVarResult$.use(varName)?.result;
  const materializedDropdownResult = useResolved(
    useMemo(
      () =>
        dropdownResult != null ? materializeResult(dropdownResult) : undefined,
      [dropdownResult]
    )
  );
  const dropdownOptions: DropdownOption[] = useMemo(() => {
    if (!cellType || cellType.kind !== 'dropdown') return [];

    const nodeEntry = findNode(editor, { match: { id: cellType.id } });

    if (!nodeEntry) {
      return [];
    }
    const [categoryDefining] = nodeEntry as MyNodeEntry;
    if (!('type' in categoryDefining)) {
      throw new Error('Expected node with `type` field');
    }

    const node = categoryDefining as MyElement;

    if (node.type === ELEMENT_TH) {
      assertElementType(categoryDefining, ELEMENT_TH);
      const category = getDefined(node.definedCategories).find(
        (c) => c.categoryId === cellType.id
      );

      if (!category) {
        return [];
      }

      return category.categoryItems.map((o) => ({
        ...o,
        focused: varName === getExprRef(o.id),
      }));
    }

    if (node.type === ELEMENT_DROPDOWN) {
      assertElementType(categoryDefining, ELEMENT_DROPDOWN);
      return node.options.map((o) => ({
        ...o,
        focused: varName === getExprRef(o.id),
      }));
    }
    return [];
  }, [editor, cellType, varName]);

  return useMemo(
    () => ({
      dropdownResult: materializedDropdownResult,
      dropdownOptions,
    }),
    [dropdownOptions, materializedDropdownResult]
  );
};
