/* eslint decipad/css-prop-named-variable: 0 */
import { FC } from 'react';
import { css } from '@emotion/react';
import { Result } from '@decipad/remote-computer';
import { cssVar } from '../../../primitives';
import { CodeResultProps } from '../../../types';
import { cellLeftPaddingStyles } from '../../../styles/table';
import { useSimplePagination } from '../../../utils/usePagination';
import { Table } from '../Table/Table';
import { TableRow } from '../TableRow/TableRow';
import { TableData } from '../TableData/TableData';
import { CodeResult } from '..';
import { PaginationControl } from 'libs/ui/src/shared';
import { useMaterializedOneResult } from 'libs/ui/src/hooks';
import { OneResult } from 'libs/language-types/src/Result';

const rowLabelStyles = css(cellLeftPaddingStyles, {
  color: cssVar('textDefault'),
  display: 'inline-block',
  lineHeight: 1.2,
});

const paginationControlWrapperTdStyles = css({
  border: 0,
  padding: '6px 8px 6px 12px',
});

const footerRowStyles = css({
  backgroundColor: cssVar('backgroundDefault'),
});

const MAX_CELLS_PER_PAGE = 10;

export const SimpleColumnResult: FC<CodeResultProps<'materialized-column'>> = ({
  type,
  value,
  element,
}) => {
  const { page, valuesForPage, setPage } = useSimplePagination<OneResult>({
    all: useMaterializedOneResult(value),
    maxRowsPerPage: MAX_CELLS_PER_PAGE,
  });

  return (
    <Table
      isReadOnly={true}
      body={
        <>
          {valuesForPage.map((oneValue, index) => {
            return (
              <TableRow readOnly key={index}>
                <TableData as="td" showPlaceholder={false}>
                  <span css={rowLabelStyles}>
                    <CodeResult
                      type={type.cellType}
                      value={oneValue as Result.Result['value']}
                      element={element}
                    />
                  </span>
                </TableData>
              </TableRow>
            );
          })}
        </>
      }
      footer={
        value.length > MAX_CELLS_PER_PAGE && (
          <TableRow key="pagination" readOnly={true} tableCellControls={false}>
            <td css={[paginationControlWrapperTdStyles, footerRowStyles]}>
              <PaginationControl
                page={page}
                onPageChange={setPage}
                startAt={1}
                maxPages={Math.ceil(value.length / MAX_CELLS_PER_PAGE)}
              />
            </td>
          </TableRow>
        )
      }
    />
  );
};
