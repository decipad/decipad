import { FC } from 'react';
import { css } from '@emotion/react';
import { useComputer } from '@decipad/react-contexts';
import { unnestTableRows } from '@decipad/computer';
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

export const ColumnResult = ({
  type,
  value,
}: CodeResultProps<'column'>): ReturnType<FC> => {
  const computer = useComputer();

  const labels = computer.explainDimensions$.use({ type, value });

  return labels ? (
    <Table
      isReadOnly={true}
      columnCount={labels[0].dimensionLength}
      body={
        <>
          {Array.from(unnestTableRows(labels, { type, value })).map(
            (matrixValue) => {
              return (
                <TableRow readOnly>
                  {matrixValue.labelInfo.map((_, index) => {
                    const restLabelInfo = matrixValue.labelInfo.slice(
                      index + 1
                    );
                    const productOfRemainingLengths = restLabelInfo.reduce(
                      (acc, { lengthAtThisDimension }) =>
                        acc * lengthAtThisDimension,
                      1
                    );
                    const indexesOfRemainingLengthsAreZero =
                      restLabelInfo.every(
                        ({ indexAtThisDimension }) => indexAtThisDimension === 0
                      );
                    return indexesOfRemainingLengthsAreZero ? (
                      <TableData
                        as="td"
                        rowSpan={productOfRemainingLengths}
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
                          {_.label ?? _.indexAtThisDimension + 1}
                        </span>
                      </TableData>
                    ) : null;
                  })}
                  <TableData as="td" showPlaceholder={false}>
                    <span css={rowLabelStyles}>
                      <CodeResult
                        type={matrixValue.result.type}
                        value={matrixValue.result.value}
                      />
                    </span>
                  </TableData>
                </TableRow>
              );
            }
          )}
        </>
      }
    />
  ) : null;
};
