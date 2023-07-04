import { Result, getExprRef, materializeResult } from '@decipad/computer';
import {
  CellValueType,
  useTEditorRef,
  MyElement,
  ELEMENT_TH,
  ELEMENT_DROPDOWN,
  ELEMENT_VARIABLE_DEF,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useComputer } from '@decipad/react-contexts';
import { useMemo } from 'react';
import { useResolved } from '@decipad/react-utils';
import { findNode } from '@udecode/plate';
import { DropdownOption } from '../types';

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

    const [categoryDefining] = nodeEntry;
    if (!('type' in categoryDefining)) {
      throw new Error('Expected node with `type` field');
    }

    const node = categoryDefining as MyElement;

    if (node.type === ELEMENT_TH) {
      if (!node.definedCategory) {
        return [];
      }

      return node.definedCategory.categoryItems.map((o) => ({
        ...o,
        focused: varName === getExprRef(o.id),
      }));
    }

    if (node.type === ELEMENT_VARIABLE_DEF && node.variant === 'dropdown') {
      return node.children[1].options.map((o) => ({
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
