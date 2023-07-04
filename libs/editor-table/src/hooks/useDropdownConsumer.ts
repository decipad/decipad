import { Result, getExprRef, materializeResult } from '@decipad/computer';
import {
  CellValueType,
  useTEditorRef,
  MyElement,
  ELEMENT_TH,
  ELEMENT_VARIABLE_DEF,
  TableHeaderCategory,
  TableHeaderElement,
} from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { useCallback, useMemo } from 'react';
import { useResolved } from '@decipad/react-utils';
import { findNode, setNodes } from '@udecode/plate';
import { Path } from 'slate';
import { nanoid } from 'nanoid';

interface UseDropDownConsumerProps {
  varName: string;
  headerElement: TableHeaderElement | undefined;
  path: Path | undefined;
  cellType: CellValueType | undefined;
}

export interface UseDropDownConsumerResults {
  dropdownResult: Result.Result | undefined;
  category: TableHeaderCategory | undefined;
  onAddOption: (optionValue: string) => void;
}

export const useDropdownConsumer = ({
  varName,
  headerElement,
  path,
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

  const onAddOption = useCallback<UseDropDownConsumerResults['onAddOption']>(
    (optionValue) => {
      if (!headerElement) return;
      if (!path) return;

      const headerPath = [...path];
      headerPath[1] = 1;

      setNodes(
        editor,
        {
          definedCategory: {
            originId: headerElement.id,
            type: 'string',
            categoryItems: [
              ...(headerElement.definedCategory?.categoryItems ?? []),
              {
                id: nanoid(),
                value: optionValue,
              },
            ],
          },
        } satisfies Partial<TableHeaderElement>,
        { at: headerPath }
      );
    },
    [editor, headerElement, path]
  );

  return useMemo(
    () => ({
      dropdownResult: materializedDropdownResult,
      category,
      onAddOption,
    }),
    [materializedDropdownResult, category, onAddOption]
  );
};
