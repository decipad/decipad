import { Result, getExprRef, materializeResult } from '@decipad/computer';
import {
  CellValueType,
  useTEditorRef,
  MyElement,
  ELEMENT_TH,
  ELEMENT_VARIABLE_DEF,
  TableHeaderCategory,
  TableHeaderElement,
  MyNode,
} from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { useCallback, useMemo, useState } from 'react';
import { useResolved } from '@decipad/react-utils';
import { findNode, setNodes } from '@udecode/plate';
import { Path } from 'slate';
import { nanoid } from 'nanoid';
import {
  UseElementObserverCallback,
  useElementObserver,
} from '@decipad/editor-components';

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

  const categoryNodeType = useMemo((): MyElement | undefined => {
    if (!cellType || cellType.kind !== 'dropdown') return;
    const nodeEntry = findNode<MyElement>(editor, {
      match: { id: cellType.id },
    });
    if (!nodeEntry) return;

    const [node] = nodeEntry;
    return node;
  }, [cellType, editor]);

  const [category, setCategory] = useState<TableHeaderCategory | undefined>(
    undefined
  );

  const categoryNodeObserver = useCallback<UseElementObserverCallback>(
    (value) => {
      if (!categoryNodeType) return;
      if (
        !(
          categoryNodeType.type === ELEMENT_TH &&
          categoryNodeType.definedCategory
        )
      )
        return;

      if (value === 'on_mount') {
        setCategory(categoryNodeType.definedCategory);
      } else if (
        value.element.type === ELEMENT_TH &&
        value.element.definedCategory
      ) {
        setCategory(value.element.definedCategory);
      }
    },
    [categoryNodeType]
  );

  useElementObserver(
    categoryNodeObserver,
    editor,
    categoryNodeType?.type,
    categoryNodeType?.id
  );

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
