import { Result } from '@decipad/computer';
import {
  CellValueType,
  MyElement,
  TableCellElement,
  TableHeaderElement,
  useTEditorRef,
  ELEMENT_TH,
} from '@decipad/editor-types';
import {
  useNodePath,
  useSelection,
  useTableColumnFormulaResultForCell,
} from '@decipad/editor-hooks';
import { useComputer } from '@decipad/react-contexts';
import { useDelayedTrue } from '@decipad/react-utils';
import {
  TElement,
  findNode,
  getNodeString,
  insertText,
  isCollapsed,
} from '@udecode/plate';
import { useCallback, useMemo } from 'react';
import { ConnectDropTarget } from 'react-dnd';
import { useSelected } from 'slate-react';
import {
  useCellType,
  useDropColumn,
  useIsCellSelected,
  useIsColumnSelected,
} from '.';
import { useTableStore } from '../contexts/tableStore';
import {
  UseDropDownConsumerResults,
  useDropdownConsumer,
} from './useDropdownConsumer';

type UseTableCellResult = {
  cellType: CellValueType | undefined;
  selected: boolean;
  focused: boolean;
  collapsed: boolean;
  editable: boolean;
  disabled: boolean;
  selectedCells: TElement[] | null;
  dropTarget: ConnectDropTarget;
  formulaResult: Result.Result | undefined;
  unit: string | undefined;
  parseErrorMessage: string | undefined;
  showParseError: boolean;
  onChangeValue: (newValue: string | undefined) => void;
  nodeText: string;
} & UseDropDownConsumerResults;

const debounceParseErrorMs = 500;

export const useTableCell = (
  element: TableHeaderElement | TableCellElement
): UseTableCellResult => {
  const editor = useTEditorRef();
  const selected = useIsCellSelected(element!) ?? false;
  const focused = useSelected();
  const collapsed = isCollapsed(useSelection());
  const selectedCells = useTableStore().get.selectedCells();
  const path = useNodePath(element);
  const [, dropTarget] = useDropColumn(editor, element!);

  const headerElement = useMemo((): TableHeaderElement | undefined => {
    if (!path) return;
    const tableHeaderPath = [...path];
    // Table header are the 1st child, hence we need to modify the path.
    tableHeaderPath[1] = 1;
    const findNodeRes = findNode<MyElement>(editor, { at: path });
    if (!findNodeRes) return;

    const [tableHeader] = findNodeRes;
    if (tableHeader.type !== ELEMENT_TH) return;

    return tableHeader as TableHeaderElement;
  }, [editor, path]);

  const formulaResult = useTableColumnFormulaResultForCell(element);

  // series
  const cellType = useCellType(element);

  const isColumnSelected = useIsColumnSelected(element);
  const isSeriesColumn = useMemo(() => cellType?.kind === 'series', [cellType]);
  const editable = useMemo(() => {
    if (path && path[path.length - 2] !== 2 && isSeriesColumn) {
      // first data row
      return false;
    }
    return true;
  }, [isSeriesColumn, path]);

  const disabled = useMemo(() => {
    return (
      (isSeriesColumn &&
        path &&
        path[path.length - 2] !== 2 &&
        isColumnSelected) ??
      false
    );
  }, [isColumnSelected, isSeriesColumn, path]);

  const computer = useComputer();
  // Displaying the unit on an empty cell creates a visual glitch
  const nodeText = getNodeString(element);
  const nodeTrimmedText = nodeText.trim();
  const hasText = nodeTrimmedText.length > 0;
  const isSoleNumber = !Number.isNaN(Number(nodeText));
  const unit =
    cellType?.kind === 'number' &&
    cellType.unit?.length &&
    hasText &&
    isSoleNumber
      ? computer.formatUnit(cellType.unit)
      : cellType?.kind === 'constant'
      ? cellType.constant.name
      : undefined;

  // Cell parse error (present for all cells, but only displayed in the series cell)
  const parseError = computer.getBlockIdResult$.useWithSelectorDebounced(
    debounceParseErrorMs,
    (elm) => (hasText ? elm?.error : undefined),
    element.id
  );
  const parseErrorMessage =
    typeof parseError === 'string' ? parseError : parseError?.message;

  const showParseError = useDelayedTrue(Boolean(parseError));

  const onChangeValue = useCallback(
    (newValue: string | undefined) => {
      if (path && newValue) {
        insertText(editor, newValue, { at: path });
      }
    },
    [editor, path]
  );

  const { category, dropdownResult, onAddOption } = useDropdownConsumer({
    varName: nodeText,
    cellType,
    path,
    headerElement,
  });

  return useMemo(
    () => ({
      cellType,
      selected,
      focused,
      collapsed,
      editable,
      disabled,
      selectedCells,
      dropTarget,
      formulaResult,
      unit,
      parseErrorMessage,
      showParseError,
      onChangeValue,
      onAddOption,
      dropdownResult,
      category,
      nodeText,
    }),
    [
      cellType,
      selected,
      focused,
      collapsed,
      editable,
      disabled,
      selectedCells,
      dropTarget,
      formulaResult,
      unit,
      parseErrorMessage,
      showParseError,
      onChangeValue,
      onAddOption,
      dropdownResult,
      category,
      nodeText,
    ]
  );
};
