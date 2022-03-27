import { createContext, FC, useContext, useState } from 'react';
import { BehaviorSubject } from 'rxjs';
import type { TableActions } from './tableActions';

interface ResizingColumnEvent {
  index: number;
  width: number;
}

class TableContextValue {
  private tableActions?: TableActions;
  public readonly columnWidthChanges = new BehaviorSubject<
    ResizingColumnEvent | undefined
  >(undefined);
  public hoveredColIndex: number | null = null;

  constructor(tableActions?: TableActions) {
    this.tableActions = tableActions;
    this.setResizingCol = this.setResizingCol.bind(this);
    this.resizingColumnStopped = this.resizingColumnStopped.bind(this);
    this.setHoveredColIndex = this.setHoveredColIndex.bind(this);
  }

  // resizing column

  public setResizingCol(event: ResizingColumnEvent) {
    this.columnWidthChanges.next(event);
  }

  public resizingColumnStopped(event: ResizingColumnEvent) {
    this.columnWidthChanges.next(event);
    this.tableActions?.onChangeColumnWidth(event.index, event.width);
  }

  // hovered column

  public setHoveredColIndex(index: number | null) {
    this.hoveredColIndex = index;
  }
}

const TableContext = createContext(new TableContextValue());

export const TableContextProvider: FC<{
  tableActions?: TableActions;
  tableContext?: TableContextValue;
}> = ({ children, tableContext, tableActions }) => {
  const [value] = useState(
    () => tableContext ?? new TableContextValue(tableActions)
  );
  return (
    <TableContext.Provider value={value}>{children}</TableContext.Provider>
  );
};

export const useTableContext = (): TableContextValue =>
  useContext(TableContext);
