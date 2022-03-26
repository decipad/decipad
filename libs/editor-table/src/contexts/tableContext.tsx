import { createContext, FC, useContext, useState } from 'react';
import type { TableActions } from './tableActions';

interface ResizingProps {
  index: number;
  width: number;
}

class Column {
  public width = 0;
}

class TableContextValue {
  private tableActions?: TableActions;
  private columns: Column[] = [];
  public resizingColumnIndex: number | null = null;
  public hoveredColIndex: number | null = null;

  constructor(tableActions?: TableActions) {
    this.tableActions = tableActions;
    this.setResizingCol = this.setResizingCol.bind(this);
    this.setHoveredColIndex = this.setHoveredColIndex.bind(this);
  }

  private getColumn(index: number): Column {
    let column = this.columns[index];
    if (!column) {
      column = new Column();
      this.columns[index] = column;
    }
    return column;
  }

  // resizing column

  setResizingCol(props: ResizingProps | null) {
    if (!props) {
      this.resizingColumnStopped();
      this.resizingColumnIndex = null;
      return;
    }
    const { index, width } = props;
    const column = this.getColumn(index);
    column.width = width;
  }

  private resizingColumnStopped() {
    if (this.resizingColumnIndex != null) {
      const column = this.columns[this.resizingColumnIndex];
      if (column && this.tableActions) {
        this.tableActions.onChangeColumnWidth(
          this.resizingColumnIndex,
          column.width
        );
      }
    }
  }

  // hovered column

  setHoveredColIndex(index: number | null) {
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
