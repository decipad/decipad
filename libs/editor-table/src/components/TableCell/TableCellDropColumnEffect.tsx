import { useEffect } from 'react';
import {
  useTEditorRef,
  TableHeaderElement,
  TableCellElement,
} from '@decipad/editor-types';
import { useDropColumn } from '../../hooks';

export interface TableCellDropColumnEffect {
  element: TableHeaderElement | TableCellElement
  dropTarget: HTMLTableCellElement | null
}

export const TableCellDropColumnEffect = ({
  element,
  dropTarget,
}: TableCellDropColumnEffect) => {
  const editor = useTEditorRef();
  const [, dropTargetRef] = useDropColumn(editor, element);

  useEffect(() => console.log('table cell drop column effect'));

  useEffect(() => {
    console.log('Applying drop column effect', dropTarget);
    dropTargetRef(dropTarget);
  }, [dropTarget]);

  return null;
};
