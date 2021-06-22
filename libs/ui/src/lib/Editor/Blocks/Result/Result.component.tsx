import { chakra } from '@chakra-ui/system';
import {
  Box,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableCaption,
} from '@chakra-ui/react';
import { Type } from '@decipad/language';
import React, { ReactNode } from 'react';
import { format as dateFormat, formatISO as formatDateISO } from 'date-fns';

const commonStyles = {
  py: 2,
  px: 6,
  d: 'inline-block',
  borderBottomRadius: 6,
  mb: 3,
};

export const ResultErrorStyles = chakra(Box, {
  baseStyle: {
    bg: 'red.100',
    color: 'red.500',
    fontWeight: 'bold',
    ...commonStyles,
  },
});

export const ResultStyles = chakra(Box, {
  baseStyle: {
    bg: 'gray.50',
    color: 'black',
    ...commonStyles,
    w: '100%',
  },
});

const ResultTable = chakra(Table, {
  baseStyle: {
    bg: 'white',
    borderRadius: 6,
  },
});

const TableHeader = chakra(Th, {
  baseStyle: {
    textTransform: 'none',
    fontSize: 'md',
    borderTop: 0,
    borderRight: '1px',
    borderColor: 'gray.100',
    color: 'black',
  },
});

const TableRow = chakra(Tr, {
  baseStyle: {
    borderBottom: '1px',
    borderBottomColor: 'gray.100',
  },
});

const TableCell = chakra(Td, {
  baseStyle: {
    borderRight: '1px',
    borderColor: 'gray.100',
    px: 3,
    py: 2.5,
    borderBottom: 0,
  },
});

const commaSeparated = (list: ReactNode[]) =>
  list.flatMap((item, i) => {
    if (i === list.length - 1) return [item];
    else return [item, ', '];
  });

// Cannot be imported from @decipad/runtime
interface ComputationError {
  message: string;
  lineNumber?: number;
  columnNumber?: number;
}

interface ComputationResult {
  type: Type;
  value: any | any[];
  errors: ComputationError[];
}

interface ResultContentProps extends Pick<ComputationResult, 'type' | 'value'> {
  depth?: number;
}

const ResultContent = (props: ResultContentProps) => {
  const { type, value, depth = 0 } = props;
  if (type == null) return null;

  if (type.type === 'number' || type.type === 'boolean') {
    return (
      <>
        {String(value)}
        {type.unit ? ` ${type.toString()}` : ''}
      </>
    );
  } else if (type.date) {
    return <DateResult {...props} />;
  } else if (type.type === 'string') {
    return <>{value}</>;
  } else if (type.tupleTypes != null) {
    return TableResult(props);
  } else if (type.columnSize != null && Array.isArray(value)) {
    const columnItems = commaSeparated(
      value.map((item, i) => (
        <ResultContent
          key={i}
          type={type.reduced()}
          value={item}
          depth={depth + 1}
        />
      ))
    );

    return (
      <>
        {'[ '}
        {columnItems}
        {' ]'}
      </>
    );
  } else if (type.functionness) {
    return <>ƒ</>;
  } else {
    return null;
  }
};

export const Result = ({
  type,
  value,
  errors,
}: ComputationResult): JSX.Element | null => {
  if (errors?.length > 0) {
    return (
      <ResultErrorStyles contentEditable={false}>
        {errors.map((e) => e.message)}
      </ResultErrorStyles>
    );
  } else if (type?.errorCause != null) {
    return (
      <ResultErrorStyles contentEditable={false}>
        {type.errorCause.message}
      </ResultErrorStyles>
    );
  } else if (type != null && value != null) {
    return (
      <ResultStyles contentEditable={false}>
        <ResultContent type={type} value={value[0]} />
      </ResultStyles>
    );
  } else {
    return null;
  }
};

function DateResult({ type, value }: ResultContentProps): JSX.Element {
  const date = new Date(Array.isArray(value) ? value[0] : value);
  let format;
  switch (type.date) {
    case 'year': {
      format = 'uuuu';
      break;
    }
    case 'month': {
      format = 'MMM uuuu';
      break;
    }
    case 'day': {
      format = 'MMM do uuuu';
      break;
    }
  }

  let string;
  if (!format) {
    string = formatDateISO(date);
  } else {
    string = dateFormat(date, format);
  }

  return <>{string}</>;
}

function tableByRows(tupleNames: string[], values: any[]) {
  const columns = values.map((column) =>
    Array.isArray(column) ? column : [column]
  );
  console.log('columns:', columns);
  const rows = [];
  const refCol = columns[0];
  for (let index = 0; index < refCol.length; index++) {
    const row = [];
    for (const column of columns) {
      row.push(column[index]);
    }
    rows.push(row);
  }

  return {
    columnNames: tupleNames,
    rows,
  };
}

function TableResult({
  type,
  value: _value,
  depth = 0,
}: ResultContentProps): JSX.Element {
  const value = Array.isArray(_value) ? _value : [_value];
  const table = tableByRows(type.tupleNames!, value);
  return (
    <ResultTable>
      <TableCaption placement="top">Some table caption</TableCaption>
      <Thead>
        <TableRow>
          {table.columnNames.map((columnName, colIndex) => {
            const lastColumn = table.columnNames.length === colIndex + 1;
            const headerProps = lastColumn
              ? {
                  borderRight: 0,
                }
              : {};
            return <TableHeader {...headerProps}>{columnName}</TableHeader>;
          })}
        </TableRow>
      </Thead>
      <Tbody>
        {table.rows.map((row, rowIndex) => {
          const lastRow = table.rows.length === rowIndex + 1;
          const rowProps = lastRow
            ? {
                borderBottom: 0,
              }
            : {};
          return (
            <TableRow key={rowIndex} {...rowProps}>
              {row.map((cell, index) => {
                const lastCell = row.length === index + 1;
                console.log('cell', cell);
                const t = type.tupleTypes![index].cellType;
                console.log('type', t);
                const cellProps = lastCell
                  ? {
                      borderRight: 0,
                    }
                  : {};
                return (
                  <TableCell isNumeric={t.type === 'number'} {...cellProps}>
                    <ResultContent
                      key={index}
                      type={t!}
                      value={cell}
                      depth={depth + 1}
                    />
                  </TableCell>
                );
              })}
            </TableRow>
          );
        })}
      </Tbody>
    </ResultTable>
  );
}
