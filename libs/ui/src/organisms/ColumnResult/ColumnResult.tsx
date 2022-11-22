import { FC, useMemo } from 'react';
import { css } from '@emotion/react';
import { useComputer } from '@decipad/react-contexts';
import { SerializedType } from '@decipad/language';
import { getDefined } from '@decipad/utils';
import { OneResult } from 'libs/language/src/result';
import { ResultColumn } from 'libs/language/src/interpreter/interpreter-types';
import { cssVar, setCssVar } from '../../primitives';
import { TableData } from '../../atoms';
import { TableRow } from '../../molecules';
import { CodeResult, Table } from '..';
import { table } from '../../styles';
import { CodeResultProps } from '../../types';
import { cellLeftPaddingStyles } from '../../styles/table';

const rowLabelStyles = css(cellLeftPaddingStyles, {
  ...setCssVar('currentTextColor', cssVar('weakTextColor')),
  color: cssVar('currentTextColor'),
  display: 'inline-block',
  lineHeight: 1.2,
});

export const linearizeType = (type: SerializedType): SerializedType[] =>
  type.kind === 'column' && type.cellType
    ? [type, ...linearizeType(type.cellType)]
    : [type];

export const getDeepLengths = (value: OneResult): number[] =>
  Array.isArray(value) ? [value.length, ...getDeepLengths(value[0])] : [];

export function* getAllValuesInMatrix(value: ResultColumn) {
  for (const row of value) {
    if (Array.isArray(row)) {
      yield* row;
    } else {
      yield row;
    }
  }
}

export const ColumnResult = ({
  type,
  value,
}: CodeResultProps<'column'>): ReturnType<FC> => {
  const computer = useComputer();

  const linearizedType = useMemo(() => {
    const typeArray = linearizeType(type);
    const tip = getDefined(typeArray.pop());
    return [typeArray, tip] as const;
  }, [type]);

  const labels = computer.results$.useWithSelector((results) =>
    linearizedType[0].map((item) =>
      item.kind === 'column' && item.indexedBy
        ? results.indexLabels.get(item.indexedBy)
        : undefined
    )
  );

  const deepLengths = useMemo(() => {
    const valueArray = getDeepLengths(value);
    return valueArray;
  }, [value]);

  return (
    <Table
      isReadOnly={true}
      columnCount={linearizedType[0].length + 1}
      body={
        <>
          {Array.from(getAllValuesInMatrix(value)).map((matrixValue, i) => (
            <TableRow readOnly>
              {linearizedType[0].map((_, index) => {
                const lengthOfDimension: number = deepLengths[index + 1] ?? 1;
                return i % lengthOfDimension === 0 ? (
                  <TableData
                    as="td"
                    rowSpan={lengthOfDimension}
                    showPlaceholder={false}
                  >
                    <span
                      css={[
                        css(table.getCellWrapperStyles(type.cellType)),
                        // In case there is a nested dimension but no labels (ie. the nested dimension
                        // will render in the first column), we need to give it some space from the row
                        // number
                        !labels && table.cellLeftPaddingStyles,
                        rowLabelStyles,
                      ]}
                    >
                      {labels[index]?.[
                        (i / lengthOfDimension) % deepLengths[index]
                      ] ?? null}
                    </span>
                  </TableData>
                ) : null;
              })}
              <TableData as="td" showPlaceholder={false}>
                <span css={rowLabelStyles}>
                  <CodeResult type={linearizedType[1]} value={matrixValue} />
                </span>
              </TableData>
            </TableRow>
          ))}
        </>
      }
    />
  );
};
