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
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useResolved } from '@decipad/react-utils';
import { findNode, getNode, setNodes } from '@udecode/plate';
import { Path } from 'slate';
import { nanoid } from 'nanoid';
import { ElementObserverFactory } from '@decipad/editor-components';

interface UseDropDownConsumerProps {
  varName: string;
  path: Path | undefined;
  cellType: CellValueType | undefined;
}

export interface UseDropDownConsumerResults {
  dropdownResult: Result.Result | undefined;
  category: TableHeaderCategory | undefined;
  onAddOption: (optionValue: string) => void;
  onEditOption: (optionId: string, newValue: string) => void;
  onDeleteOption: (optionId: string) => void;
}

export const useDropdownConsumer = ({
  varName,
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

  const headerPath = useMemo<Path>(() => {
    if (!path) return [];
    const h = [...path];
    h[1] = 1;
    return h;
  }, [path]);

  const headerNode = getNode<TableHeaderElement>(editor, headerPath);

  const [category, setCategory] = useState<TableHeaderCategory | undefined>(
    undefined
  );

  useEffect(() => {
    if (!headerNode?.id) return;
    if (cellType?.kind !== 'dropdown') return;

    const sub = ElementObserverFactory(editor, ELEMENT_TH, headerNode.id);

    const sub$ = sub?.subscribe((v) => {
      if (v.opType === 'set_node') {
        setCategory(v.element.definedCategory);
      }
    });

    return () => {
      sub$?.unsubscribe();
    };
  }, [cellType?.kind, editor, headerNode?.id, path]);

  /*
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
        categoryItems: node.definedCategory.categoryItems.map((o) => ({
          ...o,
          focused: varName === getExprRef(o.id),
        })),
      };
    }

    if (node.type === ELEMENT_VARIABLE_DEF && node.variant === 'dropdown') {
      return {
        type: node.coerceToType?.kind === 'string' ? 'string' : 'number',
        categoryItems: node.children[1].options,
      };
    }
    return undefined;
  }, [editor, cellType, varName]);
  */

  const onAddOption = useCallback<UseDropDownConsumerResults['onAddOption']>(
    (optionValue) => {
      setNodes(
        editor,
        {
          definedCategory: {
            type: 'string',
            categoryItems: [
              ...(headerNode?.definedCategory?.categoryItems ?? []),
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
    [editor, headerNode?.definedCategory?.categoryItems, headerPath]
  );

  const onEditOption = useCallback<UseDropDownConsumerResults['onEditOption']>(
    (optionId, newValue) => {
      setNodes(
        editor,
        {
          definedCategory: {
            type: 'string',
            categoryItems: [
              ...(headerNode?.definedCategory?.categoryItems.map((c) => {
                if (c.id === optionId) {
                  return {
                    id: c.id,
                    value: newValue,
                  };
                }
                return c;
              }) ?? []),
            ],
          },
        } satisfies Partial<TableHeaderElement>,
        { at: headerPath }
      );
    },
    [editor, headerNode?.definedCategory?.categoryItems, headerPath]
  );

  const onDeleteOption = useCallback<
    UseDropDownConsumerResults['onDeleteOption']
  >(
    (optionId) => {
      setNodes(
        editor,
        {
          definedCategory: {
            type: 'string',
            categoryItems: [
              ...(headerNode?.definedCategory?.categoryItems.filter(
                (c) => c.id !== optionId
              ) ?? []),
            ],
          },
        } satisfies Partial<TableHeaderElement>,
        { at: headerPath }
      );
    },
    [editor, headerNode?.definedCategory?.categoryItems, headerPath]
  );

  return useMemo(
    () => ({
      dropdownResult: materializedDropdownResult,
      category,
      onAddOption,
      onEditOption,
      onDeleteOption,
    }),
    [
      materializedDropdownResult,
      category,
      onAddOption,
      onEditOption,
      onDeleteOption,
    ]
  );
};
