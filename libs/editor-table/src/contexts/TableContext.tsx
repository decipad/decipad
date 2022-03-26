import { createContext, FC, useContext, useState } from 'react';

interface ResizingProps {
  index: number;
  width: number;
}

class Column {
  public width = 0;
}

class TableContextValue {
  private columns: Column[] = [];
  public resizingColumnIndex: number | null = null;
  public hoveredColIndex: number | null = null;

  constructor() {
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

  setResizingCol(props: ResizingProps | null) {
    if (!props) {
      this.resizingColumnIndex = null;
      return;
    }
    const { index, width } = props;
    const column = this.getColumn(index);
    column.width = width;
  }

  setHoveredColIndex(index: number | null) {
    this.hoveredColIndex = index;
  }
}

const TableContext = createContext(new TableContextValue());

export const TableContextProvider: FC<{ tableContext?: TableContextValue }> = ({
  children,
  tableContext,
}) => {
  const [value] = useState(() => tableContext ?? new TableContextValue());
  return (
    <TableContext.Provider value={value}>{children}</TableContext.Provider>
  );
};

export const useTableContext = (): TableContextValue =>
  useContext(TableContext);
