/* eslint decipad/css-prop-named-variable: 0 */
import type { CellProps } from './types';
import { assertCellType } from './assertCellType';
import { useState, useEffect, useCallback } from 'react';
import { CodeResult, DropdownMenu } from '../../organisms';
import { SelectItems } from 'libs/ui/src/atoms';
import { getNode, setNodes } from '@udecode/plate-common';
import { useTEditorRef, TableHeaderElement } from '@decipad/editor-types';
import { Caret } from '../../icons';
import { nanoid } from 'nanoid';
import { useComputer } from '@decipad/react-contexts';

export const CellEditorCategory = (cellProps: CellProps) => {
  const { cellType, path, value, onChange } = cellProps;
  assertCellType(cellType!, 'category');

  const [open, setOpen] = useState(false);
  const [groups, setGroups] = useState<Array<SelectItems>>([]);

  const editor = useTEditorRef();
  const computer = useComputer();

  const getCategories = useCallback(() => {
    const header = getNode(editor, [path[0], 1, path[2]]) as TableHeaderElement;
    return header?.categoryValues ? Array.from(header.categoryValues) : [];
  }, [editor, path]);

  const addCategory = (category: string) => {
    const categoryValues = getCategories();
    categoryValues.push({ id: nanoid(), value: category });
    const header = getNode(editor, [path[0], 1, path[2]]) as TableHeaderElement;
    setNodes(
      editor,
      { ...header, categoryValues },
      {
        at: [path[0], 1, path[2]],
      }
    );
  };

  const removeCategory = (id: string) => {
    const categoryValues = getCategories();
    categoryValues.filter((c) => c.id !== id);
    const header = getNode(editor, [path[0], 1, path[2]]) as TableHeaderElement;
    setNodes(
      editor,
      { ...header, categoryValues },
      {
        at: [path[0], 1, path[2]],
      }
    );
  };

  const editCategory = (id: string, newValue: string) => {
    const categoryValues = getCategories();
    const category = categoryValues.find((c) => c.id === id);
    if (!category) return false;
    category.value = newValue;
    const header = getNode(editor, [path[0], 1, path[2]]) as TableHeaderElement;
    setNodes(
      editor,
      { ...header, categoryValues },
      {
        at: [path[0], 1, path[2]],
      }
    );
    return true;
  };

  const updateList = useCallback(() => {
    const categories = getCategories();
    if (categories) {
      setGroups(categories.map((e) => ({ item: e.id, itemName: e.value })));
    }
  }, [getCategories]);

  useEffect(() => {
    updateList();
  }, [updateList, open]);

  const result = computer.getBlockIdResult(value);
  return (
    <div>
      <DropdownMenu
        open={open}
        setOpen={setOpen}
        onExecute={(i) => {
          onChange?.(i.item);
          setOpen(false);
        }}
        addOption={(o) => {
          addCategory(o);
          updateList();
        }}
        onEditOption={(o, n) => {
          const val = editCategory(o.item, n);
          updateList();
          return val;
        }}
        onRemoveOption={(o) => {
          removeCategory(o.item);
          updateList();
        }}
        groups={groups}
        isEditingAllowed
      >
        <div css={{ display: 'flex', alignItems: 'center' }}>
          <div css={{ display: 'flex', alignItems: 'center', width: '100%' }}>
            {result?.result != null && (
              <CodeResult
                value={result.result.value}
                type={result.result.type}
              />
            )}
            <div css={{ width: 16, height: 16, marginLeft: 'auto' }}>
              <Caret variant={open ? 'up' : 'down'} />
            </div>
          </div>
        </div>
      </DropdownMenu>
    </div>
  );
};
