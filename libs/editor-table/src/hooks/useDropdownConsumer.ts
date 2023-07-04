import { Result, getExprRef, materializeResult } from '@decipad/computer';
import {
  CellValueType,
  useTEditorRef,
  MyElement,
  ELEMENT_TH,
  ELEMENT_VARIABLE_DEF,
  TableHeaderCategory,
} from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { useMemo } from 'react';
import { useResolved } from '@decipad/react-utils';
import { findNode } from '@udecode/plate';

interface UseDropDownConsumerProps {
  varName: string;
  cellType: CellValueType | undefined;
}

export interface UseDropDownConsumerResults {
  dropdownResult: Result.Result | undefined;
  category: TableHeaderCategory | undefined;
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

  const category = useMemo((): TableHeaderCategory | undefined => {
    if (!cellType || cellType.kind !== 'dropdown') return;

    const nodeEntry = findNode(editor, { match: { id: cellType.id } });
    if (!nodeEntry) return;

    const [categoryDefining] = nodeEntry;
    if (!('type' in categoryDefining)) {
      throw new Error('Expected node with `type` field');
    }

    const node = categoryDefining as MyElement;

    if (node.type === ELEMENT_TH) {
      if (!node.definedCategory) return;

      return {
        type: node.definedCategory.type,
        originId: node.id,
        categoryItems: node.definedCategory.categoryItems.map((o) => ({
          ...o,
          focused: varName === getExprRef(o.id),
        })),
      };
    }

    if (node.type === ELEMENT_VARIABLE_DEF && node.variant === 'dropdown') {
      return {
        type: node.coerceToType?.kind === 'string' ? 'string' : 'number',
        originId: node.id,
        categoryItems: node.children[1].options,
      };
    }
    return undefined;
  }, [editor, cellType, varName]);

  return useMemo(
    () => ({
      dropdownResult: materializedDropdownResult,
      category,
    }),
    [materializedDropdownResult, category]
  );
};
